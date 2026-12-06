/* Shell: role-based header and sidebar, access control, state switching (?state=e1), demo bar. */
(() => {
  const P = new URLSearchParams(location.search), b = document.body, IP = window.IP;
  const EA = 'Engineering Aid', PE = 'Project Engineer', MV = 'Management Viewer', SA = 'System Administrator';
  const NAV = { [EA]: ['Dashboard', 'Projects', 'Update progress', 'Schedule and conditions', 'Documents', 'Notifications'],
    [PE]: ['Dashboard', 'Projects', 'Review of updates', 'Schedule and conditions', 'Documents', 'Reports', 'Log History', 'Notifications'],
    [MV]: ['Dashboard', 'Projects', 'Documents', 'Reports'], [SA]: ['Account management', 'Log History'] };
  const HREF = { 'Dashboard': 'dashboard.html', 'Projects': 'projects.html', 'Update progress': 'update-progress.html', 'Schedule and conditions': 'schedule.html', 'Documents': 'documents.html',
    'Review of updates': 'review.html', 'Reports': 'reports.html', 'Log History': 'log-history.html', 'Notifications': 'notifications.html', 'Account management': 'accounts.html' };
  const ALLOW = { 'dashboard.html': [EA, PE, MV], 'dashboard-year.html': [EA, PE, MV], 'projects.html': [EA, PE, MV], 'project-new.html': [EA, PE], 'project-details.html': [EA, PE, MV], 'update-progress.html': [EA],
    'review.html': [PE], 'return.html': [PE], 'schedule.html': [EA, PE], 'documents.html': [EA, PE, MV], 'reports.html': [PE, MV], 'log-history.html': [PE, SA], 'accounts.html': [SA], 'account-log.html': [SA], 'notifications.html': [EA, PE] };
  const PAGE = location.pathname.split('/').pop() || 'index.html', shell = b.dataset.shell !== 'none';
  const q = (s, r = document) => [...r.querySelectorAll(s)], has = (v, s) => v.split(' ').includes(s);
  if (shell && P.get('role') && NAV[P.get('role')]) IP.demo(P.get('role'));
  let sess = IP.session();
  if (shell && sess && Date.now() - sess.last > 30 * 60e3) { IP.logout(); location.replace('dashboard.html?state=expired'); return; }
  IP.touch(); sess = IP.session();
  const role = IP.role = (sess && sess.role) || b.dataset.role, me = IP.me = sess ? IP.user(sess.u) : null;
  if (shell && ALLOW[PAGE] && !ALLOW[PAGE].includes(role)) { location.replace('access-denied.html'); return; }
  function apply(state) {
    b.dataset.state = state;
    q('[data-show]').forEach(e => e.hidden = !has(e.dataset.show, state));
    q('[data-invalid]').forEach(e => e.classList.toggle('is-invalid', has(e.dataset.invalid, state)));
    q('[data-disable]').forEach(e => e.disabled = has(e.dataset.disable, state));
    q('.statebar a[data-s]').forEach(a => a.classList.toggle('is-active', a.dataset.s === state));
  }
  IP.setState = apply;
  if (shell) {
    const nav = NAV[role] || NAV[EA], hasN = nav.includes('Notifications');
    const app = document.createElement('div'); app.className = 'app';
    const top = document.createElement('header'); top.className = 'topbar';
    top.innerHTML = `<div class="brand"><strong>IPMIMS</strong><small>MSU-Naawan - Infrastructure Project Monitoring</small></div>
      <div class="topbar__right">${hasN ? '<button class="bell" aria-label="Notifications" aria-expanded="false"><svg viewBox="0 0 24 24"><path d="M12 3a5 5 0 0 0-5 5v3l-2 4h14l-2-4V8a5 5 0 0 0-5-5zM10 19a2 2 0 0 0 4 0"/></svg></button>' : ''}
      <span>${me ? me.name : '[User name]'}</span><span class="role">${role}</span><div class="dropdown card" hidden></div></div>`;
    const side = document.createElement('aside'); side.className = 'sidebar';
    side.innerHTML = '<nav aria-label="Main">' + nav.map(x => `<a href="${HREF[x]}" class="${x === b.dataset.active ? 'is-active' : ''}" data-n="${x}">${x}</a>`).join('') + '<hr><a href="login.html" id="signout">Sign out</a></nav>';
    const main = document.getElementById('main'); b.prepend(app); app.append(top, side, main);
    const bell = top.querySelector('.bell'), dd = top.querySelector('.dropdown');
    IP.refreshBadge = () => {
      const n = IP.unread(role);
      if (bell) { const o = bell.querySelector('b'); if (o) o.remove(); if (n) bell.insertAdjacentHTML('beforeend', `<b>${n}</b>`);
        dd.innerHTML = `<header>Notifications <a href="#" id="markall">Mark all as read</a></header>` + (IP.notes(role).slice(0, 4).map(x => `<div class="notice${x.unread ? ' is-unread' : ''}"><h3>${x.title}</h3><time>${IP.fmt(x.t.slice(0, 10)).slice(0, 5)}</time><p>${x.msg}</p></div>`).join('') || '<div class="notice"><p>You are all caught up.</p></div>') + '<footer><a href="notifications.html">View all notifications</a></footer>';
        const m = dd.querySelector('#markall'); m.onclick = e => { e.preventDefault(); IP.notes(role).forEach(x => x.unread = false); IP.save(); IP.refreshBadge(); if (IP.onRead) IP.onRead(); }; }
      const a = side.querySelector('[data-n="Notifications"]'); if (a) { const o = a.querySelector('.count'); if (o) o.remove(); if (n) a.insertAdjacentHTML('beforeend', `<span class="count">${n}</span>`); }
    };
    IP.refreshBadge();
    if (bell) bell.onclick = () => { dd.hidden = !dd.hidden; bell.setAttribute('aria-expanded', !dd.hidden); };
    document.getElementById('signout').onclick = () => IP.logout();
  }
  const state = P.get('state') || b.dataset.default || 'h';
  q('[data-clear]').forEach(e => { if (has(e.dataset.clear, state)) e.value = ''; });
  apply(state);
  const sb = document.createElement('nav'); sb.className = 'statebar is-collapsed'; sb.setAttribute('aria-label', 'Demo tools');
  sb.innerHTML = '<button type="button" class="statebar__toggle"><b>DEMO</b> states and data</button><div class="statebar__body"><a href="screens.html">All screens</a>' +
    (b.dataset.states || '').split(';').filter(Boolean).map(s => { const [c, l] = s.split('='); return `<a href="#" data-s="${c}" class="${c === state ? 'is-active' : ''}">${l}</a>`; }).join('') +
    (shell ? `<select aria-label="Role">${Object.keys(NAV).map(r => `<option${r === role ? ' selected' : ''}>${r}</option>`).join('')}</select>` : '') + '<button type="button" id="resetdata">Reset data</button></div>';
  sb.querySelector('.statebar__toggle').onclick = () => sb.classList.toggle('is-collapsed');
  sb.querySelectorAll('a[data-s]').forEach(a => a.onclick = e => { e.preventDefault(); apply(a.dataset.s); });
  const sel = sb.querySelector('select'); if (sel) sel.onchange = () => { IP.demo(sel.value); location.href = ALLOW[PAGE] && !ALLOW[PAGE].includes(sel.value) ? IP.home(sel.value) : location.pathname; };
  sb.querySelector('#resetdata').onclick = () => { if (confirm('Reset all demo data to the starting data?')) IP.reset(); };
  b.append(sb);
})();
