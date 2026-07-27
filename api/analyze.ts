import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleAnalyzeOpportunity, extractUserIdFromReq } from '../src/lib/server-logic.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Content-Type', 'application/json');
  try {
    if (req.method === 'POST') {
      const { opportunityText, profile } = req.body || {};
      if (!opportunityText || !opportunityText.trim()) {
        return res.status(400).json({ error: 'Please paste an opportunity description before analyzing.' });
      }
      const userId = extractUserIdFromReq(req, req.body);
      const result = await handleAnalyzeOpportunity(opportunityText, profile, userId);
      return res.status(200).json(result);
    }
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err: any) {
    console.error('API /api/analyze error:', err);
    return res.status(500).json({ error: err?.message || 'Server error' });
  }
}
