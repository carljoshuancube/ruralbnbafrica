/* Backstage: email every registered member with instructions for their new account.
   The site has no email service yet, so this tool prepares the message and the address list
   and opens it in the admin's own email app in small batches. */
(function () {
  var GROUPS = [['active', 'Everyone except suspended members'], ['approved', 'Approved members only'], ['pending_review', 'Members waiting for review'], ['all', 'Every member']];
  var BATCH = 25;
  var DEFAULT_SUBJECT = 'Your new Rural BnB Africa account: how to sign in';
  var DEFAULT_BODY = [
    'Hello,',
    '',
    'Rural BnB Africa has a new website and your account has moved across with it. Here is how to get in.',
    '',
    '1. Go to https://ruralbnbafrica.com/members',
    '2. Tap "First time? Create your login".',
    '3. Type this same email address (the one this message was sent to) and choose a password of at least 8 letters or numbers.',
    '4. Tap "Create login". You will land on your dashboard, where you can see your tokens and your membership.',
    'Next time, just sign in with the same email and password.',
    '',
    'What you can do on the site:',
    '- Read the daily articles, thatched home designs, village activities and business plans.',
    '- Start a free 7-day trial of any plan: Registered ($50 once-off for January), Advanced ($100) or VIP Club ($150).',
    '- Download the books from the Downloads page once you are signed in.',
    '',
    'Stuck? Reply to this email or WhatsApp +263774280811 and we will help you.',
    '',
    'Carl Joshua Ncube',
    'Rural BnB Africa',
    'https://ruralbnbafrica.com'
  ].join('\n');

  function recipients(group) {
    var ms = (typeof cache !== "undefined" && cache.members) || [];
    var seen = {}, out = [];
    ms.forEach(function (m) {
      var e = (m.email || '').trim().toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e) || seen[e]) return;
      if (group === 'active' && m.status === 'suspended') return;
      if (group === 'approved' && m.status !== 'approved') return;
      if (group === 'pending_review' && m.status !== 'pending_review') return;
      seen[e] = 1; out.push(e);
    });
    return out;
  }
  function chunks(a, n) { var r = []; for (var i = 0; i < a.length; i += n) r.push(a.slice(i, i + n)); return r; }
  function copy(text, ok) {
    function fallback() { var t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); toast(ok); } catch (e) { toast('Could not copy. Select the text and copy it by hand.'); } t.remove(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { toast(ok); }, fallback); else fallback();
  }

  window.mailer = async function () {
    if (!cache.members) cache.members = await q('member_accounts', 'select=id,name,email,status,categories,tokens,registered_at,last_login_at&order=registered_at.desc&limit=1000');
    $('#list').innerHTML = '<div class="tools"><b>Email members</b></div><div class="mut" style="padding:0 14px 12px;font-size:13px;line-height:1.5">Write one message, then send it to every member in small batches from your own email app.</div>';
    $('#edit').innerHTML =
      '<h1>Email all members</h1>' +
      '<p class="mut" style="max-width:640px;line-height:1.5">The site cannot send email by itself yet. This page prepares the message and the address list. Each batch opens in your email app with the members hidden in the BCC line, so nobody sees anyone else\'s address.</p>' +
      '<label>Who should get it<select id="eg">' + GROUPS.map(function (g) { return '<option value="' + g[0] + '">' + g[1] + '</option>'; }).join('') + '</select></label>' +
      '<div id="ec" class="mut" style="margin:6px 0 12px"></div>' +
      '<label>Subject<input id="es" value="' + esc(DEFAULT_SUBJECT) + '"></label>' +
      '<label>Message<textarea id="eb" rows="20" style="width:100%;font:inherit;line-height:1.5">' + esc(DEFAULT_BODY) + '</textarea></label>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin:10px 0"><button class="btn" id="ecopyb" type="button">Copy message</button><button class="btn ghost" id="ecopya" type="button">Copy all addresses</button><button class="btn ghost" id="ecsv" type="button">Download address list (CSV)</button><button class="btn ghost" id="ereset" type="button">Restore the standard message</button></div>' +
      '<h3 style="margin-top:22px">Send in batches</h3><p class="mut" style="max-width:640px;line-height:1.5">Each button opens a new email to yourself with up to ' + BATCH + ' members in BCC. Press Send, then come back for the next batch. Batches you have opened turn green.</p>' +
      '<div id="eba" style="display:flex;gap:8px;flex-wrap:wrap"></div>';
    var done = {};
    function group() { return $('#eg').value; }
    function draw() {
      var r = recipients(group()), bs = chunks(r, BATCH);
      $('#ec').textContent = r.length + ' people will receive this, in ' + bs.length + ' batch' + (bs.length === 1 ? '' : 'es') + '.';
      $('#eba').innerHTML = bs.map(function (b, i) { return '<button class="btn ' + (done[group() + i] ? '' : 'ghost') + '" data-b="' + i + '" type="button"' + (done[group() + i] ? ' style="border-color:var(--ok);color:var(--ok)"' : '') + '>Batch ' + (i + 1) + ' of ' + bs.length + ' (' + b.length + ')</button>'; }).join('') || '<span class="mut">No members with an email address in this group.</span>';
      document.querySelectorAll('#eba [data-b]').forEach(function (b) {
        b.onclick = function () {
          var i = +b.dataset.b, list = chunks(recipients(group()), BATCH)[i];
          var me = (typeof ME === 'string' && ME) || 'carlncube@gmail.com';
          var url = 'mailto:' + encodeURIComponent(me) + '?bcc=' + encodeURIComponent(list.join(',')) + '&subject=' + encodeURIComponent($('#es').value) + '&body=' + encodeURIComponent($('#eb').value);
          done[group() + i] = 1; draw(); location.href = url;
        };
      });
    }
    $('#eg').onchange = draw; draw();
    $('#ecopyb').onclick = function () { copy($('#es').value + '\n\n' + $('#eb').value, 'Message copied'); };
    $('#ecopya').onclick = function () { copy(recipients(group()).join(', '), 'Addresses copied'); };
    $('#ereset').onclick = function () { $('#es').value = DEFAULT_SUBJECT; $('#eb').value = DEFAULT_BODY; toast('Standard message restored'); };
    $('#ecsv').onclick = function () {
      var ms = cache.members, set = {}; recipients(group()).forEach(function (e) { set[e] = 1; });
      var rows = [['name', 'email', 'status']].concat(ms.filter(function (m) { return set[(m.email || '').trim().toLowerCase()]; }).map(function (m) { return [m.name || '', m.email, m.status]; }));
      var csv = rows.map(function (r) { return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(','); }).join('\n');
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'rural-bnb-members.csv'; document.body.appendChild(a); a.click(); a.remove();
    };
  };
})();
