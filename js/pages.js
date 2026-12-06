/* Page logic on top of the mock data (js/mock.js). Each page has one function below. */
(() => {
  const IP = window.IP; if (!IP.setState) return;
  const db = IP.db, P = new URLSearchParams(location.search), role = IP.role;
  const PAGE = location.pathname.split('/').pop(), EA = 'Engineering Aid', PE = 'Project Engineer', MV = 'Management Viewer', SA = 'System Administrator';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const fld = l => $$('.field').find(f => { const x = f.querySelector('label'); return x && x.textContent.trim().startsWith(l); });
  const ctl = l => { const f = fld(l); return f && f.querySelector('input,select,textarea'); };
  const pad = n => String(n).padStart(2, '0');
  const stPill = s => `<span class="pill${{ Suspended: ' pill--gold', Completed: ' pill--navy' }[s] || ''}">${s}</span>`;
  const vPill = s => `<span class="pill ${{ 'For Review': 'pill--gold', Validated: 'pill--navy', Returned: 'pill--err' }[s]}">${s}</span>`;
  const bar = v => `<span class="bar" style="--v:${v}%"><span></span></span><b>${pad(v)}%</b>`;
  const table = (h, rows, empty) => `<div class="table-wrap"><table><thead><tr>${h.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.join('') || `<tr><td colspan="${h.length}" class="muted">${empty || 'Nothing to show.'}</td></tr>`}</tbody></table></div>`;
  const years = () => [...new Set(db.projects.map(p => p.year))].sort((a, b) => b - a);
  const isAll = v => !v || v.startsWith('All');
  const setOpts = (sel, first, items) => { sel.innerHTML = `<option value="">${first}</option>` + items.map(([v, l]) => `<option value="${v}">${esc(l)}</option>`).join(''); };
  const projItems = list => list.map(p => [p.id, `${p.title} (${p.year})`]);
  function prep() { // clear template placeholder values, turn date fields into real date pickers
    $$('.form-card input,.form-card textarea').forEach(i => { i.value = ''; });
    $$('input[placeholder="MM/DD/YYYY"]').forEach(i => { i.value = ''; i.type = 'date'; i.removeAttribute('placeholder'); });
    $$('.form-card select').forEach(s => { s.selectedIndex = 0; });
    $$('.form-card').forEach(f => { f.removeAttribute('onsubmit'); f.addEventListener('submit', e => e.preventDefault()); });
  }
  function clearErr() { $$('.field__error[data-show]').forEach(p => p.hidden = true); $$('.dyn').forEach(x => x.remove()); $$('.field').forEach(f => f.classList.remove('is-invalid')); }
  function banner(state, text) { const p = $(`.banner[data-show~="${state}"] p`); if (p && text) p.textContent = text; }
  function fail(state, msg, errs) { IP.setState(state); clearErr(); banner(state, msg); (errs || []).forEach(([c, m]) => { const f = c.closest ? c.closest('.field') : c; f.classList.add('is-invalid'); f.insertAdjacentHTML('beforeend', `<p class="field__error dyn">! ${m}</p>`); }); scrollTo(0, 0); }
  function good(state, msg) { IP.setState(state); clearErr(); banner(state, msg); scrollTo(0, 0); }
  const primary = fn => $$('.form-card .actions .btn--primary').forEach(b => b.addEventListener('click', e => { e.preventDefault(); fn(); }));
  function drop(label, accept) { // clickable drop area backed by a real file input
    const f = fld(label), d = f.querySelector('.drop'), i = document.createElement('input');
    i.type = 'file'; i.hidden = true; if (accept) i.accept = accept; f.append(i); d.dataset.text = d.textContent;
    d.onclick = () => i.click(); i.onchange = () => { d.textContent = i.files[0] ? i.files[0].name : d.dataset.text; d.classList.toggle('has-file', !!i.files[0]); };
    ['dragover', 'drop'].forEach(ev => d.addEventListener(ev, e => { e.preventDefault(); if (ev === 'drop' && e.dataTransfer.files[0]) { i.files = e.dataTransfer.files; i.onchange(); } }));
    return { f, i, reset: () => { i.value = ''; d.textContent = d.dataset.text; d.classList.remove('has-file'); } };
  }
  const okFile = (file, exts) => file && exts.includes(file.name.split('.').pop().toLowerCase()) && file.size <= 10 * 1024 * 1024;
  const projRows = (list, upd) => list.map(p => `<tr><td><b><a href="project-details.html?id=${p.id}">${esc(p.title)}</a></b></td><td>${esc(p.loc.split(',')[0])}</td><td>${stPill(p.status)}</td><td>${bar(IP.vpct(p.id))}</td><td>${IP.fmt(IP.lastV(p.id))}</td><td><a href="project-details.html?id=${p.id}">Open</a>${upd ? ` &nbsp; <a href="update-progress.html?id=${p.id}">Update</a>` : ''}</td></tr>`);

  const C = {
    'login.html'() {
      const form = $('form'), u = ctl('Username'), pw = ctl('Password'), btn = $('button[type=submit]');
      form.removeAttribute('onsubmit'); u.value = pw.value = ''; u.setAttribute('autocomplete', 'username');
      form.insertAdjacentHTML('afterend', '<p class="hint"><b>Demo accounts</b> (password <b>Passw0rd1</b>):<br>ea.santos (Engineering Aid), pe.ramirez (Project Engineer), mv.cruz (Management Viewer), sa.reyes (System Administrator), ea.diaz (deactivated).</p>');
      const lock = +localStorage.getItem('ipmims.lock') || 0; if (lock > Date.now()) IP.setState('e3'); else IP.setState('h');
      form.addEventListener('submit', e => {
        e.preventDefault(); clearErr();
        if (+localStorage.getItem('ipmims.lock') > Date.now()) return IP.setState('e3');
        const name = u.value.trim().toLowerCase(), pass = pw.value;
        if (!name || !pass) return fail('e2', '', [!name && [u, 'This field is required.'], !pass && [pw, 'This field is required.']].filter(Boolean));
        const acc = db.users.find(x => x.u === name || x.email === name), fails = JSON.parse(localStorage.getItem('ipmims.fails') || '{}');
        if (!acc || acc.pw !== pass) { fails[name] = (fails[name] || 0) + 1; localStorage.setItem('ipmims.fails', JSON.stringify(fails));
          if (fails[name] >= 5) { localStorage.setItem('ipmims.lock', Date.now() + 15 * 60e3); fails[name] = 0; localStorage.setItem('ipmims.fails', JSON.stringify(fails)); return IP.setState('e3'); }
          return fail('e1', `Invalid username or password. ${5 - fails[name]} attempt(s) left.`); }
        if (!acc.active) return IP.setState('e4');
        IP.login(acc); location.href = IP.home(acc.role);
      });
    },
    'dashboard.html'() {
      const ps = db.projects;
      $$('.stat__value').slice(0, 4).forEach((e, i) => e.textContent = pad(ps.filter(p => p.status === ['Not Started', 'Ongoing', 'Suspended', 'Completed'][i]).length));
      $('table tbody').innerHTML = years().map(y => { const l = ps.filter(p => p.year === y), lv = l.map(p => IP.lastV(p.id)).filter(Boolean).sort().pop();
        return `<tr><td><b>${y}</b></td><td>${l.length} project${l.length > 1 ? 's' : ''}</td><td>${IP.fmt(lv)}</td><td><a href="dashboard-year.html?year=${y}">Open year</a></td></tr>`; }).join('');
      const r = $('h2.section a'); if (r && ![PE, MV].includes(role)) r.hidden = true;
    },
    'dashboard-year.html'() {
      const y = +P.get('year') || years()[0], q = ctl('Search'), s = ctl('Status');
      $('h1').textContent = 'Projects of ' + y; $('.page-head p').innerHTML = `<a href="dashboard.html">Dashboard</a> &gt; ${y}. Select a project to see its details.`;
      const draw = () => { const l = db.projects.filter(p => p.year === y && (!q.value || p.title.toLowerCase().includes(q.value.toLowerCase())) && (isAll(s.value) || p.status === s.value));
        $('[data-show="h"] .table-wrap').innerHTML = table(['Project title', 'Location', 'Status', 'Validated accomplishment', 'Last validated', 'Actions'], projRows(l, role === EA), 'No project matches the filter.').replace(/^<div class="table-wrap">|<\/div>$/g, '');
        $('.table-foot span').textContent = `Showing ${l.length} of ${db.projects.filter(p => p.year === y).length} projects in ${y}.` + (role === EA ? '' : ' Only the Engineering Aid records updates.'); };
      $('.row .btn').onclick = draw; q.oninput = draw; s.onchange = draw; draw();
    },
    'projects.html'() {
      const q = ctl('Search'), y = ctl('Year'), s = ctl('Status'); setOpts(y, 'All years', years().map(v => [v, v]));
      const nb = $('.page-head .btn'); if (nb && ![EA, PE].includes(role)) nb.hidden = true;
      const draw = () => { const l = db.projects.filter(p => (!q.value || p.title.toLowerCase().includes(q.value.toLowerCase())) && (!y.value || p.year == y.value) && (isAll(s.value) || p.status === s.value));
        $('[data-show="h"] .table-wrap').outerHTML = table(['Project title', 'Location', 'Status', 'Validated accomplishment', 'Last validated', ''], projRows(l, false));
        $('.table-foot span').textContent = `Showing ${l.length} of ${db.projects.length} projects.`; IP.setState(!db.projects.length ? 'e1' : l.length ? 'h' : 'e2'); };
      $('.row .btn').onclick = draw; q.oninput = draw; y.onchange = draw; s.onchange = draw; draw();
    },
    'project-new.html'() {
      prep(); const yr = ctl('Project year'), now = +IP.today.slice(0, 4); setOpts(yr, 'YYYY', [now + 2, now + 1, now, now - 1, now - 2].map(v => [v, v]));
      ctl('Status').value = 'Not Started'; IP.setState('h');
      primary(() => {
        const t = ctl('Project title'), l = ctl('Location'), s = ctl('Start date'), e = ctl('End date'), c = ctl('Contractor'), miss = [];
        [[t, 'Enter the project title.'], [l, 'Enter a location.'], [yr, 'Select the project year.'], [s, 'Select a start date.'], [e, 'Select an end date.']].forEach(([x, m]) => { if (!x.value.trim()) miss.push([x, m]); });
        if (miss.length) return fail('e1', '', miss);
        if (e.value < s.value) return fail('e2', '', [[e, 'End date must not be earlier than the start date.']]);
        if (db.projects.some(p => p.title.toLowerCase() === t.value.trim().toLowerCase())) return fail('e3', '', [[t, 'A project with this title already exists. Open it or change the title.']]);
        const p = { id: Math.max(0, ...db.projects.map(x => x.id)) + 1, title: t.value.trim(), loc: l.value.trim(), year: +yr.value, start: s.value, end: e.value, rend: null, con: c.value.trim(), status: ctl('Status').value || 'Not Started' };
        db.projects.push(p); IP.save(); IP.addLog('Add', 'Project: ' + p.title, p.id); location.href = `project-details.html?id=${p.id}&flash=added`;
      });
    },
    'project-details.html'() {
      const p = IP.proj(P.get('id')) || db.projects[0]; if (!p) return;
      const ups = db.updates.filter(u => u.pid === p.id).sort((a, b) => a.date < b.date ? 1 : -1), pend = ups.find(u => u.status === 'For Review');
      $('h1').textContent = p.title; $('.page-head p').textContent = `${p.loc} | Year ${p.year} | Contractor: ${p.con || '-'}`;
      const ub = $('.page-head .btn'); ub.href = 'update-progress.html?id=' + p.id; if (role !== EA) ub.hidden = true;
      const card = (l, v) => `<div class="card stat"><div class="stat__label">${l}</div><div class="stat__value">${v}</div></div>`;
      $('.cols-4').innerHTML = card('Status', p.status) + card('Validated accomplishment', IP.vpct(p.id) + '%') + card('Planned start', IP.fmt(p.start)) + card(p.rend ? 'Revised end date' : 'Planned end', IP.fmt(p.rend || p.end));
      const flash = P.get('flash'); IP.setState(flash === 'added' ? 'added' : flash === 'review' ? 'review' : 'x');
      banner('added', `${p.title} was added with status Not Started. Update its accomplishment once work begins.`);
      banner('review', `The official percentage stays at ${IP.vpct(p.id)}% until the Project Engineer validates the ${pend ? pend.pct : ''}% update.`);
      const nav = $('.tabs'); while (nav.nextSibling) nav.nextSibling.remove(); nav.insertAdjacentHTML('afterend', '<div id="tabbody"></div>');
      const T = {
        'Overview': () => ups.length ? `<div class="card" style="padding:16px 20px;margin-bottom:16px"><strong>Validated accomplishment</strong><span class="bar bar-lg" style="--v:${IP.vpct(p.id)}%"><span></span></span></div>${pend && role !== MV ? `<div class="banner banner--info"><div><strong>Waiting for review</strong><p>An update of ${pend.pct}% (${IP.fmt(pend.date)}) is waiting for the Project Engineer.</p></div></div>` : ''}` + table(['Detail', ''], [['Location', p.loc], ['Project year', p.year], ['Contractor', p.con || '-'], ['Planned start', IP.fmt(p.start)], ['Planned end', IP.fmt(p.end)], ['Revised end date', IP.fmt(p.rend)], ['Last validated', IP.fmt(IP.lastV(p.id))]].map(r => `<tr><td><b>${r[0]}</b></td><td>${esc(r[1])}</td></tr>`)) : `<div class="empty"><div class="empty__icon">0</div><h2>No updates yet</h2><p>Validated accomplishment, schedule, conditions, photographs and documents appear here.</p>${role === EA ? `<a class="btn btn--primary" href="update-progress.html?id=${p.id}">Update accomplishment</a>` : ''}</div>`,
        'Progress history': () => table(['Date', 'Percentage', 'Status', 'Remarks', 'User'], ups.map(u => `<tr class="${u.status === 'For Review' ? 'is-new' : ''}"><td>${IP.fmt(u.date)}</td><td><b>${u.pct}%</b></td><td>${vPill(u.status)}</td><td>${esc(u.remarks)}${u.ret ? `<br><span class="muted">Return remark: ${esc(u.ret)}</span>` : ''}</td><td>${esc(IP.name(u.by))}</td></tr>`), 'No updates yet.'),
        'Schedule and conditions': () => table(['Condition', 'Date', 'Days affected', 'Remarks'], db.conditions.filter(c => c.pid === p.id).map(c => `<tr><td><b>${c.type}</b></td><td>${IP.fmt(c.date)}</td><td>${c.days}</td><td>${esc(c.remarks)}</td></tr>`), 'No condition recorded.'),
        'Documents': () => table(['File', 'Type', 'Uploaded', 'By', ''], db.docs.filter(d => d.pid === p.id).map(d => `<tr><td><b>${esc(d.name)}</b></td><td>${d.type}</td><td>${IP.fmt(d.date)}</td><td>${esc(IP.name(d.by))}</td><td><a href="#" onclick="alert('Mock file: ${esc(d.name)}');return false">View</a></td></tr>`), 'No document uploaded.') };
      const show = k => { $$('.tabs a').forEach(a => a.classList.toggle('is-active', a.textContent === k)); $('#tabbody').innerHTML = T[k](); };
      $$('.tabs a').forEach(a => a.onclick = e => { e.preventDefault(); show(a.textContent); }); show(flash === 'review' ? 'Progress history' : 'Overview');
    },
    'update-progress.html'() {
      prep(); const pr = ctl('Project'), d = ctl('Update date'), pc = ctl('Accomplishment'), rm = ctl('Remarks'), ph = drop('Progress photographs', '.jpg,.jpeg,.png');
      setOpts(pr, 'Select project', db.projects.map(p => [p.id, `${p.title} (${p.year}) - ${p.status}`])); pr.value = P.get('id') || ''; d.value = IP.today; IP.setState('init');
      primary(() => {
        const p = IP.proj(pr.value), v = pc.value.trim(), n = Number(v);
        if (!p) return fail('e3', 'Select the project you are updating.', [[pr, 'Select a project.']]);
        if (p.status !== 'Ongoing') return fail('e3', `${p.title} is ${p.status}. Choose a project with status Ongoing.`, [[pr, 'Updates can only be submitted for projects with status Ongoing.']]);
        if (!d.value) return fail('e1', 'Select the update date.', [[d, 'Select a date.']]);
        if (v === '' || !Number.isInteger(n) || n < 0 || n > 100) return fail('e1', 'Fix the highlighted field, then save the update again.', [[pc, 'Enter a number from 0 to 100.']]);
        const file = ph.i.files[0]; if (file && !okFile(file, ['jpg', 'jpeg', 'png'])) return fail('e2', 'Your other entries are kept. Replace the photograph and save again.', [[ph.f, 'Use a JPG or PNG file under 10 MB.']]);
        db.updates.push({ id: Date.now(), pid: p.id, date: d.value, pct: n, status: 'For Review', remarks: rm.value.trim() || '-', ret: '', by: IP.me.u, vOn: '' }); IP.save();
        IP.addLog('Add', `Update: ${p.title}, ${n}% (For Review)`, p.id); IP.notify('PE', 'For review', 'Update for review', `${p.title}: ${n}% submitted by ${IP.me.name}.`, p.id);
        good('h', `Update saved to ${p.title} on ${IP.fmt(d.value)}. The official percentage changes after the Project Engineer validates it.`);
        pc.value = rm.value = ''; ph.reset(); $('.banner[data-show~="h"] p').insertAdjacentHTML('beforeend', ` <a href="project-details.html?id=${p.id}&flash=review">View project</a>`);
      });
    },
    'review.html'() {
      const draw = () => { const l = db.updates.filter(u => u.status === 'For Review').sort((a, b) => a.date < b.date ? 1 : -1);
        $('.table-wrap tbody').innerHTML = l.map(u => { const p = IP.proj(u.pid); return `<tr><td><b><a href="project-details.html?id=${p.id}">${esc(p.title)}</a></b></td><td>${IP.fmt(u.date)}</td><td><b>${u.pct}%</b></td><td>${vPill(u.status)}</td><td>${esc(u.remarks)}</td><td>${esc(IP.name(u.by))}</td><td style="white-space:nowrap"><button class="btn btn--primary btn--sm" data-a="v" data-id="${u.id}">Validate</button> <button class="btn btn--ghost btn--sm" data-a="e" data-id="${u.id}">Edit</button> <a class="btn btn--ghost btn--sm" href="return.html?id=${u.id}">Return</a></td></tr>`; }).join('') || '<tr><td colspan="7" class="muted">No update is waiting for review.</td></tr>'; };
      draw(); if (P.get('state') === 'r') banner('r', 'The Engineering Aid sees your remark on the Notifications page.');
      $('.table-wrap').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const u = db.updates.find(x => x.id == b.dataset.id), p = IP.proj(u.pid);
        if (b.dataset.a === 'v') { u.status = 'Validated'; u.vOn = IP.today; IP.save(); IP.addLog('Validate', `Update: ${p.title}, ${u.pct}%`, p.id); IP.notify('EA', 'Validated', 'Update validated', `${p.title} is now at ${u.pct}%.`, p.id); draw(); good('v', `${p.title} is now at ${u.pct}%. The dashboard and reports use this value.`); }
        else { const v = prompt(`New percentage for ${p.title} (0-100):`, u.pct); if (v === null) return; const n = Number(v); if (v.trim() === '' || !Number.isInteger(n) || n < 0 || n > 100) return alert('Enter a number from 0 to 100.'); u.pct = n; IP.save(); IP.addLog('Edit', `Update: ${p.title}, ${n}%`, p.id); draw(); } });
    },
    'return.html'() {
      prep(); const u = db.updates.find(x => x.id == P.get('id')) || db.updates.find(x => x.status === 'For Review'), p = u && IP.proj(u.pid), up = ctl('Update'), rk = ctl('Review remark'); up.readOnly = true; IP.setState('h');
      if (!u) { $('.form-card').innerHTML = '<div class="empty">No update is waiting for review.</div>'; return; }
      up.value = `${p.title} - ${u.pct}% on ${IP.fmt(u.date)}`;
      primary(() => { if (!rk.value.trim()) return fail('e1', '', [[rk, 'Enter a remark so the Engineering Aid knows what to correct.']]);
        u.status = 'Returned'; u.ret = rk.value.trim(); IP.save(); IP.addLog('Return', `Update: ${p.title}, ${u.pct}%`, p.id); IP.notify('EA', 'Returned', 'Update returned', `${p.title}: ${u.ret}`, p.id); location.href = 'review.html?state=r'; });
    },
    'schedule.html'() {
      prep(); const pr = ctl('Project'), ty = ctl('Condition type'), d = ctl('Condition date'), dy = ctl('Days affected'), rm = ctl('Remarks'); IP.setState('init');
      setOpts(pr, 'Select project', projItems(db.projects)); pr.value = P.get('id') || ''; dy.type = 'number'; dy.min = 1; dy.placeholder = 'e.g. 21';
      const form = $('.form-card'), list = document.createElement('div'); form.after(list);
      const draw = () => { list.innerHTML = '<h2 class="section">Recorded conditions</h2>' + table(['Project', 'Condition', 'Date', 'Days', 'Remarks'], db.conditions.slice().sort((a, b) => a.date < b.date ? 1 : -1).map(c => `<tr><td><b>${esc(IP.proj(c.pid).title)}</b></td><td>${c.type}</td><td>${IP.fmt(c.date)}</td><td>${c.days}</td><td>${esc(c.remarks)}</td></tr>`), 'No condition recorded.'); };
      draw(); if (role !== PE) { form.hidden = true; $$('.banner').forEach(b => b.hidden = true); $('.page-head p').textContent = 'Conditions recorded by the Project Engineer. Only the Project Engineer can record conditions.'; return; }
      primary(() => { const p = IP.proj(pr.value), n = Number(dy.value), need = ty.value !== 'Variation Order', errs = [];
        if (!p) errs.push([pr, 'Select a project.']); if (!ty.value) errs.push([ty, 'Select a condition type.']); if (!d.value) errs.push([d, 'Select the condition date.']);
        if (ty.value && need && (!Number.isInteger(n) || n < 1)) errs.push([dy, 'Enter a whole number greater than 0.']);
        if (errs.length) return fail('e1', '', errs);
        const days = Number.isInteger(n) && n > 0 ? n : 0; db.conditions.push({ id: Date.now(), pid: p.id, type: ty.value, date: d.value, days, remarks: rm.value.trim() || '-' });
        if (need) { p.rend = IP.addDays(p.rend || p.end, days); } if (ty.value === 'Work Suspension Order') p.status = 'Suspended';
        IP.save(); IP.addLog('Add', `Condition: ${ty.value}, ${p.title}`, p.id); good('h', `${ty.value} recorded for ${p.title}. The revised end date is now ${IP.fmt(p.rend || p.end)}.`); dy.value = rm.value = ''; d.value = ''; draw(); });
    },
    'documents.html'() {
      prep(); const pr = ctl('Project'), ty = ctl('Document type'), fl = drop('File', '.pdf,.jpg,.jpeg,.png,.docx,.xlsx'); IP.setState('init');
      setOpts(pr, 'Select project', projItems(db.projects)); pr.value = P.get('id') || '';
      const form = $('.form-card'), box = document.createElement('div'); form.after(box);
      const draw = () => { const f = $('#pf') ? $('#pf').value : ''; box.innerHTML = `<h2 class="section">Documents ${'<select id="pf" style="font:13px var(--font);height:32px"><option value="">All projects</option>' + db.projects.map(p => `<option value="${p.id}">${esc(p.title)}</option>`).join('') + '</select>'}</h2>` +
        table(['File', 'Type', 'Project', 'Uploaded', 'By', ''], db.docs.filter(d => !f || d.pid == f).sort((a, b) => a.date < b.date ? 1 : -1).map(d => `<tr><td><b>${esc(d.name)}</b></td><td>${d.type}</td><td>${esc(IP.proj(d.pid).title)}</td><td>${IP.fmt(d.date)}</td><td>${esc(IP.name(d.by))}</td><td><a href="#" onclick="alert('Mock file: ${esc(d.name)}');return false">View</a></td></tr>`), 'No document uploaded.'); $('#pf').value = f; $('#pf').onchange = draw; };
      draw(); if (![EA, PE].includes(role)) { form.hidden = true; $$('.banner').forEach(b => b.hidden = true); $('.page-head p').textContent = 'View documents linked to each project. Only the Engineering Aid and Project Engineer can upload.'; return; }
      primary(() => { const file = fl.i.files[0], errs = [];
        if (!pr.value) errs.push([pr, 'Select a project.']); if (!ty.value) errs.push([ty, 'Select a document type.']); if (!file) errs.push([fl.f, 'Choose a file.']);
        if (errs.length) return fail('e1', '', errs); if (!okFile(file, ['pdf', 'jpg', 'jpeg', 'png', 'docx', 'xlsx'])) return fail('e2', '', [[fl.f, 'Use PDF, JPG, PNG, DOCX or XLSX up to 10 MB.']]);
        const p = IP.proj(pr.value); db.docs.push({ id: Date.now(), pid: p.id, type: ty.value, name: file.name, size: Math.ceil(file.size / 1024) + ' KB', date: IP.today, by: IP.me.u }); IP.save(); IP.addLog('Add', 'Document: ' + file.name, p.id);
        good('h', `${file.name} is linked to ${p.title}. It now appears in the document list.`); ty.selectedIndex = 0; fl.reset(); draw(); });
    },
    'reports.html'() {
      prep(); const ty = ctl('Report type'), yr = ctl('Year'), pr = ctl('Project'), wrap = $('.split > div'); IP.setState('init'); wrap.innerHTML = '';
      setOpts(yr, 'Select year', years().map(v => [v, v])); const fill = () => setOpts(pr, 'Select project', projItems(db.projects.filter(p => !yr.value || p.year == yr.value))); fill(); yr.onchange = fill;
      primary(() => { const errs = []; if (!ty.value) errs.push([ty, 'Select a report type.']); const yearly = ty.value === 'Yearly summary';
        if (yearly && !yr.value) errs.push([yr, 'Select a year.']); if (ty.value && !yearly && !pr.value) errs.push([pr, 'Select a project.']);
        if (errs.length) return fail('e1', 'Complete the highlighted fields, then generate the report again.', errs);
        let title, sub, head, rows;
        if (yearly) { const l = db.projects.filter(p => p.year == yr.value && IP.lastV(p.id)); title = 'Yearly summary of projects'; sub = 'Year: ' + yr.value; head = ['Project', 'Status', 'Latest validated', 'Validated on']; rows = l.map(p => `<tr><td>${esc(p.title)}</td><td>${p.status}</td><td>${IP.vpct(p.id)}%</td><td>${IP.fmt(IP.lastV(p.id))}</td></tr>`); }
        else { const p = IP.proj(pr.value), l = IP.vups(p.id).slice().reverse(); title = 'Project accomplishment report'; sub = `${p.title} | ${p.loc}`; head = ['Date', 'Validated %', 'Remarks', 'Validated on']; rows = l.map(u => `<tr><td>${IP.fmt(u.date)}</td><td>${u.pct}%</td><td>${esc(u.remarks)}</td><td>${IP.fmt(u.vOn)}</td></tr>`); }
        if (!rows.length) return fail('e2', 'There is no validated update for this selection, so no report was generated. Validate an update first.');
        good('h', 'The report was built from validated updates only. Save it as a PDF from the preview.');
        wrap.innerHTML = `<div class="preview-head"><span>REPORT PREVIEW</span><button class="btn btn--ghost btn--sm" id="pdf">Save as PDF</button></div><div class="report"><header><div class="seal-sm">SEAL</div><div><small>MINDANAO STATE UNIVERSITY AT NAAWAN</small><h2 style="font-size:18px;color:var(--navy)">${title}</h2><small>${esc(sub)}</small></div></header>${table(head, rows)}<footer><span>Prepared by: ${esc(IP.me.name)}, ${role}</span><span>Generated on ${IP.fmt(IP.today)}</span></footer></div>`;
        $('#pdf').onclick = () => print(); });
      if (role === MV) $('.form-card header').textContent = 'Report settings (view-only role)';
    },
    'log-history.html'() {
      const df = fld('Date range'); df.outerHTML = '<div class="field"><label>From</label><input type="date" id="df"></div><div class="field"><label>To</label><input type="date" id="dt"></div>';
      const us = ctl('User'); setOpts(us, 'All users', db.users.map(u => [u.u, u.name])); let page = 1; const per = 6, pg = $('.pager'), [prev, next] = $$('.btn', pg);
      const list = () => db.log.filter(l => (!$('#df').value || l.t.slice(0, 10) >= $('#df').value) && (!$('#dt').value || l.t.slice(0, 10) <= $('#dt').value) && (!us.value || l.user === us.value));
      const draw = () => { const l = list(), n = Math.max(1, Math.ceil(l.length / per)); page = Math.min(page, n);
        $('[data-show="h d"] tbody').innerHTML = l.slice((page - 1) * per, page * per).map(x => `<tr><td>${IP.fmtT(x.t)}</td><td><b>${esc(IP.name(x.user))}</b></td><td><span class="pill${{ Validate: ' pill--navy', Add: ' pill--gold', Return: ' pill--gold' }[x.action] || ''}">${x.action}</span></td><td>${esc(x.rec)}</td><td><a href="#" data-id="${x.id}">View</a></td></tr>`).join('');
        $('.table-foot span').textContent = `Showing ${l.length ? (page - 1) * per + 1 : 0}-${Math.min(page * per, l.length)} of ${l.length} entries, newest first. The log is read-only.`; $('.is-current').textContent = page; prev.disabled = page <= 1; next.disabled = page >= n; IP.setState(l.length ? 'h' : 'e1'); };
      prev.onclick = () => { page--; draw(); }; next.onclick = () => { page++; draw(); }; $('.row .btn').onclick = () => { page = 1; draw(); }; us.onchange = $('#df').onchange = $('#dt').onchange = () => { page = 1; draw(); }; draw();
      $('[data-show="h d"]').addEventListener('click', e => { const a = e.target.closest('a[data-id]'); if (!a) return; e.preventDefault(); const x = db.log.find(l => l.id == a.dataset.id), u = IP.user(x.user);
        $('.drawer dl').innerHTML = `<dt>User</dt><dd>${esc(IP.name(x.user))}${u ? ', ' + u.role : ''}</dd><dt>Date and time</dt><dd>${IP.fmtT(x.t)}</dd><dt>Record</dt><dd>${esc(x.rec)}</dd><dt>Action</dt><dd>${x.action}</dd><p style="color:var(--muted);font-size:12px">Entries are written together with each change. They cannot be edited or deleted.</p><br>${x.pid && role === PE ? `<a class="btn btn--primary" href="project-details.html?id=${x.pid}">Open project record</a>` : ''}`; IP.setState('d'); });
      $('.drawer > header a').onclick = e => { e.preventDefault(); IP.setState('h'); };
    },
    'accounts.html'() {
      prep(); let edit = null; IP.setState('init'); const nm = ctl('Full name'), un = ctl('Username'), em = ctl('Email'), rl = ctl('Role'), pw = ctl('Temporary password'); setOpts(rl, 'Select role', [EA, PE, MV, SA].map(r => [r, r]));
      const draw = () => { $('.table-wrap tbody').innerHTML = db.users.map(u => `<tr><td><b>${esc(u.name)}</b></td><td>${u.u}</td><td>${u.email}</td><td>${u.role}</td><td><span class="pill ${u.active ? 'pill--navy' : 'pill--err'}">${u.active ? 'Active' : 'Inactive'}</span></td><td style="white-space:nowrap"><button class="link" data-a="e" data-u="${u.u}">Edit</button> &nbsp; <a href="account-log.html?user=${u.u}">View log</a> &nbsp; <button class="btn btn--ghost btn--sm" data-a="t" data-u="${u.u}">${u.active ? 'Deactivate' : 'Activate'}</button></td></tr>`).join(''); };
      draw(); $('.table-wrap').addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const u = IP.user(b.dataset.u);
        if (b.dataset.a === 't') { if (u.u === IP.me.u) return alert('You cannot deactivate your own account.'); u.active = !u.active; IP.save(); IP.addLog('Edit', `Account: ${u.u} (${u.active ? 'activated' : 'deactivated'})`); draw(); }
        else { edit = u.u; nm.value = u.name; un.value = u.u; em.value = u.email; rl.value = u.role; pw.value = ''; pw.placeholder = 'Leave empty to keep the password'; $('.form-card').scrollIntoView({ behavior: 'smooth' }); } });
      primary(() => { const errs = [], e = em.value.trim(), u = un.value.trim().toLowerCase();
        if (!nm.value.trim()) errs.push([nm, 'Enter the full name.']); if (!u) errs.push([un, 'Enter a username.']); else if (db.users.some(x => x.u === u && x.u !== edit)) return fail('e1', '', [[un, 'This username is already used. Choose another.']]);
        if (!/^\S+@\S+\.\S+$/.test(e)) errs.push([em, 'Enter an email like name@example.com.']); if (!rl.value) errs.push([rl, 'Select a role.']);
        if (errs.length) return fail('e1', 'Complete the highlighted fields, then save the user again.', errs);
        if ((!edit || pw.value) && !(pw.value.length >= 8 && /[A-Za-z]/.test(pw.value) && /\d/.test(pw.value))) return fail('e2', '', [[pw, 'Use at least 8 characters with letters and numbers.']]);
        if (edit) { const x = IP.user(edit); Object.assign(x, { name: nm.value.trim(), u, email: e, role: rl.value }); if (pw.value) x.pw = pw.value; IP.addLog('Edit', 'Account: ' + u); }
        else { db.users.push({ u, name: nm.value.trim(), role: rl.value, email: e, active: true, pw: pw.value }); IP.addLog('Add', 'Account: ' + u); }
        IP.save(); good('h', `${nm.value.trim()} was ${edit ? 'updated' : 'added'} as ${rl.value}. Give the account details to the user in person.`); edit = null; [nm, un, em, pw].forEach(x => x.value = ''); rl.selectedIndex = 0; draw(); });
    },
    'account-log.html'() {
      const u = IP.user(P.get('user')) || db.users[0], l = db.log.filter(x => x.user === u.u); $('h1').textContent = u.name; $('.page-head p').textContent = `${u.u} | ${u.email} | ${u.role} | ${u.active ? 'Active' : 'Inactive'}`;
      const card = (a, b) => `<div class="card stat"><div class="stat__label">${a}</div><div class="stat__value">${b}</div></div>`;
      $('.cols-4').innerHTML = card('Role', u.role) + card('Log entries', pad(l.length)) + card('Status', u.active ? 'Active' : 'Inactive') + card('Last activity', l.length ? IP.fmt(l[0].t.slice(0, 10)) : '-');
      $('[data-show="h"] tbody').innerHTML = l.slice(0, 20).map(x => `<tr><td>${IP.fmtT(x.t)}</td><td><span class="pill">${x.action}</span></td><td>${esc(x.rec)}</td><td></td></tr>`).join(''); $('.table-foot span').textContent = `Showing ${Math.min(l.length, 20)} of ${l.length} entries. The log is read-only.`; $('.pager').hidden = true; IP.setState(l.length ? 'h' : 'e1');
    },
    'notifications.html'() {
      let tab = 'All'; const list = $('.card[data-show]'), nav = $('.tabs');
      const draw = () => { const all = IP.notes(role), n = all.filter(x => x.unread).length, l = all.filter(x => tab === 'All' || (tab === 'Unread' ? x.unread : x.kind === tab));
        nav.innerHTML = [['All', 'All'], ['Unread', `Unread (${n})`], ['Returned', 'Returned'], ['Validated', 'Validated'], ...(role === PE ? [['For review', 'For review']] : [])].map(([k, t]) => `<a href="#" data-t="${k}" class="${k === tab ? 'is-active' : ''}">${t}</a>`).join('');
        list.innerHTML = l.map(x => `<div class="notice${x.unread ? ' is-unread' : ''}"><h3>${x.title}</h3><time>${IP.fmtT(x.t)}</time><p>${esc(x.msg)} <a href="${x.kind === 'For review' ? 'review.html' : x.kind === 'Returned' ? 'update-progress.html?id=' + x.pid : 'project-details.html?id=' + x.pid}">Open</a></p></div>`).join('');
        IP.setState(!all.length || !l.length ? 'e1' : P.get('state') === 'e2' ? 'e2' : (b => b)('h')); IP.refreshBadge(); };
      nav.onclick = e => { const a = e.target.closest('a'); if (a) { e.preventDefault(); tab = a.dataset.t; draw(); } };
      IP.onRead = draw; $('.page-head .btn').onclick = e => { e.preventDefault(); IP.notes(role).forEach(x => x.unread = false); IP.save(); draw(); IP.setState('r'); }; draw(); if (P.get('state') && ['e2', 'x'].includes(P.get('state'))) IP.setState(P.get('state'));
    },
    'access-denied.html'() {
      $('h1').textContent = 'Access denied'; $('.page-head p').textContent = 'Your role cannot open that page.';
      const e = $('.empty'); e.querySelector('p').textContent = `Your role (${role}) does not have permission for this page. Access follows the permission matrix in the SRS.`; const a = e.querySelector('a'); a.href = IP.home(role); a.textContent = role === SA ? 'Back to account management' : 'Back to dashboard';
    } };
  if (C[PAGE]) C[PAGE]();
  if (PAGE === 'dashboard.html' && P.get('state') === 'expired') IP.setState('expired');
})();
