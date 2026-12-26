import { handleCorsPreflight, handleRelayRequest } from '../core.mjs';

export async function GET(request) {
  return handleRelayRequest(request);
}

export async function HEAD(request) {
  return handleRelayRequest(request);
}

export async function OPTIONS() {
  return handleCorsPreflight();
}
