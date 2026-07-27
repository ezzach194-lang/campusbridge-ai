import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  handleTestDb,
  handleGetProfile,
  handlePostProfile,
  handleGetOpportunities,
  handlePostOpportunity,
  handlePatchOpportunityStatus,
  handleDeleteOpportunity,
  handleAnalyzeOpportunity,
  handleChat,
  extractUserIdFromReq,
} from './src/lib/server-logic';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  app.use('/api', (req, res, next) => {
    res.setHeader('Content-Type', 'application/json');
    next();
  });

  app.get('/api/test-db', async (req, res, next) => {
    try {
      const userId = extractUserIdFromReq(req);
      const result = await handleTestDb(userId);
      res.status(result && !result.connected && result.error ? 500 : 200).json(result);
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/profile', async (req, res, next) => {
    try {
      const userId = extractUserIdFromReq(req);
      const result = await handleGetProfile(userId);
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/profile', async (req, res, next) => {
    try {
      const userId = extractUserIdFromReq(req, req.body);
      const result = await handlePostProfile(req.body, userId);
      if (result && (result as any).error) {
        return res.status(400).json(result);
      }
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  app.get('/api/opportunities', async (req, res, next) => {
    try {
      const userId = extractUserIdFromReq(req);
      const result = await handleGetOpportunities(userId);
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/opportunities', async (req, res, next) => {
    try {
      const userId = extractUserIdFromReq(req, req.body);
      const result = await handlePostOpportunity(req.body, userId);
      if (result && (result as any).error) {
        return res.status(400).json(result);
      }
      res.status(201).json(result);
    } catch (err) {
      next(err);
    }
  });

  app.patch('/api/opportunities/:id/status', async (req, res, next) => {
    try {
      const { id } = req.params;
      const { status } = req.body || {};
      const userId = extractUserIdFromReq(req, req.body);
      const result = await handlePatchOpportunityStatus(id, status, userId);
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  app.delete('/api/opportunities/:id', async (req, res, next) => {
    try {
      const { id } = req.params;
      const userId = extractUserIdFromReq(req);
      const result = await handleDeleteOpportunity(id, userId);
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/analyze', async (req, res, next) => {
    try {
      const { opportunityText, profile } = req.body || {};
      if (!opportunityText || !opportunityText.trim()) {
        return res.status(400).json({ error: 'Please paste an opportunity description before analyzing.' });
      }
      const userId = extractUserIdFromReq(req, req.body);
      const result = await handleAnalyzeOpportunity(opportunityText, profile, userId);
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  app.post('/api/chat', async (req, res, next) => {
    try {
      const { messages, profile, opportunityText } = req.body || {};
      const userId = extractUserIdFromReq(req, req.body);
      const result = await handleChat(messages, profile, opportunityText, userId);
      res.json(result);
    } catch (err) {
      next(err);
    }
  });

  // Any unmatched /api/* route returns JSON 404
  app.all('/api/*', (req, res) => {
    res.status(404).json({ error: `API endpoint not found: ${req.method} ${req.path}` });
  });

  // Vite middleware in dev mode / static files in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  // Global error handler
  app.use((err: any, req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('[API Server Exception]', err);
    res.status(500).json({ error: err?.message || 'An unexpected internal server error occurred.' });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Express + Vite server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
