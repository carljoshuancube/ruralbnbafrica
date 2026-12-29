/* Backstage: Schedule articles. CSV + pictures in, calendar out (day, week, month).
   A scheduled article is a published article with a future date: the database hides it from visitors until that moment. */
(function () {
  var css = document.createElement('style');
  css.textContent = `
.sc{max-width:1180px}
.sc h1{margin:0 0 4px}
.sc-bar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:14px 0}
.sc-seg{display:inline-flex;border:1px solid var(--line);border-radius:99px;overflow:hidden}
.sc-seg button{background:transparent;color:var(--mut);border:0;padding:8px 16px;cursor:pointer;font:inherit;font-size:13px;font-weight:600}
.sc-seg button.on{background:var(--or);color:#140d07}
.sc-nav{display:inline-flex;gap:6px;align-items:center}
.sc-nav button{background:var(--panel);border:1px solid var(--line);color:var(--fg);border-radius:8px;padding:7px 12px;cursor:pointer;font:inherit}
.sc-nav button:hover{border-color:var(--or)}
.sc-title{font-size:22px;font-weight:700;min-width:190px}
.sc-key{display:flex;gap:14px;font-size:12px;color:var(--mut);flex-wrap:wrap;align-items:center}
.sc-key i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px;vertical-align:-1px}
.sc-sch{background:linear-gradient(135deg,#e8782a,#c75d14)}.sc-pub{background:#2f6b45}.sc-drf{background:#4a4038}
.sc-m{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));border:1px solid var(--line);border-radius:14px;overflow:hidden;background:var(--panel)}
.sc-dow{padding:10px 8px;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--mut);border-bottom:1px solid var(--line);background:#130f0c;text-align:center}
.sc-c{min-height:116px;border-right:1px solid var(--line);border-bottom:1px solid var(--line);padding:6px;display:flex;flex-direction:column;gap:4px;min-width:0;transition:background .15s}
.sc-c:nth-child(7n){border-right:0}
.sc-c.out{background:#100d0b}.sc-c.out .sc-n{opacity:.35}
.sc-c.over{background:#2a1c10;outline:2px dashed var(--or);outline-offset:-3px}
.sc-n{font-size:12px;font-weight:700;color:var(--mut);display:flex;justify-content:space-between;align-items:center}
.sc-c.today .sc-n span{background:var(--or);color:#140d07;border-radius:99px;padding:1px 8px}
.sc-n button{opacity:0;background:transparent;border:0;color:var(--or);cursor:pointer;font-size:16px;line-height:1;padding:0 2px}
.sc-c:hover .sc-n button{opacity:1}
.sc-chip{display:block;width:100%;text-align:left;border:0;border-radius:7px;padding:4px 7px;font:inherit;font-size:12px;color:#fff;cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sc-chip b{font-weight:700;opacity:.85;margin-right:5px}
.sc-chip.s{background:linear-gradient(135deg,#e8782a,#c75d14);color:#1a0f02}
.sc-chip.p{background:#2f6b45}.sc-chip.d{background:#4a4038}
.sc-chip:hover{filter:brightness(1.12)}
.sc-more{background:transparent;border:0;color:var(--mut);font-size:12px;text-align:left;cursor:pointer;padding:0 4px}
.sc-w{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:10px}
.sc-wc{border:1px solid var(--line);border-radius:14px;background:var(--panel);padding:10px;min-height:340px;display:flex;flex-direction:column;gap:8px;min-width:0}
.sc-wc.today{border-color:var(--or);box-shadow:0 0 0 1px var(--or) inset}
.sc-wc.over{background:#2a1c10}
.sc-wh{display:flex;justify-content:space-between;align-items:baseline;border-bottom:1px solid var(--line);padding-bottom:6px}
.sc-wh b{font-size:24px;line-height:1}.sc-wh span{font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:var(--mut)}
.sc-wi{border-radius:10px;padding:8px 9px;font-size:12px;cursor:pointer;color:#fff;white-space:normal;text-align:left;border:0;font:inherit;font-size:12px;width:100%}
.sc-wi small{display:block;opacity:.8;margin-bottom:2px;font-weight:700}
.sc-wi.s{background:linear-gradient(135deg,#e8782a,#c75d14);color:#1a0f02}.sc-wi.p{background:#2f6b45}.sc-wi.d{background:#4a4038}
.sc-wi span{display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
.sc-d{display:grid;gap:10px}
.sc-di{display:grid;grid-template-columns:78px 1fr auto;gap:14px;align-items:center;border:1px solid var(--line);border-radius:14px;padding:14px 16px;background:var(--panel);cursor:pointer}
.sc-di:hover{border-color:var(--or)}
.sc-di .tm{font-size:22px;font-weight:700}
.sc-di .tt{font-weight:700;font-size:16px}.sc-di .ex{font-size:13px;color:var(--mut);margin-top:3px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.sc-empty{border:1px dashed var(--line);border-radius:14px;padding:40px 20px;text-align:center;color:var(--mut)}
.sc-st{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:12px 0}
.sc-st div{border:1px solid var(--line);border-radius:12px;padding:12px 14px;background:var(--panel)}
.sc-st b{display:block;font-size:26px;color:var(--or)}.sc-st span{font-size:12px;color:var(--mut)}
.sc-ov{position:fixed;inset:0;background:rgba(0,0,0,.72);z-index:50;display:grid;place-items:center;padding:16px;overflow:auto}
.sc-box{background:var(--bg);border:1px solid var(--line);border-radius:16px;padding:20px;max-width:760px;width:100%;max-height:92vh;overflow:auto}
.sc-box h2{margin:0 0 6px}
.sc-box img.th{width:100%;max-height:220px;object-fit:cover;border-radius:10px;margin:8px 0;background:#241c15}
.sc-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
.sc-drop{border:2px dashed var(--line);border-radius:14px;padding:18px;text-align:center;color:var(--mut);margin:10px 0}
.sc-drop b{color:var(--fg)}
.sc-t td,.sc-t th{vertical-align:top}
.sc-ok{color:var(--ok)}.sc-warn{color:#e8b84a}.sc-no{color:var(--bad)}
.sc-bar2{height:8px;border-radius:99px;background:var(--line);overflow:hidden;margin:12px 0}.sc-bar2 i{display:block;height:100%;width:0;background:var(--or);transition:width .2s}
@media(max-width:820px){.sc-w{grid-template-columns:1fr}.sc-wc{min-height:0}.sc-c{min-height:84px}.sc-chip b{display:none}.sc-di{grid-template-columns:60px 1fr}.sc-di>:last-child{grid-column:1/-1}}
`;
  document.head.appendChild(css);

  var VIEW = 'month', CUR = new Date(), POSTS = [], CATS = [], BUSY = false;
  var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var DOW = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var ymd = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var hm = function (d) { return pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  var sod = function (d) { var x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
  var addD = function (d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; };
  var mondayOf = function (d) { var x = sod(d), k = (x.getDay() + 6) % 7; return addD(x, -k); };
  var local = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + hm(d); };
  var slugify = function (s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70); };

  function kind(p) {
    var t = p.published_at ? new Date(p.published_at) : null;
    if (p.status === 'published' && t && t > new Date()) return 's';
    if (p.status === 'published') return 'p';
    return 'd';
  }
  function byDay() {
    var m = {};
    POSTS.forEach(function (p) { if (!p.published_at) return; var d = new Date(p.published_at), k = ymd(d); (m[k] = m[k] || []).push(p); });
    Object.keys(m).forEach(function (k) { m[k].sort(function (a, b) { return new Date(a.published_at) - new Date(b.published_at); }); });
    return m;
  }

  async function load() {
    POSTS = await q('posts', 'select=id,title,excerpt,status,published_at,is_free,featured_media&published_at=not.is.null&order=published_at.desc&limit=3000');
    if (!CATS.length) CATS = await q('taxonomies', 'select=id,name&kind=eq.category&order=name');
  }

  /* ---------- the page ---------- */
  window.schedule = async function () {
    $('#list').innerHTML = '<div class="tools"><b>Schedule</b></div><div style="padding:0 12px 12px;font-size:13px;color:var(--mut);line-height:1.5">Plan your articles on a calendar.<br><br>' +
      '<button class="btn" id="scimp" style="width:100%;margin-bottom:8px">Upload a CSV</button>' +
      '<button class="btn ghost" id="scsam" style="width:100%;margin-bottom:8px">Download sample CSV</button>' +
      '<button class="btn ghost" id="scnew" style="width:100%">Write one article</button>' +
      '<br><br><b style="color:var(--fg)">Coming up</b><div id="scnext" style="margin-top:6px"></div></div>';
    $('#edit').innerHTML = '<p class="mut">Loading your calendar…</p>';
    await load();
    $('#scimp').onclick = openImport; $('#scsam').onclick = sample;
    $('#scnew').onclick = function () { tab = 'articles'; sel = 'new'; nav(); show(); };
    draw();
  };

  function draw() {
    var now = new Date(), sch = POSTS.filter(function (p) { return kind(p) === 's'; }).sort(function (a, b) { return new Date(a.published_at) - new Date(b.published_at); });
    var wk = sch.filter(function (p) { return new Date(p.published_at) < addD(now, 7); }).length;
    var nx = $('#scnext'); if (nx) nx.innerHTML = sch.length ? sch.slice(0, 8).map(function (p) {
      var d = new Date(p.published_at);
      return '<div class="row" data-id="' + p.id + '" style="padding:8px 4px"><div><div class="t" style="font-size:13px">' + esc(p.title) + '</div><div class="s">' + d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + ' · ' + hm(d) + '</div></div></div>';
    }).join('') : '<div style="font-size:13px">Nothing scheduled yet.</div>';
    if (nx) nx.querySelectorAll('[data-id]').forEach(function (r) { r.onclick = function () { detail(r.dataset.id); }; });

    var title, body;
    if (VIEW === 'month') {
      title = MON[CUR.getMonth()] + ' ' + CUR.getFullYear();
      var first = new Date(CUR.getFullYear(), CUR.getMonth(), 1), start = mondayOf(first), days = byDay(), todayK = ymd(now), cells = '';
      DOW.forEach(function (d) { cells += '<div class="sc-dow">' + d + '</div>'; });
      var weeks = Math.ceil(((first.getDay() + 6) % 7 + new Date(CUR.getFullYear(), CUR.getMonth() + 1, 0).getDate()) / 7);
      for (var i = 0; i < weeks * 7; i++) {
        var d = addD(start, i), k = ymd(d), it = days[k] || [], out = d.getMonth() !== CUR.getMonth();
        cells += '<div class="sc-c ' + (out ? 'out ' : '') + (k === todayK ? 'today' : '') + '" data-day="' + k + '"><div class="sc-n"><span>' + d.getDate() + '</span><button data-add="' + k + '" title="Schedule an article on this day">+</button></div>' +
          it.slice(0, 3).map(chip).join('') + (it.length > 3 ? '<button class="sc-more" data-go="' + k + '">+' + (it.length - 3) + ' more</button>' : '') + '</div>';
      }
      body = '<div class="sc-m">' + cells + '</div>';
    } else if (VIEW === 'week') {
      var ws = mondayOf(CUR), we = addD(ws, 6), days2 = byDay(), tk = ymd(now);
      title = ws.getDate() + ' ' + MON[ws.getMonth()].slice(0, 3) + ' – ' + we.getDate() + ' ' + MON[we.getMonth()].slice(0, 3) + ' ' + we.getFullYear();
      body = '<div class="sc-w">' + [0, 1, 2, 3, 4, 5, 6].map(function (n) {
        var d = addD(ws, n), k = ymd(d), it = days2[k] || [];
        return '<div class="sc-wc ' + (k === tk ? 'today' : '') + '" data-day="' + k + '"><div class="sc-wh"><span>' + DOW[n] + '</span><b>' + d.getDate() + '</b></div>' +
          (it.length ? it.map(function (p) { var t = new Date(p.published_at); return '<button class="sc-wi ' + kind(p) + '" draggable="true" data-id="' + p.id + '"><small>' + hm(t) + '</small><span>' + esc(p.title) + '</span></button>'; }).join('') : '<div style="color:var(--mut);font-size:12px">Free day</div>') +
          '<button class="sc-more" data-add="' + k + '" style="margin-top:auto">+ Add</button></div>';
      }).join('') + '</div>';
    } else {
      var dk = ymd(CUR), it2 = (byDay()[dk] || []);
      title = CUR.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      body = it2.length ? '<div class="sc-d">' + it2.map(function (p) {
        var t = new Date(p.published_at), kd = kind(p);
        return '<div class="sc-di" data-id="' + p.id + '"><div class="tm">' + hm(t) + '</div><div><div class="tt">' + esc(p.title) + '</div><div class="ex">' + esc(p.excerpt || '') + '</div></div><span class="pill ' + (kd === 's' ? 'draft' : kd === 'p' ? 'published' : '') + '">' + (kd === 's' ? 'Scheduled' : kd === 'p' ? 'Live' : 'Draft') + '</span></div>';
      }).join('') + '</div>' : '<div class="sc-empty">Nothing planned for this day.<br><br><button class="btn" data-add="' + dk + '">Schedule an article</button></div>';
    }
    var live = POSTS.filter(function (p) { return kind(p) === 'p'; }).length, nxt = sch[0];
    $('#edit').innerHTML = '<div class="sc"><h1>Schedule</h1><div class="mut">Articles go live by themselves at the date and time you set. Drag an article to another day to move it.</div>' +
      '<div class="sc-st"><div><b>' + sch.length + '</b><span>scheduled</span></div><div><b>' + wk + '</b><span>going live in the next 7 days</span></div><div><b>' + (nxt ? new Date(nxt.published_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : '–') + '</b><span>next one goes live</span></div><div><b>' + live + '</b><span>already live</span></div></div>' +
      '<div class="sc-bar"><div class="sc-nav"><button id="scp">‹</button><button id="sct">Today</button><button id="scn">›</button></div><div class="sc-title">' + esc(title) + '</div><span style="flex:1"></span>' +
      '<div class="sc-seg">' + ['day', 'week', 'month'].map(function (v) { return '<button data-v="' + v + '" class="' + (v === VIEW ? 'on' : '') + '">' + v[0].toUpperCase() + v.slice(1) + '</button>'; }).join('') + '</div></div>' +
      '<div class="sc-key"><span><i class="sc-sch"></i>Scheduled</span><span><i class="sc-pub"></i>Live</span><span><i class="sc-drf"></i>Draft with a date</span></div><div style="height:12px"></div>' + body + '</div>';
    wire();
  }
  function chip(p) { var t = new Date(p.published_at); return '<button class="sc-chip ' + kind(p) + '" draggable="true" data-id="' + p.id + '" title="' + esc(p.title) + '"><b>' + hm(t) + '</b>' + esc(p.title) + '</button>'; }

  function step(n) { if (VIEW === 'month') CUR = new Date(CUR.getFullYear(), CUR.getMonth() + n, 1); else if (VIEW === 'week') CUR = addD(CUR, 7 * n); else CUR = addD(CUR, n); draw(); }
  function wire() {
    $('#scp').onclick = function () { step(-1); }; $('#scn').onclick = function () { step(1); }; $('#sct').onclick = function () { CUR = new Date(); draw(); };
    document.querySelectorAll('.sc-seg [data-v]').forEach(function (b) { b.onclick = function () { VIEW = b.dataset.v; draw(); }; });
    document.querySelectorAll('.sc [data-id]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); detail(b.dataset.id); }; });
    document.querySelectorAll('.sc [data-add]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); addOne(b.dataset.add); }; });
    document.querySelectorAll('.sc [data-go]').forEach(function (b) { b.onclick = function (e) { e.stopPropagation(); var p = b.dataset.go.split('-'); CUR = new Date(+p[0], +p[1] - 1, +p[2]); VIEW = 'day'; draw(); }; });
    var drag = null;
    document.querySelectorAll('.sc [draggable]').forEach(function (el) {
      el.ondragstart = function (e) { drag = el.dataset.id; e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', drag); } catch (x) {} };
    });
    document.querySelectorAll('.sc [data-day]').forEach(function (c) {
      c.ondragover = function (e) { if (drag) { e.preventDefault(); c.classList.add('over'); } };
      c.ondragleave = function () { c.classList.remove('over'); };
      c.ondrop = async function (e) {
        e.preventDefault(); c.classList.remove('over'); if (!drag) return;
        var p = POSTS.find(function (x) { return x.id === drag; }); drag = null; if (!p) return;
        var old = new Date(p.published_at), parts = c.dataset.day.split('-'), nd = new Date(+parts[0], +parts[1] - 1, +parts[2], old.getHours(), old.getMinutes());
        try { await api('/posts?id=eq.' + p.id, { method: 'PATCH', body: JSON.stringify({ published_at: nd.toISOString(), updated_at: new Date().toISOString() }) }); p.published_at = nd.toISOString(); cache.posts = null; toast('Moved to ' + nd.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })); draw(); } catch (x) { toast(x.message); }
      };
    });
  }

  /* ---------- one article ---------- */
  async function detail(id) {
    var p = POSTS.find(function (x) { return x.id === id; }); if (!p) return;
    var m = p.featured_media ? (await q('media', 'select=data_url,legacy_url&id=eq.' + p.featured_media).catch(function () { return []; }))[0] : null;
    var kd = kind(p), d = new Date(p.published_at), ov = document.createElement('div'); ov.className = 'sc-ov';
    ov.innerHTML = '<div class="sc-box"><h2>' + esc(p.title) + '</h2><span class="pill ' + (kd === 's' ? 'draft' : kd === 'p' ? 'published' : '') + '">' + (kd === 's' ? 'Scheduled' : kd === 'p' ? 'Live now' : 'Draft') + '</span>' +
      (m && (m.data_url || m.legacy_url) ? '<img class="th" alt="" src="' + esc(m.data_url || m.legacy_url) + '">' : '') +
      '<p class="mut" style="margin:8px 0">' + esc(p.excerpt || '') + '</p><label>Goes live on</label><input type="datetime-local" id="scdt" value="' + local(d) + '">' +
      '<div class="sc-row"><button class="btn" id="scsv">Save time</button>' + (kd === 's' ? '<button class="btn ghost" id="scun">Take off the calendar (make a draft)</button>' : kd === 'd' ? '<button class="btn ghost" id="scpb">Schedule it</button>' : '') +
      '<button class="btn ghost" id="scop">Open in editor</button><button class="btn bad" id="scdl">Delete</button><button class="btn ghost" id="scx">Close</button></div></div>';
    document.body.appendChild(ov); var close = function () { ov.remove(); };
    ov.onclick = function (e) { if (e.target === ov) close(); }; ov.querySelector('#scx').onclick = close;
    var patch = async function (row, msg) { try { await api('/posts?id=eq.' + id, { method: 'PATCH', body: JSON.stringify(Object.assign({ updated_at: new Date().toISOString() }, row)) }); cache.posts = null; await load(); close(); draw(); toast(msg); } catch (x) { toast(x.message); } };
    ov.querySelector('#scsv').onclick = function () { var v = ov.querySelector('#scdt').value; if (!v) { toast('Choose a date and time'); return; } patch({ published_at: new Date(v).toISOString() }, 'Time saved'); };
    var un = ov.querySelector('#scun'); if (un) un.onclick = function () { patch({ status: 'draft' }, 'Moved to drafts'); };
    var pb = ov.querySelector('#scpb'); if (pb) pb.onclick = function () { var v = ov.querySelector('#scdt').value; patch({ status: 'published', published_at: new Date(v || Date.now()).toISOString() }, 'Scheduled'); };
    ov.querySelector('#scop').onclick = function () { close(); tab = 'articles'; sel = id; nav(); show(); };
    var dl = ov.querySelector('#scdl'); dl.onclick = async function () { if (!dl.dataset.s) { dl.dataset.s = 1; dl.textContent = 'Press again to delete'; return; } try { await api('/posts?id=eq.' + id, { method: 'DELETE' }); cache.posts = null; await load(); close(); draw(); toast('Deleted'); } catch (x) { toast(x.message); } };
  }

  /* ---------- write one (quick) ---------- */
  function addOne(day) {
    var ov = document.createElement('div'); ov.className = 'sc-ov';
    ov.innerHTML = '<div class="sc-box"><h2>Schedule an article</h2><div class="mut">For many at once, use Upload a CSV.</div><label>Title</label><input id="a1"><label>Short extract</label><textarea id="a2" style="min-height:90px"></textarea><label>Goes live on</label><input type="datetime-local" id="a3" value="' + day + 'T09:00">' +
      '<label style="display:flex;gap:8px;align-items:center;margin-top:12px"><input type="checkbox" id="a4" style="width:auto"> Free for guests</label>' +
      '<div class="sc-row"><button class="btn" id="a5">Schedule</button><button class="btn ghost" id="a6">Cancel</button></div></div>';
    document.body.appendChild(ov); ov.querySelector('#a6').onclick = function () { ov.remove(); };
    ov.querySelector('#a5').onclick = async function () {
      var t = ov.querySelector('#a1').value.trim(), x = ov.querySelector('#a2').value.trim(); if (!t) { toast('Give it a title'); return; }
      try { await api('/posts', { method: 'POST', body: JSON.stringify({ title: t, slug: await uniqueSlug(t), excerpt: x, body_html: x ? '<p>' + esc(x) + '</p>' : '', status: 'published', is_free: ov.querySelector('#a4').checked, published_at: new Date(ov.querySelector('#a3').value).toISOString() }) }); cache.posts = null; ov.remove(); await load(); draw(); toast('Scheduled'); } catch (e) { toast(e.message); }
    };
  }
  async function uniqueSlug(t) {
    var base = slugify(t) || 'article', s = base, n = 1;
    for (; ;) { var r = await q('posts', 'select=id&slug=eq.' + encodeURIComponent(s) + '&limit=1'); if (!r.length) return s; n++; s = base + '-' + n; }
  }

  /* ---------- CSV ---------- */
  function parseCSV(text) {
    text = text.replace(/^\uFEFF/, ''); var rows = [], row = [], f = '', inq = false;
    var delim = (text.split('\n')[0].match(/;/g) || []).length > (text.split('\n')[0].match(/,/g) || []).length ? ';' : ',';
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (inq) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else inq = false; } else f += c; }
      else if (c === '"') inq = true;
      else if (c === delim) { row.push(f); f = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); f = ''; if (row.some(function (x) { return x.trim() !== ''; })) rows.push(row); row = []; }
      else f += c;
    }
    row.push(f); if (row.some(function (x) { return x.trim() !== ''; })) rows.push(row);
    return rows;
  }
  var ALIAS = { title: ['title', 'headline', 'name'], extract: ['extract', 'excerpt', 'summary', 'intro', 'description'], image: ['image', 'image link', 'image url', 'image file', 'picture', 'photo', 'image_link', 'imagelink'], date: ['date', 'publish date', 'publish_date', 'publish on', 'go live', 'scheduled', 'schedule'], time: ['time', 'publish time', 'publish_time'], category: ['category', 'categories', 'topic', 'section'], free: ['free', 'free for guests', 'is free'], text: ['text', 'article', 'body', 'full text', 'content'] };
  function colOf(h) { h = h.trim().toLowerCase(); for (var k in ALIAS) if (ALIAS[k].indexOf(h) > -1) return k; return null; }
  function parseDate(ds, ts) {
    ds = (ds || '').trim(); ts = (ts || '').trim(); if (!ds) return null; var m, y, mo, d, h = 9, mi = 0;
    if ((m = ds.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2}))?/))) { y = +m[1]; mo = +m[2]; d = +m[3]; if (m[4]) { h = +m[4]; mi = +m[5]; } }
    else if ((m = ds.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})(?:[ T](\d{1,2}):(\d{2}))?/))) { d = +m[1]; mo = +m[2]; y = +m[3]; if (m[4]) { h = +m[4]; mi = +m[5]; } }
    else { var t = new Date(ds); if (isNaN(t)) return null; y = t.getFullYear(); mo = t.getMonth() + 1; d = t.getDate(); }
    if ((m = ts.match(/^(\d{1,2}):(\d{2})\s*(am|pm)?/i))) { h = +m[1]; mi = +m[2]; if (m[3]) { var pm = m[3].toLowerCase() === 'pm'; if (pm && h < 12) h += 12; if (!pm && h === 12) h = 0; } }
    var r = new Date(y, mo - 1, d, h, mi); return isNaN(r) || r.getMonth() !== mo - 1 ? null : r;
  }
  function sample() {
    var t = addD(new Date(), 1), f = function (n) { return ymd(addD(t, n)); };
    var rows = [['title', 'extract', 'image', 'date', 'time', 'category', 'free', 'text'],
      ['Building with local stone', 'How villages across Africa are turning local stone into lodges that last.', 'local-stone.jpg', f(0), '09:00', 'Rural Development', 'yes', ''],
      ['Hosting your first guests', 'Five things to get right before the first visitor arrives.', 'first-guests.jpg', f(2), '09:00', 'Tourism', 'no', ''],
      ['A morning at the Rural Expo', 'What we saw, who we met and what comes next.', 'https://example.com/expo.jpg', f(5), '14:30', 'Rural Expo', 'yes', 'Optional: the full article text goes here.']];
    var csv = rows.map(function (r) { return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
    var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv' })); a.download = 'rural-bnb-schedule-sample.csv'; a.click();
  }

  function shrinkFile(file) { return shrink(file); }
  var IMGS = {}, ROWS = [];

  function openImport() {
    IMGS = {}; ROWS = [];
    var ov = document.createElement('div'); ov.className = 'sc-ov'; ov.id = 'scov';
    ov.innerHTML = '<div class="sc-box" style="max-width:980px"><h2>Upload a CSV</h2><div class="mut">Columns: <b>title</b>, <b>extract</b>, <b>image</b> (a file name or a web link), <b>date</b>, <b>time</b>, and optionally <b>category</b>, <b>free</b> (yes or no) and <b>text</b> (the full article). Not sure? Press Download sample CSV first.</div>' +
      '<div class="sc-drop"><b>1. Choose your CSV file</b><br><input type="file" id="scf" accept=".csv,text/csv" style="margin-top:8px"></div>' +
      '<div class="sc-drop"><b>2. Choose the pictures</b> (all at once, matching the file names in the CSV)<br><input type="file" id="sci" accept="image/*" multiple style="margin-top:8px"><div id="scic" class="mut" style="margin-top:6px"></div></div>' +
      '<div id="scpv"></div><div class="sc-row" id="scact"><button class="btn ghost" id="scc">Close</button></div></div>';
    document.body.appendChild(ov);
    var close = function () { if (BUSY) return; ov.remove(); }; ov.querySelector('#scc').onclick = close; ov.onclick = function (e) { if (e.target === ov) close(); };
    ov.querySelector('#scf').onchange = async function (e) { var f = e.target.files[0]; if (!f) return; ROWS = build(parseCSV(await f.text())); preview(); };
    ov.querySelector('#sci').onchange = function (e) { IMGS = {}; [].forEach.call(e.target.files, function (f) { IMGS[f.name.toLowerCase()] = f; }); $('#scic').textContent = e.target.files.length + ' picture' + (e.target.files.length === 1 ? '' : 's') + ' ready'; if (ROWS.length) { ROWS.forEach(check); preview(); } };
  }
  function build(rows) {
    if (rows.length < 2) { toast('That file has no articles in it'); return []; }
    var map = rows[0].map(colOf), out = [];
    for (var i = 1; i < rows.length; i++) { var o = { n: i + 1 }; rows[i].forEach(function (v, k) { if (map[k]) o[map[k]] = v.trim(); }); o.when = parseDate(o.date, o.time); check(o); out.push(o); }
    return out;
  }
  function check(o) {
    o.err = []; o.warn = [];
    if (!o.title) o.err.push('No title');
    if (!o.when) o.err.push('Date not understood (use 2027-01-15 or 15/01/2027)');
    else if (o.when < new Date()) o.warn.push('Date has passed, so it goes live straight away');
    var im = (o.image || '').trim();
    if (im && !/^https?:\/\//i.test(im)) { var base = im.split(/[\\/]/).pop().toLowerCase(); o.file = IMGS[base] || null; if (!o.file) o.warn.push('Picture "' + im + '" not chosen yet'); }
    else o.file = null;
    if (o.category) { o.cats = o.category.split(/[;|]|,(?=\s*[A-Z])/).map(function (c) { return c.trim(); }).filter(Boolean).map(function (c) { var f = CATS.find(function (x) { return x.name.toLowerCase() === c.toLowerCase(); }); if (!f) o.warn.push('Category "' + c + '" does not exist'); return f; }).filter(Boolean); } else o.cats = [];
  }
  function preview() {
    var pv = $('#scpv'), act = $('#scact'); if (!ROWS.length) { pv.innerHTML = ''; return; }
    var good = ROWS.filter(function (r) { return !r.err.length; });
    pv.innerHTML = '<div style="overflow-x:auto"><table class="sc-t"><thead><tr><th>#</th><th>Title</th><th>Goes live</th><th>Picture</th><th>Category</th><th>Check</th></tr></thead><tbody>' + ROWS.map(function (r) {
      return '<tr><td>' + r.n + '</td><td>' + esc(r.title || '') + '<div class="mut" style="font-size:12px">' + esc((r.extract || '').slice(0, 90)) + '</div></td><td>' + (r.when ? r.when.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) + ' ' + hm(r.when) : '–') + '</td><td>' + esc(r.image || '–') + '</td><td>' + esc(r.category || '') + '</td><td>' +
        (r.err.length ? '<span class="sc-no">' + r.err.join('<br>') + '</span>' : r.warn.length ? '<span class="sc-warn">' + r.warn.join('<br>') + '</span>' : '<span class="sc-ok">Ready</span>') + '</td></tr>';
    }).join('') + '</tbody></table></div><label style="display:flex;gap:8px;align-items:center;margin-top:12px"><input type="checkbox" id="scdr" style="width:auto"> Save as drafts instead of scheduling</label><div style="margin-top:12px;padding:12px 14px;border:1px solid var(--or);border-radius:10px;color:var(--fg)"><b>3. Nothing is saved yet.</b> Check the list above, then press the orange <b>Save and schedule</b> button below. Rows marked in red are skipped.</div><div class="sc-bar2" id="scbar" style="display:none"><i></i></div><div id="scmsg" class="mut"></div>';
    act.innerHTML = '<button class="btn" id="scgo"' + (good.length ? '' : ' disabled') + '>' + (($('#scdr') && $('#scdr').checked) ? 'Save ' : 'Save and schedule ') + good.length + ' article' + (good.length === 1 ? '' : 's') + '</button><button class="btn ghost" id="scc2">Close</button>';
    $('#scc2').onclick = function () { if (!BUSY) $('#scov').remove(); };
    $('#scdr').onchange = function () { $('#scgo').textContent = (this.checked ? 'Save ' : 'Save and schedule ') + good.length + ' article' + (good.length === 1 ? '' : 's') + (this.checked ? ' as drafts' : ''); };
    $('#scgo').onclick = function () { runImport(good); };
  }
  async function runImport(rows) {
    BUSY = true; var go = $('#scgo'); go.disabled = true; var bar = $('#scbar'); bar.style.display = 'block'; var fill = bar.firstChild, msg = $('#scmsg'), draft = $('#scdr').checked, done = 0, fail = [], made = {};
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i]; msg.textContent = 'Working on ' + (i + 1) + ' of ' + rows.length + ': ' + r.title;
      try {
        var mid = null;
        if (r.file) {
          var key = r.file.name.toLowerCase();
          if (!made[key]) { var d = await shrinkFile(r.file); made[key] = (await api('/media', { method: 'POST', body: JSON.stringify({ title: r.file.name.replace(/\.[^.]+$/, ''), alt_text: r.title, mime_type: 'image/jpeg', data_url: d }) }))[0].id; }
          mid = made[key];
        } else if (/^https?:\/\//i.test(r.image || '')) {
          mid = (await api('/media', { method: 'POST', body: JSON.stringify({ title: r.title, alt_text: r.title, legacy_url: r.image }) }))[0].id;
        }
        var body = r.text ? (/<\w+[^>]*>/.test(r.text) ? r.text : r.text.split(/\n{2,}/).map(function (p) { return '<p>' + esc(p.trim()) + '</p>'; }).join('')) : (r.extract ? '<p>' + esc(r.extract) + '</p>' : '');
        var row = { title: r.title, slug: await uniqueSlug(r.title), excerpt: r.extract || null, body_html: body, status: draft ? 'draft' : 'published', is_free: /^(y|yes|true|1|free)$/i.test(r.free || ''), published_at: r.when.toISOString(), featured_media: mid };
        var pid = (await api('/posts', { method: 'POST', body: JSON.stringify(row) }))[0].id;
        if (r.cats.length) await api('/post_taxonomies', { method: 'POST', body: JSON.stringify(r.cats.map(function (c) { return { post_id: pid, taxonomy_id: c.id }; })) });
        done++;
      } catch (e) { fail.push(r.title + ': ' + e.message); }
      fill.style.width = Math.round((i + 1) / rows.length * 100) + '%';
    }
    BUSY = false; cache.posts = null; cache.media = null; await load();
    msg.innerHTML = '<b class="' + (fail.length ? 'sc-warn' : 'sc-ok') + '" style="font-size:18px">&#10003; Saved: ' + done + ' ' + (draft ? 'article' + (done === 1 ? '' : 's') + ' saved as drafts' : 'article' + (done === 1 ? '' : 's') + ' scheduled') + (fail.length ? ', ' + fail.length + ' failed' : '') + '.</b>' + (fail.length ? '<br>' + fail.map(esc).join('<br>') : '');
    $('#scact').innerHTML = '<button class="btn" id="scdn">See the calendar</button>';
    $('#scdn').onclick = function () { $('#scov').remove(); var f = rows.filter(function () { return true; }).map(function (x) { return x.when; }).sort(function (a, b) { return a - b; })[0]; if (f) CUR = f; draw(); };
  }
})();
