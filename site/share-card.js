/* Rural BnB share card: builds a 9:16 picture (1080 x 1920) with the article image, heading, a short paragraph and the Rural BnB brand. */
(function () {
  var W = 1080, H = 1920, SITE = 'www.ruralbnbafrica.com', HOME = 'https://www.ruralbnbafrica.com';
  function link(u) { try { var a = new URL(u || HOME, HOME); return HOME + a.pathname + a.hash; } catch (e) { return HOME; } }
  function proxied(u) { return /^https?:\/\/(www\.)?ruralbnbafrica\.com\//i.test(u || '') ? '/api/img?u=' + encodeURIComponent(u) : u; }
  function load(src) {
    return new Promise(function (ok) {
      if (!src) return ok(null);
      var cors = !/^(data|blob):/.test(src), tried = 0;
      (function go(u) {
        var i = new Image(); if (cors) i.crossOrigin = 'anonymous';
        i.onload = function () { ok(i); };
        i.onerror = function () { if (cors && !tried++) go(src + (src.indexOf('?') < 0 ? '?' : '&') + 'rs=' + Date.now()); else ok(null); };
        i.src = u;
      })(src);
    });
  }
  function plain(t) { var d = document.createElement('div'); d.innerHTML = t || ''; return (d.textContent || '').replace(/\[[^\]]*\]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function wrap(ctx, text, maxW, maxLines) {
    var words = text.split(' '), lines = [], line = '';
    for (var k = 0; k < words.length; k++) {
      var t = line ? line + ' ' + words[k] : words[k];
      if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = words[k]; if (lines.length === maxLines) break; } else line = t;
    }
    if (lines.length < maxLines && line) lines.push(line);
    var used = lines.join(' ').length, truncated = used < text.length - 1;
    if (truncated && lines.length) { var last = lines[lines.length - 1]; while (last.length && ctx.measureText(last + '…').width > maxW) last = last.slice(0, -1); lines[lines.length - 1] = last.replace(/[ ,.;:]+$/, '') + '…'; }
    return lines;
  }
  function cover(ctx, img, x, y, w, h) {
    var s = Math.max(w / img.width, h / img.height), dw = img.width * s, dh = img.height * s;
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh); ctx.restore();
  }
  var BODY = 'Full article available for subscribed users on Rural BnB Africa. WhatsApp \u201CSUBSCRIBE\u201D to +263774280811 to the admin to join.';
  async function build(o) {
    try { await Promise.all([document.fonts.load('400 80px "Instrument Serif"'), document.fonts.load('500 36px "DM Sans"')]); } catch (e) {}
    var c = document.createElement('canvas'); c.width = W; c.height = H; var x = c.getContext('2d');
    var serif = '"Instrument Serif", Georgia, serif', sans = '"DM Sans", system-ui, sans-serif';
    x.fillStyle = '#0a0806'; x.fillRect(0, 0, W, H);
    var srcs = (o.images && o.images.length ? o.images : (o.image ? [o.image] : [])).filter(Boolean).slice(0, 4);
    var imgs = (await Promise.all(srcs.map(function (u) { return load(proxied(u)); }))).filter(Boolean);
    if (!imgs.length) { var fb = await load('/media/placeholder.jpg'); if (fb) imgs = [fb]; }
    var n = imgs.length, G = 6;
    if (n === 1) cover(x, imgs[0], 0, 0, W, H);
    else if (n === 2) { cover(x, imgs[0], 0, 0, W, H / 2 - G / 2); cover(x, imgs[1], 0, H / 2 + G / 2, W, H / 2 - G / 2); }
    else if (n === 3) { var th = Math.round(H * 0.5); cover(x, imgs[0], 0, 0, W, th - G / 2); cover(x, imgs[1], 0, th + G / 2, W / 2 - G / 2, H - th - G / 2); cover(x, imgs[2], W / 2 + G / 2, th + G / 2, W / 2 - G / 2, H - th - G / 2); }
    else if (n >= 4) { var hw = W / 2 - G / 2, hh = H / 2 - G / 2; cover(x, imgs[0], 0, 0, hw, hh); cover(x, imgs[1], W / 2 + G / 2, 0, hw, hh); cover(x, imgs[2], 0, H / 2 + G / 2, hw, hh); cover(x, imgs[3], W / 2 + G / 2, H / 2 + G / 2, hw, hh); }
    var t = x.createLinearGradient(0, 0, 0, 380); t.addColorStop(0, 'rgba(0,0,0,.78)'); t.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = t; x.fillRect(0, 0, W, 380);
    var g = x.createLinearGradient(0, H * 0.3, 0, H); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.4, 'rgba(0,0,0,.88)'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, H * 0.3, W, H * 0.7);
    var logo = await load('/media/logo.png');
    if (logo) { var lh = 230, lw = logo.width / logo.height * lh; x.drawImage(logo, 56, 50, lw, lh); }
    x.textBaseline = 'alphabetic';
    x.fillStyle = '#ffc233'; x.font = '700 34px ' + sans; if (x.letterSpacing !== undefined) x.letterSpacing = '6px';
    x.fillText('RURAL BNB AFRICA', 64 + (logo ? logo.width / logo.height * 230 : 0) + 6, 188);
    if (x.letterSpacing !== undefined) x.letterSpacing = '0px';
    var y = 1130;
    if (o.label) { x.fillStyle = '#ffa81a'; x.font = '500 30px ' + sans; if (x.letterSpacing !== undefined) x.letterSpacing = '4px'; x.fillText(String(o.label).toUpperCase().slice(0, 44), 64, y); if (x.letterSpacing !== undefined) x.letterSpacing = '0px'; y += 30; }
    var size = 96, lines; x.fillStyle = '#f6efe4';
    do { x.font = '400 ' + size + 'px ' + serif; lines = wrap(x, o.title || '', W - 128, 5); size -= 6; } while (size > 56 && lines.join(' ').length < (o.title || '').length - 2 && lines.length >= 5);
    size += 6; x.font = '400 ' + size + 'px ' + serif;
    lines.forEach(function (l) { y += size * 1.08; x.fillText(l, 64, y); });
    y += 80; x.fillStyle = '#e4d8c6'; x.font = '400 42px ' + sans;
    var body = plain(o.text);
    if (body) { wrap(x, body, W - 128, 3).forEach(function (l) { x.fillText(l, 64, y); y += 58; }); y += 22; }
    x.fillStyle = body ? '#ffc233' : '#e4d8c6';
    wrap(x, BODY, W - 128, 5).forEach(function (l) { x.fillText(l, 64, y); y += 58; });
    x.fillStyle = '#ffa81a'; x.fillRect(64, H - 140, 120, 6);
    x.fillStyle = '#b9ab99'; x.font = '400 34px ' + sans; x.fillText(SITE, 64, H - 70);
    return new Promise(function (ok, no) { c.toBlob(function (b) { b ? ok(b) : no(new Error('Could not make the picture')); }, 'image/jpeg', 0.92); });
  }
  function slug(s) { return (s || 'story').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'story'; }
  function css() {
    if (document.getElementById('rs-css')) return;
    var s = document.createElement('style'); s.id = 'rs-css';
    s.textContent = '.rs-ov{position:fixed;inset:0;z-index:999;background:rgba(0,0,0,.82);display:grid;place-items:center;padding:16px;overflow:auto}.rs-box{display:grid;gap:14px;justify-items:center;max-width:min(92vw,420px);width:100%;font-family:"DM Sans",system-ui,sans-serif}.rs-box img{width:100%;height:auto;max-height:72vh;object-fit:contain;border-radius:16px;background:#14100c}.rs-row{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}.rs-b{min-height:44px;padding:.6rem 1.3rem;border-radius:999px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.08);color:#f6efe4;font:500 .95rem "DM Sans",system-ui,sans-serif;cursor:pointer}.rs-b.p{background:#ffa81a;border-color:#ffa81a;color:#1a0f02}.rs-m{color:#e6dccd;font-size:.95rem}';
    document.head.appendChild(s);
  }
  async function open(o) {
    css(); var ov = document.createElement('div'); ov.className = 'rs-ov'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Share card');
    ov.innerHTML = '<div class="rs-box"><p class="rs-m">Making your share card…</p></div>'; document.body.appendChild(ov);
    var close = function () { ov.remove(); document.removeEventListener('keydown', esc); }, esc = function (e) { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', esc); ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    var isAdmin = false; try { var ac = await window.RuralAuth.access(); isAdmin = !!(ac && ac.admin); } catch (e) {}
    var cur = Object.assign({}, o);
    if (!plain(cur.text) && cur.id && window.RuralAuth) { try { var tz = await window.RuralAuth.rpc('post_teaser', { p_id: cur.id }); if (tz) cur.text = tz; } catch (e) {} }
    async function render() {
      var box = ov.querySelector('.rs-box'); box.innerHTML = '<p class="rs-m">Making your share card…</p>';
      try {
        var blob = await build(cur), url = URL.createObjectURL(blob), name = 'rural-bnb-' + slug(o.title) + '.jpg';
        var file = null; try { file = new File([blob], name, { type: 'image/jpeg' }); } catch (e) {}
        var canShare = file && navigator.canShare && navigator.canShare({ files: [file] });
        box.innerHTML = '<img alt="Share card preview" src="' + url + '"><div class="rs-row">' + (canShare ? '<button class="rs-b p" data-s>Share</button>' : '') + '<button class="rs-b p" data-w style="background:#25d366;border-color:#25d366;color:#052e16">Send on WhatsApp</button>' + '<a class="rs-b ' + (canShare ? '' : 'p') + '" href="' + url + '" download="' + name + '" style="text-decoration:none;display:inline-grid;place-items:center">Download</a>' + (isAdmin ? '<label class="rs-b" style="cursor:pointer;display:inline-grid;place-items:center">Use my own image<input type="file" accept="image/*" data-up hidden></label>' : '') + '<button class="rs-b" data-c>Close</button></div>';
        box.querySelector('[data-c]').onclick = close;
        var up = box.querySelector('[data-up]'); if (up) up.onchange = function () { var f = up.files && up.files[0]; if (!f) return; cur.images = [URL.createObjectURL(f)]; cur.image = ''; render(); };
        var sb = box.querySelector('[data-s]'); if (sb) sb.onclick = function () { navigator.share({ files: [file], title: o.title, text: o.title + ' ' + link(o.url) }).catch(function () {}); };
        var wb = box.querySelector('[data-w]'); if (wb) wb.onclick = function () {
          var msg = o.title + '\n' + link(o.url);
          if (canShare) { navigator.share({ files: [file], title: o.title, text: msg }).catch(function () {}); return; }
          var a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
          window.open('https://wa.me/?text=' + encodeURIComponent(msg), '_blank');
        };
      } catch (e) { box.innerHTML = '<p class="rs-m">Sorry, the card could not be made. ' + (e.message || '') + '</p><button class="rs-b" data-c>Close</button>'; box.querySelector('[data-c]').onclick = close; }
    }
    render();
  }
  window.RuralShare = { open: open, build: build, plain: plain };
})();
