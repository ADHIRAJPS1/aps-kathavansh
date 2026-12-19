// Translates website text with Claude. Needs the ANTHROPIC_API_KEY environment variable in Netlify.
const JSON_HEADERS = { 'content-type': 'application/json' };

export default async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });

  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return new Response(JSON.stringify({ error: 'missing_key' }), { status: 500, headers: JSON_HEADERS });

  let prompt = '';
  try { prompt = String((await req.json()).prompt || ''); } catch { /* ignore */ }
  if (!prompt || prompt.length > 20000) return new Response('Bad request', { status: 400 });

  const upstream = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
    body: JSON.stringify({
      model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5',
      max_tokens: 4096,
      messages: [{ role: 'user', content: prompt }],
    }),
  });
  if (!upstream.ok) {
    return new Response(JSON.stringify({ error: 'upstream' }), { status: upstream.status === 429 ? 429 : 502, headers: JSON_HEADERS });
  }

  const data = await upstream.json();
  const text = (data.content || []).filter((b) => b.type === 'text').map((b) => b.text).join('');
  const start = text.indexOf('{'), end = text.lastIndexOf('}');
  try {
    return new Response(JSON.stringify(JSON.parse(text.slice(start, end + 1))), { headers: JSON_HEADERS });
  } catch {
    return new Response(JSON.stringify({ error: 'parse' }), { status: 502, headers: JSON_HEADERS });
  }
};
