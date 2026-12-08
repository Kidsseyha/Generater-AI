import type { IncomingMessage, ServerResponse } from 'node:http';

interface VercelLikeResponse extends ServerResponse {
  status?: (code: number) => VercelLikeResponse;
  json?: (body: unknown) => void;
}

export default function handler(
  _req: IncomingMessage,
  res: VercelLikeResponse
): void {
  const apiKey =
    process.env.GEMINI_API_KEY ||
    process.env.VITE_GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY;
  const payload = {
    ok: true,
    hasGeminiKey: Boolean(apiKey),
  };

  if (typeof res.status === 'function' && typeof res.json === 'function') {
    res.status(200).json?.(payload);
    return;
  }

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(payload));
}
