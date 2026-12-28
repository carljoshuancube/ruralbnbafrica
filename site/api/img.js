// Lets the share card read images from the old WordPress site (browsers block that directly).
module.exports = async (req, res) => {
  try {
    const u = new URL(String(req.query.u || ''));
    if (!/^(www\.)?ruralbnbafrica\.com$/i.test(u.hostname) || u.protocol !== 'https:') { res.status(400).end('bad host'); return; }
    const r = await fetch(u.toString(), { headers: { 'User-Agent': 'RuralBnB-sharecard' } });
    const type = r.headers.get('content-type') || '';
    if (!r.ok || !/^image\//.test(type)) { res.status(404).end('not found'); return; }
    res.setHeader('Content-Type', type);
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=604800');
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.status(200).send(Buffer.from(await r.arrayBuffer()));
  } catch (e) { res.status(500).end('error'); }
};
