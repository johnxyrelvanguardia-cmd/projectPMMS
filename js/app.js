/* Builds the role-based shell and switches page states (?state=e1&role=Project Engineer). */
(() => {
  const P = new URLSearchParams(location.search), b = document.body;
  const NAV = {
    'Engineering Aid': ['Dashboard', 'Projects', 'Update progress', 'Schedule and conditions', 'Documents', 'Notifications'],
    'Project Engineer': ['Dashboard', 'Projects', 'Review of updates', 'Schedule and conditions', 'Documents', 'Reports', 'Log History', 'Notifications'],
    'Management Viewer': ['Dashboard', 'Projects', 'Documents', 'Reports'],
    'System Administrator': ['Account management', 'Log History']};
  const HREF = {'Dashboard': 'dashboard.html', 'Projects': 'projects.html', 'Update progress': 'update-progress.html', 'Schedule and conditions': 'schedule.html', 'Documents': 'documents.html',
    'Review of updates': 'review.html', 'Reports': 'reports.html', 'Log History': 'log-history.html', 'Notifications': 'notifications.html', 'Account management': 'accounts.html'};
  const role = P.get('role') || b.dataset.role, state = P.get('state') || b.dataset.default || 'h';
  b.dataset.state = state;
  const q = (s, r = document) => [...r.querySelectorAll(s)], has = (v, s) => v.split(' ').includes(s);
  const link = (href, extra = '') => href + (extra ? '?' + extra : '');
  if (b.dataset.shell !== 'none') {
    const nav = NAV[role] || NAV['Engineering Aid'], hasN = nav.includes('Notifications'), n = state === 'r' ? 0 : 3;
    const keep = P.get('role') ? 'role=' + encodeURIComponent(role) : '';
    const app = document.createElement('div'); app.className = 'app';
    const top = document.createElement('header'); top.className = 'topbar';
    top.innerHTML = `<div class="brand"><strong>IPMIMS</strong><small>MSU-Naawan - Infrastructure Project Monitoring</small></div>
      <div class="topbar__right">${hasN ? `<button class="bell" aria-label="Notifications" aria-expanded="false"><svg viewBox="0 0 24 24"><path d="M12 3a5 5 0 0 0-5 5v3l-2 4h14l-2-4V8a5 5 0 0 0-5-5zM10 19a2 2 0 0 0 4 0"/></svg>${n ? `<b>${n}</b>` : ''}</button>` : ''}
      <span>[User name]</span><span class="role">${role}</span>
      <div class="dropdown card" hidden><header>Notifications <a href="notifications.html?state=r">Mark all as read</a></header>
        ${['Update returned|[Project title]: see the remark.', 'Update validated|[Project title] is now at 64%.', 'Update returned|[Project title]: see the remark.', 'Update validated|[Project title] is now at 41%.'].map((x, i) => { const [a, c] = x.split('|'); return `<div class="notice${i < 3 ? ' is-unread' : ''}"><h3>${a}</h3><time>MM/DD 00:00</time><p>${c}</p></div>`; }).join('')}
        <footer><a href="notifications.html">View all notifications</a></footer></div></div>`;
    const side = document.createElement('aside'); side.className = 'sidebar';
    side.innerHTML = '<nav aria-label="Main">' + nav.map(x => `<a href="${link(HREF[x], keep)}" class="${x === b.dataset.active ? 'is-active' : ''}">${x}${x === 'Notifications' && n ? `<span class="count">${n}</span>` : ''}</a>`).join('') + '<hr><a href="login.html">Sign out</a></nav>';
    const main = document.getElementById('main'); b.prepend(app); app.append(top, side, main);
    const bell = top.querySelector('.bell'), dd = top.querySelector('.dropdown');
    if (bell) { bell.onclick = () => { dd.hidden = !dd.hidden; bell.setAttribute('aria-expanded', !dd.hidden); }; if (state === 'bell') bell.click(); }
  }
  q('[data-show]').forEach(e => e.hidden = !has(e.dataset.show, state));
  q('[data-invalid]').forEach(e => e.classList.toggle('is-invalid', has(e.dataset.invalid, state)));
  q('[data-clear]').forEach(e => { if (has(e.dataset.clear, state)) e.value = ''; });
  q('[data-disable]').forEach(e => e.disabled = has(e.dataset.disable, state));
  const sb = document.createElement('nav'); sb.className = 'statebar'; sb.setAttribute('aria-label', 'Preview states');
  sb.innerHTML = '<b>PREVIEW</b>' + (b.dataset.states || '').split(';').filter(Boolean).map(s => { const [c, l] = s.split('='); const u = new URLSearchParams(P); u.set('state', c); return `<a href="?${u}" class="${c === state ? 'is-active' : ''}">${l}</a>`; }).join('') +
    (b.dataset.shell !== 'none' ? `<select aria-label="Role">${Object.keys(NAV).map(r => `<option${r === role ? ' selected' : ''}>${r}</option>`).join('')}</select>` : '');
  const sel = sb.querySelector('select'); if (sel) sel.onchange = () => { const u = new URLSearchParams(P); u.set('role', sel.value); location.search = u; };
  b.append(sb);
})();
