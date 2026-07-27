import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handleTestDb, extractUserIdFromReq } from '../src/lib/server-logic.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Content-Type', 'application/json');
  try {
    if (req.method === 'GET') {
      const userId = extractUserIdFromReq(req);
      const result = await handleTestDb(userId);
      if (result && !result.connected && result.error) {
        return res.status(500).json(result);
      }
      return res.status(200).json(result);
    }
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err: any) {
    console.error('API /api/test-db error:', err);
    return res.status(500).json({ error: err?.message || 'Server error' });
  }
}
