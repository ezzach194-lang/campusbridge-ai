import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleChat, extractUserIdFromReq } from '../src/lib/server-logic.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Content-Type', 'application/json');
  try {
    if (req.method === 'POST') {
      const { messages, profile, opportunityText } = req.body || {};
      const userId = extractUserIdFromReq(req, req.body);
      const result = await handleChat(messages, profile, opportunityText, userId);
      return res.status(200).json(result);
    }
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err: any) {
    console.error('API /api/chat error:', err);
    return res.status(500).json({ error: err?.message || 'Server error' });
  }
}
