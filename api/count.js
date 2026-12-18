// Bộ đếm lượt truy cập. Lưu trong Upstash Redis (kết nối qua Vercel Marketplace).
// GET /api/count        -> đọc số lượt
// GET /api/count?hit=1  -> cộng 1 rồi trả số lượt
const KEY = 'in-the-gia:visits';
async function handle(req) {
  const head = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' };
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return new Response(JSON.stringify({ ok: false, error: 'setup' }), { headers: head });
  const hit = new URL(req.url).searchParams.get('hit') === '1';
  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: { authorization: 'Bearer ' + token, 'content-type': 'application/json' },
      body: JSON.stringify(hit ? ['INCR', KEY] : ['GET', KEY]),
    });
    const j = await r.json();
    if (!r.ok || j.error) throw new Error(j.error || 'redis ' + r.status);
    return new Response(JSON.stringify({ ok: true, count: +(j.result || 0) }), { headers: head });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: String((e && e.message) || e) }), { status: 502, headers: head });
  }
}
export default { fetch: handle };
