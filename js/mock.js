/* Mock data layer. Everything is saved in the browser (localStorage), so changes survive page reloads.
   Use "Reset data" in the preview bar to go back to the starting data. */
(() => {
  const KEY = 'ipmims.mock.v2', SESS = 'ipmims.session', TODAY = '2026-12-06';
  const addDays = (s, n) => { const d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const seed = () => {
    const C = 'Main Campus, Poblacion, Naawan, Misamis Oriental', M = 'Marine Science Complex, Naawan, Misamis Oriental', S = 'Coastal Area, Naawan, Misamis Oriental';
    const users = [
      ['ea.santos', 'Maria Santos', 'Engineering Aid', 1], ['ea.lim', 'Pedro Lim', 'Engineering Aid', 1], ['pe.ramirez', 'Eng. Jose Ramirez', 'Project Engineer', 1],
      ['mv.cruz', 'Dir. Ana Cruz', 'Management Viewer', 1], ['sa.reyes', 'Carlo Reyes', 'System Administrator', 1], ['ea.diaz', 'Ramon Diaz', 'Engineering Aid', 0]]
      .map(([u, name, role, a]) => ({ u, name, role, email: u + '@msunaawan.edu.ph', active: !!a, pw: 'Passw0rd1' }));
    const projects = [
      [1, 'Concreting of Campus Road Phase 1', C, 2024, '2024-03-04', '2024-09-30', null, 'Mindoro Builders Corp.', 'Completed'],
      [2, 'Construction of Perimeter Fence', C, 2024, '2024-06-10', '2024-12-20', null, 'Gold Coast Construction', 'Completed'],
      [3, 'Repair of Administration Building Roof', C, 2024, '2024-07-01', '2024-10-15', null, 'Naawan Roofing Services', 'Completed'],
      [4, 'Rehabilitation of Marine Science Laboratory', M, 2025, '2025-02-17', '2025-11-28', null, 'Bluewater Builders Inc.', 'Completed'],
      [5, 'Installation of Solar Street Lights', C, 2025, '2025-05-05', '2026-12-31', null, 'SunPath Energy Works', 'Ongoing'],
      [6, 'Water Supply System Improvement', C, 2025, '2025-08-04', '2026-02-27', '2026-05-28', 'Hydroline Contractors', 'Suspended'],
      [7, 'Construction of 2-Storey Classroom Building', C, 2026, '2026-02-02', '2026-12-31', '2027-01-21', 'Mindoro Builders Corp.', 'Ongoing'],
      [8, 'Renovation of Library Building', C, 2026, '2026-04-20', '2027-01-15', null, 'Gold Coast Construction', 'Ongoing'],
      [9, 'Construction of Covered Court Extension', C, 2026, '2026-08-03', '2027-03-31', null, 'Naawan Roofing Services', 'Ongoing'],
      [10, 'Construction of Seawall Extension', S, 2026, '2026-11-02', '2027-06-30', null, 'Bluewater Builders Inc.', 'Not Started']]
      .map(([id, title, loc, year, start, end, rend, con, status]) => ({ id, title, loc, year, start, end, rend, con, status }));
    const U = [[1, '2024-04-15', 45, 'V', 'Base course completed'], [1, '2024-06-17', 80, 'V', 'Concrete pouring ongoing'], [1, '2024-09-23', 100, 'V', 'Road opened to traffic'],
      [2, '2024-08-12', 40, 'V', 'Footings and posts done'], [2, '2024-10-21', 75, 'V', 'Fence panels installed'], [2, '2024-12-16', 100, 'V', 'Painting finished'],
      [3, '2024-08-05', 50, 'V', 'Old roofing removed'], [3, '2024-09-16', 100, 'V', 'New roofing installed'],
      [4, '2025-04-14', 30, 'V', 'Demolition and wall repair'], [4, '2025-07-21', 65, 'V', 'Laboratory fit-out ongoing'], [4, '2025-11-24', 100, 'V', 'Turnover inspection passed'],
      [5, '2025-07-14', 35, 'V', 'Poles delivered'], [5, '2025-10-13', 70, 'V', 'Poles installed along the main road'], [5, '2026-02-16', 92, 'V', 'Wiring and testing'],
      [6, '2025-10-20', 40, 'V', 'Pipe laying started'], [6, '2025-12-15', 62, 'V', 'Work suspended after typhoon damage'],
      [7, '2026-08-31', 18, 'V', 'Foundation completed'], [7, '2026-10-05', 35, 'V', 'Ground floor columns done'], [7, '2026-11-09', 52, 'V', 'Second floor slab poured'], [7, '2026-11-30', 64, 'V', 'Roof framing started'], [7, '2026-12-03', 72, 'R', 'Roofing sheets installed'],
      [8, '2026-06-22', 20, 'V', 'Demolition of old ceiling'], [8, '2026-09-14', 41, 'V', 'New ceiling and lighting'], [8, '2026-12-04', 48, 'R', 'Bookshelves installed'],
      [9, '2026-09-28', 18, 'V', 'Excavation done'], [9, '2026-12-01', 25, 'X', 'Footing rebar placed', 'Photo does not match the site. Attach the latest photo.']]
      .map((r, i) => ({ id: i + 1, pid: r[0], date: r[1], pct: r[2], status: { V: 'Validated', R: 'For Review', X: 'Returned' }[r[3]], remarks: r[4], ret: r[5] || '', by: i % 4 === 3 ? 'ea.lim' : 'ea.santos', vOn: r[3] === 'V' ? addDays(r[1], 1) : '' }));
    const conditions = [{ id: 1, pid: 6, type: 'Work Suspension Order', date: '2025-12-20', days: 90, remarks: 'Typhoon damage assessment' }, { id: 2, pid: 7, type: 'Time Extension', date: '2026-10-12', days: 21, remarks: 'Delayed delivery of steel bars' }];
    const docs = [{ id: 1, pid: 7, type: 'Plans', name: 'classroom-building-plans.pdf', size: '2.4 MB', date: '2026-02-02', by: 'pe.ramirez' }, { id: 2, pid: 7, type: 'Time extensions', name: 'time-extension-21-days.pdf', size: '310 KB', date: '2026-10-12', by: 'pe.ramirez' },
      { id: 3, pid: 8, type: 'Inspection records', name: 'library-inspection-sept.pdf', size: '1.1 MB', date: '2026-09-15', by: 'ea.santos' }, { id: 4, pid: 4, type: 'Completion records', name: 'marine-lab-completion.pdf', size: '980 KB', date: '2025-11-28', by: 'pe.ramirez' }];
    const t = (id) => projects.find(p => p.id === id).title, log = []; let n = 1;
    const L = (tt, user, action, rec, pid) => log.push({ id: n++, t: tt, user, action, rec, pid });
    projects.forEach(p => L(addDays(p.start, -7) + 'T08:30', 'ea.santos', 'Add', 'Project: ' + p.title, p.id));
    U.forEach(u => { L(u.date + 'T09:15', u.by, 'Add', `Update: ${t(u.pid)}, ${u.pct}%${u.status === 'For Review' ? ' (For Review)' : ''}`, u.pid);
      if (u.status === 'Validated') L(u.vOn + 'T14:00', 'pe.ramirez', 'Validate', `Update: ${t(u.pid)}, ${u.pct}%`, u.pid);
      if (u.status === 'Returned') L(addDays(u.date, 1) + 'T10:05', 'pe.ramirez', 'Return', `Update: ${t(u.pid)}, ${u.pct}%`, u.pid); });
    conditions.forEach(c => L(c.date + 'T11:00', 'pe.ramirez', 'Add', `Condition: ${c.type}, ${t(c.pid)}`, c.pid));
    docs.forEach(d => L(d.date + 'T13:20', d.by, 'Add', 'Document: ' + d.name, d.pid));
    log.sort((a, b) => (a.t < b.t ? 1 : -1));
    const notes = [
      { to: 'EA', kind: 'Returned', title: 'Update returned', msg: `${t(9)}: Photo does not match the site. Attach the latest photo.`, t: '2026-12-02T10:05', unread: true, pid: 9 },
      { to: 'EA', kind: 'Validated', title: 'Update validated', msg: `${t(7)} is now at 64%.`, t: '2026-12-01T14:00', unread: true, pid: 7 },
      { to: 'EA', kind: 'Validated', title: 'Update validated', msg: `${t(8)} is now at 41%.`, t: '2026-09-15T14:00', unread: false, pid: 8 },
      { to: 'PE', kind: 'For review', title: 'Update for review', msg: `${t(7)}: 72% submitted by Maria Santos.`, t: '2026-12-03T09:15', unread: true, pid: 7 },
      { to: 'PE', kind: 'For review', title: 'Update for review', msg: `${t(8)}: 48% submitted by Maria Santos.`, t: '2026-12-04T09:15', unread: true, pid: 8 }];
    return { users, projects, updates: U, conditions, docs, log, notes };
  };
  const IP = window.IP = {}; let db = JSON.parse(localStorage.getItem(KEY) || 'null') || seed();
  IP.db = db; IP.today = TODAY; IP.addDays = addDays; IP.save = () => localStorage.setItem(KEY, JSON.stringify(db)); IP.save();
  IP.reset = () => { localStorage.removeItem(KEY); localStorage.removeItem(SESS); location.href = 'login.html'; };
  IP.fmt = s => s ? `${s.slice(5, 7)}/${s.slice(8, 10)}/${s.slice(0, 4)}` : '-';
  IP.fmtT = t => IP.fmt(t.slice(0, 10)) + ' ' + t.slice(11, 16);
  IP.now = () => TODAY + 'T' + new Date().toTimeString().slice(0, 5);
  IP.proj = id => db.projects.find(p => p.id == id);
  IP.vups = pid => db.updates.filter(u => u.pid == pid && u.status === 'Validated').sort((a, b) => (a.date < b.date ? 1 : -1));
  IP.vpct = pid => (IP.vups(pid)[0] || {}).pct || 0;
  IP.lastV = pid => (IP.vups(pid)[0] || {}).vOn || null;
  IP.user = u => db.users.find(x => x.u === u);
  IP.name = u => (IP.user(u) || {}).name || u;
  IP.session = () => JSON.parse(localStorage.getItem(SESS) || 'null');
  IP.login = u => localStorage.setItem(SESS, JSON.stringify({ u: u.u, role: u.role, last: Date.now() }));
  IP.demo = role => { const u = db.users.find(x => x.role === role && x.active); IP.login(u); };
  IP.touch = () => { const s = IP.session(); if (s) { s.last = Date.now(); localStorage.setItem(SESS, JSON.stringify(s)); } };
  IP.logout = () => localStorage.removeItem(SESS);
  IP.home = role => role === 'System Administrator' ? 'accounts.html' : 'dashboard.html';
  const ROLE_KEY = { 'Engineering Aid': 'EA', 'Project Engineer': 'PE' };
  IP.notes = role => db.notes.filter(n => n.to === ROLE_KEY[role]);
  IP.unread = role => IP.notes(role).filter(n => n.unread).length;
  IP.addLog = (action, rec, pid) => { const s = IP.session(); db.log.unshift({ id: Date.now(), t: IP.now(), user: s ? s.u : 'system', action, rec, pid }); IP.save(); };
  IP.notify = (to, kind, title, msg, pid) => { db.notes.unshift({ to, kind, title, msg, t: IP.now(), unread: true, pid }); IP.save(); };
})();
