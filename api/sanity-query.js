/* global process */
const MAX_QUERY_LENGTH = 4000;
const DRAFT_FILTER = '!(_id in path("drafts.**"))';

const isPlainObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const projectId = process.env.VITE_SANITY_PROJECT_ID;
  const dataset = process.env.VITE_SANITY_DATASET;
  const apiVersion = String(process.env.VITE_SANITY_API_VERSION || '2025-01-01').replace(/^v/, '');
  if (!projectId || !dataset) {
    res.status(500).json({ error: 'Sanity is not configured' });
    return;
  }

  let raw = req.body;
  if (typeof raw === 'string') {
    try {
      raw = JSON.parse(raw);
    } catch {
      res.status(400).json({ error: 'Query not allowed' });
      return;
    }
  }
  const body = isPlainObject(raw) ? raw : {};
  const query = typeof body.query === 'string' ? body.query : '';
  const params = isPlainObject(body.params) ? body.params : {};
  if (!query || query.length > MAX_QUERY_LENGTH || !query.includes(DRAFT_FILTER)) {
    res.status(400).json({ error: 'Query not allowed' });
    return;
  }

  const upstream = await fetch(
    `https://${projectId}.apicdn.sanity.io/v${apiVersion}/data/query/${dataset}`,
    {
      method: 'POST',
      headers: {
        accept: 'application/json',
        'content-type': 'application/json',
      },
      body: JSON.stringify({ query, params }),
    },
  );
  const text = await upstream.text();
  res.status(upstream.status);
  res.setHeader('content-type', 'application/json');
  res.send(text);
}
