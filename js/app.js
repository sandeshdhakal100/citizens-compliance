import * as api from './api.js?v=20261228120827';
import { esc, toast, icon, $, modal } from './ui.js?v=20261228120827';
import { adToBSText, todayAD } from './bs.js?v=20261228120827';
import * as P from './pages.js?v=20261228120827';
import * as A from './admin.js?v=20261228120827';
import { evidenceRegister } from './evidence.js?v=20261228120827';
import { dailyChecklist, dailyOpenCount } from './daily.js?v=20261228120827';
import { proceduresIndex, procedureDetail, ipoIndex, ipoDetail } from './procedures.js?v=20261228120827';
import { lettersPage } from './letters.js?v=20261228120827';

const root = document.getElementById('root');
const ROUTES = [
  [/^#?\/?$/, P.dashboard], [/^#\/tasks/, P.tasks], [/^#\/task\/(\d+)/, P.taskDetail], [/^#\/calendar(?:\/(\d+)\/(\d+))?/, P.calendar],
  [/^#\/register/, P.register], [/^#\/obligation\/([\w-]+)/, P.obligationDetail], [/^#\/decisions/, P.decisions], [/^#\/evidence/, evidenceRegister], [/^#\/daily(?:\/(\d{4}-\d{2}-\d{2}))?/, dailyChecklist],
  [/^#\/calculator/, P.calculator], [/^#\/letters/, lettersPage], [/^#\/procedures\/([\w-]+)/, procedureDetail], [/^#\/procedures/, proceduresIndex], [/^#\/ipo\/([\w-]+)/, ipoDetail], [/^#\/ipo/, ipoIndex], [/^#\/ask/, P.ask], [/^#\/laws/, P.lawsPage], [/^#\/coverage/, P.coverage],
  [/^#\/admin\/users/, A.users], [/^#\/admin\/tools/, A.tools], [/^#\/admin\/audit/, A.audit], [/^#\/security/, A.security],
];
const NAV = [
  ['Work', [['#/', 'Dashboard', 'dash'], ['#/daily', 'Daily checklist', 'shield'], ['#/tasks', 'Compliance tasks', 'list'], ['#/calendar', 'BS calendar', 'cal'], ['#/letters', 'Letter samples', 'doc'], ['#/decisions', 'Decision tracker', 'gavel'], ['#/evidence', 'Evidence register', 'doc']]],
  ['Knowledge', [['#/ask', 'Ask Compliance', 'ask'], ['#/register', 'Obligation register', 'book'], ['#/coverage', 'Policy coverage', 'shield'], ['#/procedures', 'Licensing procedures', 'flow'], ['#/laws', 'Law library', 'law'], ['#/calculator', 'Deadline calculator', 'calc']]],
  ['IPO desk', [['#/ipo', 'IPO & issue management', 'flow']]],
];
const ADMIN_NAV = ['Administration', [['#/admin/users', 'Users & roles', 'users'], ['#/admin/tools', 'Import, roll-forward, backup', 'tool'], ['#/admin/audit', 'Audit trail', 'shield']]];

// If the server never answers (for example the Supabase project is paused), do not sit on "Loading…" forever.
function bootWatchdog() {
  setTimeout(() => {
    const b = root.querySelector('.boot');
    if (!b || !/Loading/.test(b.textContent)) return;
    root.innerHTML = `<div class="login simple"><div class="card"><h2>Cannot reach the server</h2>
      <p class="muted">The app could not connect to its database. This usually means the Supabase project is paused or temporarily down.</p>
      <p class="muted">If you are the Admin: sign in at supabase.com, open the project "citizens-compliance" and click <b>Restore project</b>. It takes a few minutes. Then press Retry.</p>
      <button class="btn" id="retry">Retry</button></div></div>`;
    document.getElementById('retry').onclick = () => location.reload();
  }, 20000);
}

async function start() {
  bootWatchdog();
  try { await api.init(); } catch (e) { root.innerHTML = `<div class="boot">Could not start: ${esc(e.message)}</div>`; return; }
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
  // remember the scroll position of each page, so "Back" returns to the same place
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  window.addEventListener('cc-refresh-badges', () => refreshBell());
  window.addEventListener('hashchange', e => { try { SCROLL.set(new URL(e.oldURL).hash || '#/', window.scrollY); } catch { } route(); });
  await route();
}
const SCROLL = new Map();
function restorePosition(h) {
  const m = h.match(/^#\/task\/(\d+)/);
  if (m) { window.__lastTask = m[1]; window.scrollTo(0, 0); return; }
  const y = SCROLL.get(h);
  const row = window.__lastTask && document.querySelector(`#content [data-href="#/task/${window.__lastTask}"], #content a[href="#/task/${window.__lastTask}"]`);
  requestAnimationFrame(() => {
    if (y) window.scrollTo(0, y);
    else if (row) row.scrollIntoView({ block: 'center' });
    else window.scrollTo(0, 0);
    if (row) { const r = row.closest('tr') || row; r.classList.add('flash'); setTimeout(() => r.classList.remove('flash'), 2200); }
  });
}

async function route() {
  let s = null;
  try { s = await api.session(); } catch (e) { toast(e.message, true); }
  if (!s) return loginView();
  if (api.LIVE && ['invite', 'recovery'].includes(api.AUTH_LINK_TYPE) && !window.__pwSet) return setPasswordView(api.AUTH_LINK_TYPE);
  if (!s.profile) {
    root.innerHTML = `<div class="login simple"><div class="card"><h2>Account not activated</h2><p class="muted">Your login works, but the Admin has not activated your profile or assigned a department yet. Please contact the Compliance Officer.</p><button class="btn" id="lo">Sign out</button></div></div>`;
    $('#lo').onclick = async () => { await api.signOut(); route(); }; return;
  }
  if (api.LIVE && api.isAdmin() && !location.hash.startsWith('#/security') && (await api.security()).require_admin_mfa) {
    try { const m = await api.mfaStatus(); if (m.current !== 'aal2') { location.hash = '#/security'; return; } } catch { }
  }
  if (window.__shellUser !== s.profile.id) { root.innerHTML = ''; window.__shellUser = s.profile.id; }   // redraw for the real user
  shell();
  const h = location.hash || '#/';
  const content = $('#content');
  for (const [re, fn] of ROUTES) {
    const m = h.match(re);
    if (m) {
      content.innerHTML = '<div class="empty">Loading…</div>';
      try { await fn(content, ...m.slice(1)); } catch (e) { content.innerHTML = `<div class="card"><h2>Something went wrong</h2><p>${esc(e.message)}</p></div>`; }
      markNav(h); restorePosition(h);
      // "Back" buttons return to the previous page (keeping its filters and scroll) when there is one
      content.querySelectorAll('.back-btn').forEach(bb => bb.addEventListener('click', ev => { if (window.__navCount > 1) { ev.preventDefault(); history.back(); } }));
      window.__navCount = (window.__navCount || 0) + 1;
      return;
    }
  }
  content.innerHTML = '<div class="empty">Page not found.</div>';
}

function shell() {
  if ($('#content')) return;          // already rendered
  const u = api.me(); const groups = NAV.map(([g, items]) => [g, items.filter(([h]) => (h !== '#/ask' || api.isAdmin()) && (h !== '#/coverage' || u.role !== 'staff'))]); if (api.isAdmin()) groups.push(ADMIN_NAV);
  if (['admin', 'dept_head'].includes(u.role)) groups[0][1].splice(2, 0, ['#/tasks?state=submitted', 'Approvals', 'shield']);
  const roleTxt = { admin: 'Admin', dept_head: 'Department Head', staff: 'Staff', viewer: 'Viewer / Auditor' }[u.role];
  const initials = (u.full_name || u.email || '?').split(/[\s@.]+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
  root.innerHTML = `
  <div class="shell">
    <aside class="side" id="side">
      <div class="logo"><img src="icons/icon.svg" alt=""><div>Citizens Compliance<small>Citizens Share Broker Ltd</small></div></div>
      <nav>${groups.map(([g, items]) => `<div class="sect">${g}</div>` + items.map(([href, label, ic]) => `<a href="${href}" data-nav="${href}">${icon(ic)}${label}${label === 'Approvals' ? '<span class="navbadge" id="apprBadge" hidden></span>' : label === 'Daily checklist' ? '<span class="navbadge" id="dailyBadge" hidden></span>' : ''}</a>`).join('')).join('')}</nav>
      <div class="me"><span class="av">${esc(initials)}</span><b>${esc(u.full_name || u.email)}</b><span>${esc(roleTxt)}${(u.deptList || []).length ? ' · ' + esc(u.deptList.map(d => d.name).join(', ')) : (u.dept ? ' · ' + esc(u.dept.name) : '')}</span>
        <div class="row"><a href="#/security" class="small">Security</a><span style="opacity:.4">·</span><a href="#" id="signout" class="small">Sign out</a></div></div>
    </aside>
    <div class="main">
      ${api.LIVE ? '' : `<div class="banner">DEMO MODE – no database connected. Statutory register only; changes stay in this browser. <a href="#" id="reset">Reset demo</a></div>`}
      <header class="top">
        <button class="icon-btn btn menu-btn" id="menu" aria-label="Menu">${icon('menu')}</button>
        <div class="today">${icon('cal')}<span><b>${adToBSText(todayAD())}</b><span class="ad"> · ${todayAD()}</span></span></div>
        <div class="grow"></div>
        <button class="icon-btn bell" id="bell" aria-label="Notifications" title="Notifications">${icon('bell')}<span class="dot" hidden></span></button>
        <button class="icon-btn" id="theme" aria-label="Switch light / dark" title="Switch light / dark">${icon(isDark() ? 'sun' : 'moon')}</button>
        <div class="who" title="Signed in as ${esc(u.full_name || u.email)}"><span class="av sm">${esc(initials)}</span><span class="nm"><b>${esc(u.full_name || u.email)}</b><span>${esc(roleTxt)}</span></span></div>
      </header>
      <main class="content" id="content"></main>
    </div>
  </div>`;
  $('#signout').onclick = async e => { e.preventDefault(); await api.signOut(); root.innerHTML = ''; route(); };
  $('#menu').onclick = () => $('#side').classList.toggle('open');
  $('#side').addEventListener('click', e => { if (e.target.closest('a')) $('#side').classList.remove('open'); });
  $('#theme').onclick = () => {
    const cur = document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    const next = cur === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = next; try { localStorage.setItem('cc-theme', next); } catch { }
    $('#theme').innerHTML = icon(next === 'dark' ? 'sun' : 'moon');
  };
  const r = $('#reset'); if (r) r.onclick = e => { e.preventDefault(); api.resetDemo(); };
  $('#bell').onclick = showNotifications;
  refreshBell();
}
async function refreshBell() {
  try { const n = await api.notifications(); const dot = $('#bell .dot'); if (dot) dot.hidden = !n.some(x => !x.read_at); } catch { }
  try { const c = await api.approvalCount(); const b = $('#apprBadge'); if (b) { b.textContent = c; b.hidden = !c; } } catch { }
  try { const c = await dailyOpenCount(); const b = $('#dailyBadge'); if (b) { b.textContent = c; b.hidden = !c; } } catch { }
}
async function showNotifications() {
  const n = await api.notifications();
  await modal('Notifications', n.length ? '<ul class="timeline">' + n.map(x => `<li><a href="${esc(x.link || '#/')}" class="nl"><b>${esc(x.title)}</b></a><div class="small">${esc(x.body || '')}</div><div class="small muted">${new Date(x.created_at).toLocaleString()}</div></li>`).join('') + '</ul>' : '<div class="empty">No notifications.</div>');
  await api.markRead(n.filter(x => !x.read_at).map(x => x.id)); refreshBell();
}
function markNav(h) {
  document.querySelectorAll('[data-nav]').forEach(a => {
    const k = a.dataset.nav; const appr = h.includes('state=submitted');
    a.classList.toggle('on', k === '#/' ? (h === '#/' || h === '') : k.includes('state=submitted') ? appr : (h.startsWith(k) && !(k === '#/tasks' && appr)));
  });
  refreshBell();
}

const isDark = () => (document.documentElement.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')) === 'dark';
function loginView() {
  const demo = !api.LIVE;
  root.innerHTML = `
  <div class="login">
    <section class="hero">
      <div class="brand"><img src="icons/icon.svg" alt=""><div>Citizens Compliance<small>Citizens Share Broker Ltd</small></div></div>
      <div class="pitch"><span class="eyebrow">Compliance workspace</span>
        <h2>Every regulatory duty, tracked, evidenced and signed off.</h2>
        <p>One place for SEBON, NEPSE, CDSC, FIU, OCR, tax and labour obligations, built around the Nepali fiscal calendar.</p>
        <ul class="feats">
          <li>${icon('cal')}Bikram Sambat deadlines with automatic reminders</li>
          <li>${icon('shield')}Maker-checker approval with a tamper-evident audit trail</li>
          <li>${icon('book')}Every obligation cited to Act, section and page</li>
        </ul></div>
      <div class="foot-note">Private system · access is issued by the Compliance Officer</div>
    </section>
    <section class="panel"><div class="card">
    <h1>Sign in</h1><p class="lead">Welcome back. Use the email and password issued to you.</p>
    ${demo ? `<p class="small muted">Demo mode (no database connected). Choose a role to preview the app.</p>
      <div class="field"><label>Demo user</label><select id="u">${api.demoUsers().map(u => `<option value="${u.id}">${esc(u.full_name)}</option>`).join('')}</select></div>
      <button class="btn primary" id="go" style="width:100%">Enter demo</button>`
    : `<form id="f"><div class="field"><label>Email</label><input id="e" type="email" autocomplete="username" required></div>
      <div class="field"><label>Password</label><input id="p" type="password" autocomplete="current-password" required></div>
      <button class="btn primary" style="width:100%">Sign in</button></form>
      <p class="small mt"><a href="#" id="fp">Forgot password?</a></p>
      <p class="small muted">${icon('lock')} Accounts are issued by the Admin. There is no self sign-up.</p>`}
  </div></section></div>`;
  if (demo) $('#go').onclick = async () => { await api.signIn($('#u').value); root.innerHTML = ''; route(); };
  else {
    $('#f').onsubmit = async e => {
      e.preventDefault();
      try { await api.signIn($('#e').value.trim(), $('#p').value); root.innerHTML = ''; await mfaStep(); }
      catch (x) { toast(x.message, true); }
    };
    $('#fp').onclick = async e => { e.preventDefault(); const em = $('#e').value.trim(); if (!em) return toast('Type your email first', true);
      try { await api.resetPassword(em); toast('Password reset email sent'); } catch (x) { toast(x.message, true); } };
  }
}
function setPasswordView(type) {
  root.innerHTML = `<div class="login simple"><div class="card">
    <div class="logo"><img src="icons/icon.svg" alt=""><div><h1>${type === 'invite' ? 'Welcome' : 'Reset password'}</h1><div class="muted small">Citizens Compliance</div></div></div>
    <p class="small">${type === 'invite' ? 'Choose a password for your new account.' : 'Choose a new password.'} Use at least 8 characters.</p>
    <form id="f"><div class="field"><label>New password</label><input id="p1" type="password" autocomplete="new-password" required></div>
    <div class="field"><label>Repeat password</label><input id="p2" type="password" autocomplete="new-password" required></div>
    <button class="btn primary" style="width:100%">Save password</button></form></div></div>`;
  $('#f').onsubmit = async e => {
    e.preventDefault();
    if ($('#p1').value !== $('#p2').value) return toast('Passwords do not match', true);
    try { await api.changePassword($('#p1').value); window.__pwSet = true; toast('Password saved'); root.innerHTML = ''; route(); } catch (x) { toast(x.message, true); }
  };
}
async function mfaStep() {
  const m = await api.mfaStatus();
  if (m.next === 'aal2' && m.current !== 'aal2' && m.factors.length) {
    const code = await modal('Two-factor authentication', `<div class="field"><label>6-digit code from your authenticator app</label><input id="code" inputmode="numeric" maxlength="6" autocomplete="one-time-code"></div>`,
      [{ label: 'Verify', cls: 'primary', onClick: async bg => { await api.mfaVerify(m.factors[0].id, bg.querySelector('#code').value.trim()); } }]);
  }
  route();
}

try { const t = localStorage.getItem('cc-theme'); if (t) document.documentElement.dataset.theme = t; } catch { }
start();
