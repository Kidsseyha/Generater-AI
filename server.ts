import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import healthHandler from './api/health.ts';
import { processTtsRequest } from './api/tts.ts';
import { processScriptRequest, streamScriptRequest } from './api/script.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.use((_req, res, next) => {
    res.setHeader('Permissions-Policy', 'microphone=(self)');
    next();
  });
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (req, res) => {
    healthHandler(req, res);
  });

  app.post('/api/tts', async (req, res) => {
    const { status, payload } = await processTtsRequest(req.body ?? {});
    res.status(status).json(payload);
  });

  app.post('/api/script', async (req, res) => {
    const body = req.body ?? {};
    if (body.stream === true) {
      res.status(200);
      res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('X-Accel-Buffering', 'no');
      res.flushHeaders?.();
      try {
        await streamScriptRequest(body, (ev) => {
          if (!res.writableEnded) {
            res.write(`${JSON.stringify(ev)}\n`);
          }
        });
      } finally {
        if (!res.writableEnded) {
          res.end();
        }
      }
      return;
    }
    const { status, payload } = await processScriptRequest(body);
    res.status(status).json(payload);
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('{*splat}', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Vocal AI server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
