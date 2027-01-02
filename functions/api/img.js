// Cloudflare version of site/api/img.js: lets the share card read images from the old WordPress site.
export async function onRequestGet({ request }) {
  try {
    const u = new URL(new URL(request.url).searchParams.get('u') || '');
    if (!/^(www\.)?ruralbnbafrica\.com$/i.test(u.hostname) || u.protocol !== 'https:') return new Response('bad host', { status: 400 });
    const r = await fetch(u.toString(), { headers: { 'User-Agent': 'RuralBnB-sharecard' } }), type = r.headers.get('content-type') || '';
    if (!r.ok || !/^image\//.test(type)) return new Response('not found', { status: 404 });
    return new Response(r.body, { headers: { 'Content-Type': type, 'Cache-Control': 'public, max-age=86400', 'Access-Control-Allow-Origin': '*' } });
  } catch (e) { return new Response('error', { status: 500 }); }
}
