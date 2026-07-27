import type { VercelRequest, VercelResponse } from '@vercel/node';
import { handlePatchOpportunityStatus, extractUserIdFromReq } from '../../../src/lib/server-logic.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Content-Type', 'application/json');
  try {
    const id = (req.query.id as string) || '';
    const userId = extractUserIdFromReq(req, req.body);
    if (req.method === 'PATCH') {
      const { status } = req.body || {};
      const result = await handlePatchOpportunityStatus(id, status, userId);
      return res.status(200).json(result);
    }
    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err: any) {
    console.error('API /api/opportunities/[id]/status error:', err);
    return res.status(500).json({ error: err?.message || 'Server error' });
  }
}
