import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, Plugin } from 'vite';
import express from 'express';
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
} from './src/lib/server-logic.js';

function apiDevPlugin(): Plugin {
  return {
    name: 'api-dev-server',
    configureServer(server) {
      server.middlewares.use(express.json({ limit: '10mb' }));
      server.middlewares.use(async (req, res, next) => {
        if (!req.url || !req.url.startsWith('/api/')) {
          return next();
        }

        let body: any = (req as any).body;
        if (!body || typeof body !== 'object' || Object.keys(body).length === 0) {
          if (req.method === 'POST' || req.method === 'PATCH' || req.method === 'PUT') {
            try {
              const buffers: any[] = [];
              for await (const chunk of req) {
                buffers.push(chunk);
              }
              const data = Buffer.concat(buffers).toString();
              if (data) {
                body = JSON.parse(data);
              }
            } catch (e) {
              // ignore JSON parse error
            }
          }
        }
        body = body || {};

        const userId = extractUserIdFromReq(req, body);
        let url = req.url.split('?')[0];
        if (url.length > 1 && url.endsWith('/')) {
          url = url.slice(0, -1);
        }

        res.setHeader('Content-Type', 'application/json');

        if (req.method === 'OPTIONS') {
          res.statusCode = 204;
          return res.end();
        }

        try {
          if (url === '/api/test-db' && req.method === 'GET') {
            const result = await handleTestDb(userId);
            res.statusCode = result && !result.connected && result.error ? 500 : 200;
            return res.end(JSON.stringify(result));
          }

          if (url === '/api/profile') {
            if (req.method === 'GET') {
              const result = await handleGetProfile(userId);
              res.statusCode = 200;
              return res.end(JSON.stringify(result));
            }
            if (req.method === 'POST') {
              const result = await handlePostProfile(body, userId);
              res.statusCode = result && (result as any).error ? 400 : 200;
              return res.end(JSON.stringify(result));
            }
          }

          if (url === '/api/opportunities') {
            if (req.method === 'GET') {
              const result = await handleGetOpportunities(userId);
              res.statusCode = 200;
              return res.end(JSON.stringify(result));
            }
            if (req.method === 'POST') {
              const result = await handlePostOpportunity(body, userId);
              res.statusCode = result && (result as any).error ? 400 : 201;
              return res.end(JSON.stringify(result));
            }
          }

          const statusMatch = url.match(/^\/api\/opportunities\/([^/]+)\/status$/);
          if (statusMatch && req.method === 'PATCH') {
            const id = statusMatch[1];
            const result = await handlePatchOpportunityStatus(id, body.status, userId);
            res.statusCode = 200;
            return res.end(JSON.stringify(result));
          }

          const deleteMatch = url.match(/^\/api\/opportunities\/([^/]+)$/);
          if (deleteMatch && req.method === 'DELETE') {
            const id = deleteMatch[1];
            const result = await handleDeleteOpportunity(id, userId);
            res.statusCode = 200;
            return res.end(JSON.stringify(result));
          }

          if (url === '/api/analyze' && req.method === 'POST') {
            if (!body.opportunityText || !body.opportunityText.trim()) {
              res.statusCode = 400;
              return res.end(JSON.stringify({ error: 'Please paste an opportunity description before analyzing.' }));
            }
            const result = await handleAnalyzeOpportunity(body.opportunityText, body.profile, userId);
            res.statusCode = 200;
            return res.end(JSON.stringify(result));
          }

          if (url === '/api/chat' && req.method === 'POST') {
            const result = await handleChat(body.messages, body.profile, body.opportunityText, userId);
            res.statusCode = 200;
            return res.end(JSON.stringify(result));
          }

          // Any unmatched /api/* route must return JSON 404, never fallback to HTML index.html
          res.statusCode = 404;
          return res.end(JSON.stringify({ error: `API endpoint not found: ${req.method} ${url}` }));
        } catch (err: any) {
          res.statusCode = 500;
          return res.end(JSON.stringify({ error: err?.message || 'Server error' }));
        }
      });
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), apiDevPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      port: 3000,
      host: '0.0.0.0',
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
