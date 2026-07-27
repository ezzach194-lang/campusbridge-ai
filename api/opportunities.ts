import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleGetOpportunities, handlePostOpportunity, extractUserIdFromReq } from '../src/lib/server-logic.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Content-Type', 'application/json');
  try {
    const userId = extractUserIdFromReq(req, req.body);
    if (req.method === 'GET') {
      const result = await handleGetOpportunities(userId);
      return res.status(200).json(result);
    }
    if (req.method === 'POST') {
      const result = await handlePostOpportunity(req.body, userId);
      if (result && (result as any).error) {
        return res.status(400).json(result);
      }
      return res.status(201).json(result);
    }
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err: any) {
    console.error('API /api/opportunities error:', err);
    return res.status(500).json({ error: err?.message || 'Server error' });
  }
}
