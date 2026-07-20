import express from 'express';
import cors from 'cors';
import contentRoutes from './routes/content.js';
import uploadRoutes from './routes/upload.js';
import facultyRoutes from './routes/faculty.js';

function getAllowedOrigins(): string[] {
  if (process.env.CLIENT_ORIGIN) {
    return process.env.CLIENT_ORIGIN.split(',').map((o) => o.trim()).filter(Boolean);
  }
  return ['http://localhost:5173', 'http://127.0.0.1:5173'];
}

export function createApp() {
  const app = express();
  const allowedOrigins = getAllowedOrigins();

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
    })
  );
  app.use(express.json());

  app.use('/api/faculty', facultyRoutes);
  app.use('/api/content', contentRoutes);
  app.use('/api/upload', uploadRoutes);

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use(
    (err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
      console.error(err);
      res.status(500).json({ error: 'Internal server error' });
    }
  );

  return app;
}
