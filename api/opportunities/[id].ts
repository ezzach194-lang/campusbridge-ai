import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleDeleteOpportunity, extractUserIdFromReq } from '../../src/lib/server-logic.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Content-Type', 'application/json');
  try {
    const id = (req.query.id as string) || '';
    const userId = extractUserIdFromReq(req);
    if (req.method === 'DELETE') {
      const result = await handleDeleteOpportunity(id, userId);
      return res.status(200).json(result);
    }
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err: any) {
    console.error('API /api/opportunities/[id] error:', err);
    return res.status(500).json({ error: err?.message || 'Server error' });
  }
}
