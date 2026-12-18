// Đọc tên, giá niêm yết, giá khuyến mãi và màu từ một trang sản phẩm shopdunk.com
function parseShopDunk(html){
  const ent=s=>s.replace(/&#x([0-9a-f]+);/gi,(_,h)=>String.fromCodePoint(parseInt(h,16))).replace(/&#(\d+);/g,(_,d)=>String.fromCodePoint(+d)).replace(/&quot;/g,'"').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&nbsp;/g,' ');
  const txt=s=>ent(s.replace(/<!--[\s\S]*?-->/g,'').replace(/<[^>]+>/g,'')).replace(/\s+/g,' ').trim();
  const h=html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);if(!h)return null;
  const name=txt(h[1]);
  const after=html.slice(h.index+h[0].length);
  const mi=after.indexOf('Màu sắc');
  const cut=after.slice(0,Math.min(mi>0?mi:3000,4000));
  const pr=[];const re=/<span([^>]*)>\s*([\d.]+)\s*₫\s*<\/span>/g;let m;
  while((m=re.exec(cut))&&pr.length<2)pr.push({v:+m[2].replace(/\./g,''),strike:/line-through/.test(m[1])});
  let list=0,sale=0;
  if(pr.length>=2){const s=pr.find(p=>p.strike)||pr[1],c=pr.find(p=>p!==s);list=s.v;sale=c.v;if(sale>=list){list=Math.max(s.v,c.v);sale=0}}
  else if(pr.length===1)list=pr[0].v;
  const colors=[];
  if(mi>=0){let seg=after.slice(mi,mi+30000);const e=seg.search(/Ưu đãi|<h2|<h3/);if(e>0)seg=seg.slice(0,e);
    const rc=/<button[^>]*title="([^"]*)"[\s\S]*?background-color:\s*(#[0-9a-fA-F]{3,8})/g;let c;
    while((c=rc.exec(seg))){const n=ent(c[1]).split(' · ')[0].trim();if(n&&!colors.some(x=>x[0]===n))colors.push([n,c[2]])}}
  return {name,list,sale,colors};
}
async function handle(req) {
  const raw = (new URL(req.url).searchParams.get('slug') || '').toLowerCase();
  const pm = raw.match(/^(?:([ps]):)?(.*)$/);
  const host = { '': 'shopdunk.com', p: 'shopdunkplus.com', s: 'samcenter.vn' }[pm[1] || ''];
  const slug = pm[2];
  const head = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'public, s-maxage=300, max-age=60' };
  if (!/^[a-z0-9][a-z0-9-]{0,200}$/.test(slug)) return new Response(JSON.stringify({ ok: false, error: 'slug' }), { status: 400, headers: head });
  try {
    const r = await fetch('https://' + host + '/products/' + slug, { headers: { 'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36', 'accept-language': 'vi-VN,vi;q=0.9' }, redirect: 'follow', signal: AbortSignal.timeout(8000) });
    if (!r.ok) return new Response(JSON.stringify({ ok: false, error: 'http ' + r.status }), { status: 502, headers: head });
    const d = parseShopDunk(await r.text());
    if (!d || !d.name || !d.list) return new Response(JSON.stringify({ ok: false, error: 'parse' }), { status: 502, headers: head });
    return new Response(JSON.stringify({ ok: true, ...d }), { headers: head });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, error: String((e && e.message) || e) }), { status: 502, headers: head });
  }
}
export default { fetch: handle };
