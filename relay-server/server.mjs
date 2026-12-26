import http from 'node:http';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { handleRelayRequest, jsonResponse } from './core.mjs';

const PORT = Number.parseInt(process.env.PORT || '8788', 10) || 8788;
const HOST = process.env.HOST || '0.0.0.0';

function toWebRequest(req) {
  const hostHeader = req.headers.host || `127.0.0.1:${PORT}`;
  const fullUrl = new URL(req.url || '/', `http://${hostHeader}`);
  const headers = new Headers();

  for (const [key, rawVal] of Object.entries(req.headers)) {
    if (rawVal === undefined) continue;
    if (Array.isArray(rawVal)) {
      for (const item of rawVal) {
        headers.append(key, item);
      }
    } else {
      headers.set(key, rawVal);
    }
  }

  return new Request(fullUrl.toString(), {
    method: req.method || 'GET',
    headers
  });
}

async function sendWebResponse(res, webResponse) {
  res.statusCode = webResponse.status;
  webResponse.headers.forEach((value, key) => {
    res.setHeader(key, value);
  });

  if (!webResponse.body) {
    res.end();
    return;
  }

  const buffer = Buffer.from(await webResponse.arrayBuffer());
  res.setHeader('Content-Length', buffer.byteLength);
  res.end(buffer);
}

export function createRelayHttpServer(options = {}) {
  return http.createServer(async (req, res) => {
    try {
      const webReq = toWebRequest(req);
      const urlObj = new URL(webReq.url);
      const pathname = urlObj.pathname;

      if (pathname === '/health' || pathname === '/healthz') {
        const healthRes = await handleRelayRequest(webReq, options);
        await sendWebResponse(res, healthRes);
        return;
      }

      if (pathname === '/api/fetch' || pathname === '/') {
        if (pathname === '/' && !urlObj.searchParams.has('url') && req.method === 'GET') {
          const welcomeRes = jsonResponse(200, {
            ok: true,
            service: 'misub-relay-server',
            endpoints: ['/api/fetch?url=<encoded_url>', '/health'],
            authConfigured: Boolean((process.env.RELAY_TOKEN || '').trim())
          });
          await sendWebResponse(res, welcomeRes);
          return;
        }

        const relayRes = await handleRelayRequest(webReq, options);
        await sendWebResponse(res, relayRes);
        return;
      }

      const notFoundRes = jsonResponse(404, {
        ok: false,
        error: `Not Found: ${pathname}`
      });
      await sendWebResponse(res, notFoundRes);
    } catch (err) {
      const errRes = jsonResponse(500, {
        ok: false,
        error: `Internal relay server error: ${err?.message || 'unknown error'}`
      });
      await sendWebResponse(res, errRes);
    }
  });
}

const isMainModule =
  Boolean(process.argv[1]) && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;

if (isMainModule) {
  const server = createRelayHttpServer();

  server.listen(PORT, HOST, () => {
    const authEnabled = Boolean((process.env.RELAY_TOKEN || '').trim());
    console.log(
      `[misub-relay-server] Listening on http://${HOST}:${PORT} (auth: ${authEnabled ? 'enabled' : 'disabled'})`
    );
  });

  const shutdown = (signal) => {
    console.log(`[misub-relay-server] Received ${signal}, shutting down...`);
    server.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(0), 3_000).unref();
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}
