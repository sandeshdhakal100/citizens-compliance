import * as api from './api.js?v=20261128232155';
import { esc, toast, modal, badge, downloadFile, toCSV, parseCSV, $, $$ } from './ui.js?v=20261128232155';
import { MONTHS, CAL, toAD, toBS, todayAD } from './bs.js?v=20261128232155';

const head = (t, s, a = '') => `<div class="pagehead"><div><h1>${t}</h1>${s ? `<p>${s}</p>` : ''}</div><div class="actions">${a}</div></div>`;
const ROLE = { admin: 'Admin', dept_head: 'Department Head', staff: 'Staff', viewer: 'Viewer / Auditor' };
const guard = el => {
  if (api.isAdmin()) return true;
  const u = api.me() || {};
  el.innerHTML = `<div class="card empty">Admin only. You are signed in as <b>${esc(u.full_name || u.email || '?')}</b> (${esc(ROLE[u.role] || u.role || '')}).<br><span class="small">If this is not you, sign out and sign in with your Admin account. Use a different browser or a private window to test other users.</span></div>`;
  return false;
};

// ------------------------------------------------------------ users
export async function users(el) {
  if (!guard(el)) return;
  const [P, D] = await Promise.all([api.profiles(), api.departments()]);
  const dn = id => D.find(d => d.id === id)?.name || '—';
  el.innerHTML = head('Users & roles', 'Access is enforced in the database. Department Heads and Staff see only their department; Viewers see everything read-only.') + `
    <div class="card"><h2>Adding a user</h2><p class="small">${api.LIVE ? 'Supabase dashboard → <b>Authentication → Users → Invite user</b> (enter their office email). They set their own password from the invite email. The user then appears below: set role and department here.' : 'Demo mode: users are fixed. In the live system, users are invited from the Supabase dashboard (no public sign-up).'}</p></div>
    <div class="tablewrap mt"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Department</th><th>Status</th><th></th></tr></thead><tbody>
    ${P.map(p => `<tr><td class="t">${esc(p.full_name || '—')}</td><td class="small">${esc(p.email)}</td><td>${badge(ROLE[p.role], p.role === 'admin' ? 'red' : p.role === 'dept_head' ? 'blue' : '')}</td><td class="small">${esc(dn(p.department_id))}</td>
      <td>${p.active ? badge('Active', 'green') : badge('Disabled')}</td><td><button class="btn sm" data-id="${p.id}">Edit</button></td></tr>`).join('')}</tbody></table></div>`;
  $$('[data-id]', el).forEach(b => b.onclick = () => {
    const p = P.find(x => x.id === b.dataset.id);
    modal('Edit user', `<div class="field"><label>Full name</label><input id="nm" value="${esc(p.full_name || '')}"></div>
      <div class="field"><label>Role</label><select id="rl">${Object.entries(ROLE).map(([k, v]) => `<option value="${k}" ${k === p.role ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
      <div class="field"><label>Department</label><select id="dp"><option value="">— none (Viewer/Admin) —</option>${D.map(d => `<option value="${d.id}" ${d.id === p.department_id ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select></div>
      <div class="field"><label><input type="checkbox" id="ac" ${p.active ? 'checked' : ''}> Active (untick to disable access immediately)</label></div>
      `,
      [{ label: 'Cancel' }, { label: 'Save', cls: 'primary', onClick: async bg => {
        const role = $('#rl', bg).value, dep = $('#dp', bg).value ? +$('#dp', bg).value : null;
        if (['dept_head', 'staff'].includes(role) && !dep) throw new Error('Department Heads and Staff need a department');
        await api.updateProfile(p.id, role, dep, $('#ac', bg).checked, $('#nm', bg).value.trim()); toast('Saved'); users(el);
      } }]);
  });
}

// ------------------------------------------------------------ tools
const OBL_COLS = ['id', 'area', 'title', 'law_title', 'reference', 'pdf_page', 'citation_status', 'authority', 'deadline_rule', 'frequency', 'consequence', 'department', 'evidence_required', 'notes'];
export async function tools(el) {
  if (!guard(el)) return;
  const [O, FY] = await Promise.all([api.obligations(), api.fiscalYears()]);
  const cur = FY.find(f => f.is_current) || FY[FY.length - 1];
  const tb = toBS(todayAD());
  let local = false; try { local = (await fetch('../supabase/seed.json', { method: 'HEAD', cache: 'no-store' })).ok; } catch { }
  el.innerHTML = head('Import, roll-forward & backup', 'Admin tools. Every change is written to the audit trail.') + `
    ${local && api.LIVE ? `<div class="card" style="border-color:var(--accent)"><h2>0. Initial data load from this PC</h2>
      <p class="small">Loads the statutory register, FY 2083/84 tasks, expected decisions, the law list and the full law database (about 13,700 provisions) from the D:\\ folder on this computer. Safe to run again: existing items are updated, not duplicated, and completed work is kept.</p>
      <button class="btn primary" id="seedload">Load everything</button><div id="sprog" class="small muted mt8"></div></div>` : ''}
    <div class="grid g2${local && api.LIVE ? ' mt' : ''}">
      <div class="card"><h2>1. Bulk import / update obligations</h2>
        <p class="small">Upload a CSV with columns: <code>${OBL_COLS.join(', ')}</code>. Existing IDs are updated, new IDs added. Use this when new laws, circulars or company documents add obligations.</p>
        <div class="row"><button class="btn" id="tpl">Download current register as CSV</button><label class="btn primary" style="margin:0">Upload CSV<input type="file" id="csv" accept=".csv" hidden></label></div></div>
      <div class="card"><h2>2. Add a dated task</h2>
        <div class="field"><label>Obligation</label><select id="ob">${O.map(o => `<option value="${o.id}">${esc(o.id)} – ${esc(o.title.slice(0, 70))}</option>`).join('')}</select></div>
        <div class="field"><label>Label (e.g. "Q2 report", "Board meeting 3")</label><input id="lb"></div>
        <label>Due date (BS)</label><div class="row" style="margin-bottom:10px"><select id="y">${Object.keys(CAL).map(y => `<option ${+y === tb.y ? 'selected' : ''}>${y}</option>`).join('')}</select><select id="m">${MONTHS.map((n, i) => `<option value="${i + 1}" ${i + 1 === tb.m ? 'selected' : ''}>${n}</option>`).join('')}</select><input id="d" type="number" min="1" max="32" value="${tb.d}" style="width:70px"></div>
        <button class="btn primary" id="addt">Add task to FY ${esc(cur?.id || '')}</button></div>
      <div class="card"><h2>3. New financial-year roll-forward</h2>
        <p class="small">Copies every dated task of one FY to the next FY (same BS day one year later). Check event-based items and the new Finance Act afterwards.</p>
        <div class="row"><div class="field"><label>From FY</label><input id="ff" value="${esc(cur?.id || '2083/84')}" style="width:110px"></div><div class="field"><label>To FY</label><input id="tf" value="2084/85" style="width:110px"></div></div>
        <button class="btn primary" id="roll">Roll forward</button></div>
      <div class="card"><h2>4. Load / refresh the law database</h2>
        <p class="small">Select <code>03 App\\data\\law_corpus.jsonl</code> (rebuilt by tools\\build_corpus.py when laws are added). Powers Ask Compliance. Law texts are public documents.</p>
        <label class="btn primary" style="margin:0">Choose law_corpus.jsonl<input type="file" id="corp" accept=".jsonl" hidden></label><div id="cprog" class="small muted mt8"></div></div>
      <div class="card"><h2>5. Backup</h2>
        <p class="small">Downloads every table (register, tasks, decisions, evidence list, comments, users, audit log) as one JSON file. Evidence files themselves are backed up from Supabase Storage. Keep backups in a secure office location.</p>
        <button class="btn primary" id="bak">Download full backup</button></div>
      <div class="card"><h2>6. Current financial year</h2><p class="small">Current: <b>${esc(cur?.id || '—')}</b></p>
        <div class="row"><select id="fy">${FY.map(f => `<option ${f.is_current ? 'selected' : ''}>${esc(f.id)}</option>`).join('')}</select><button class="btn" id="setfy">Set current</button></div></div>
    </div>`;
  const sl = $('#seedload'); if (sl) sl.onclick = async () => {
    sl.disabled = true; const p = m => $('#sprog').textContent = m;
    try {
      const seed = await (await fetch('../supabase/seed.json', { cache: 'no-store' })).json();
      const r = await api.loadSeed(seed, p);
      p('Law database: downloading from this PC…');
      const txt = await (await fetch('../data/law_corpus.jsonl', { cache: 'no-store' })).text();
      const n = await api.loadCorpus(txt, (i, tot) => p(`Law database: ${i} / ${tot} provisions…`));
      p(`Done: ${r.laws} laws, ${r.obligations} obligations, ${r.tasks} tasks, ${r.decisions} decisions, ${n} law provisions.`); toast('All data loaded');
    } catch (x) { toast(x.message, true); p('Stopped: ' + x.message); }
    sl.disabled = false;
  };
  $('#tpl').onclick = async () => {
    const D = await api.departments(); const dn = id => D.find(d => d.id === id)?.name || '';
    downloadFile(`obligations-${todayAD()}.csv`, toCSV(await api.obligations(), OBL_COLS.map(c => c === 'department' ? { label: c, get: o => dn(o.department_id) } : { label: c, key: c })));
  };
  $('#csv').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    const rows = parseCSV(await f.text()).filter(r => r.id && r.title);
    const missing = OBL_COLS.filter(c => !(c in (rows[0] || {})));
    if (!rows.length) return toast('No rows with id and title found', true);
    const isNew = rows.filter(r => !O.some(o => o.id === r.id)).length;
    modal('Confirm import', `<p><b>${rows.length}</b> rows: ${rows.length - isNew} updates, ${isNew} new.</p>${missing.length ? `<p class="small" style="color:var(--amber)">Missing columns (left blank): ${esc(missing.join(', '))}</p>` : ''}`,
      [{ label: 'Cancel' }, { label: 'Import', cls: 'primary', onClick: async () => { const n = await api.upsertObligations(rows); toast(n + ' obligations saved'); tools(el); } }]);
    e.target.value = '';
  };
  $('#addt').onclick = async () => {
    const y = +$('#y').value, m = +$('#m').value, d = +$('#d').value, lb = $('#lb').value.trim();
    if (!lb) return toast('Give the task a label', true); if (d > CAL[y][m - 1]) return toast(`${MONTHS[m - 1]} ${y} has only ${CAL[y][m - 1]} days`, true);
    try { await api.addTask($('#ob').value, cur.id, lb, y, m, d); toast('Task added (due ' + toAD(y, m, d) + ')'); } catch (x) { toast(x.message, true); }
  };
  $('#roll').onclick = async () => {
    const f = $('#ff').value.trim(), t = $('#tf').value.trim();
    modal('Roll forward', `<p>Copy all dated tasks from <b>${esc(f)}</b> to <b>${esc(t)}</b>?</p>`, [{ label: 'Cancel' }, { label: 'Roll forward', cls: 'primary', onClick: async () => { const n = await api.rollForward(f, t); toast(n + ' tasks created for ' + t); } }]);
  };
  $('#corp').onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try { const n = await api.loadCorpus(await f.text(), (i, tot) => $('#cprog').textContent = `Uploading ${i} / ${tot} provisions…`); $('#cprog').textContent = `Done: ${n} provisions loaded.`; toast('Law database loaded'); }
    catch (x) { toast(x.message, true); $('#cprog').textContent = ''; }
    e.target.value = '';
  };
  $('#bak').onclick = async () => { try { const d = await api.exportAll(); downloadFile(`citizens-compliance-backup-${todayAD()}.json`, JSON.stringify(d, null, 1), 'application/json'); } catch (x) { toast(x.message, true); } };
  $('#setfy').onclick = async () => { try { await api.setCurrentFY($('#fy').value); toast('Current FY set'); tools(el); } catch (x) { toast(x.message, true); } };
}

// ------------------------------------------------------------ audit
export async function audit(el) {
  if (!(api.isAdmin() || api.isViewer())) { el.innerHTML = '<div class="card empty">Admin or Viewer only.</div>'; return; }
  const R = await api.auditLog(300);
  el.innerHTML = head('Audit trail', 'Every change in the system. The log is append-only and hash-chained: any edit or deletion breaks the chain.',
      `${api.LIVE ? '<button class="btn" id="ver">Verify hash chain</button>' : ''}<button class="btn" id="csv">Export CSV</button>`) + `
    <div class="tablewrap"><table><thead><tr><th>#</th><th>When</th><th>Who</th><th>Action</th><th>Record</th>${api.LIVE ? '<th>Hash</th>' : ''}</tr></thead><tbody>
    ${R.map(a => `<tr><td>${a.id}</td><td class="small nowrap">${new Date(a.at).toLocaleString()}</td><td class="small">${esc(a.actor_email || '')}</td><td>${badge(a.action, a.action === 'DELETE' ? 'red' : a.action === 'INSERT' ? 'green' : 'blue')}</td><td class="small">${esc(a.table_name)} ${esc(a.row_pk || '')}</td>${api.LIVE ? `<td class="small muted">${esc((a.hash || '').slice(0, 12))}…</td>` : ''}</tr>`).join('') || '<tr><td colspan="6" class="empty">No entries yet.</td></tr>'}
    </tbody></table></div>`;
  const v = $('#ver'); if (v) v.onclick = async () => { try { const b = await api.auditVerify(); b ? toast('Chain BROKEN at entry #' + b, true) : toast('Hash chain intact'); } catch (x) { toast(x.message, true); } };
  $('#csv').onclick = () => downloadFile(`audit-${todayAD()}.csv`, toCSV(R, ['id', 'at', 'actor_email', 'action', 'table_name', 'row_pk', 'hash'].map(k => ({ label: k, key: k }))));
}

// ------------------------------------------------------------ security (MFA, password)
export async function security(el) {
  const u = api.me();
  if (!api.LIVE) { el.innerHTML = head('Security', '') + '<div class="card">Two-factor authentication and password changes work once the database is connected.</div>'; return; }
  const m = await api.mfaStatus(); const sec = await api.security();
  el.innerHTML = head('Security', 'Two-factor authentication (TOTP) and password.') + `
    ${u.role === 'admin' && sec.require_admin_mfa && m.current !== 'aal2' ? '<div class="card" style="border-color:var(--red)"><b>Admin rights are locked until two-factor authentication is verified in this session.</b></div>' : ''}
    ${!sec.require_admin_mfa ? '<div class="card small muted">Two-factor authentication is optional in this installation (convenience mode). It is still recommended for the Admin account.</div>' : ''}
    <div class="grid g2 mt">
      <div class="card"><h2>Two-factor authentication</h2>
        <p class="small">Status: ${m.factors.length ? badge('Enabled', 'green') : badge('Not set up', 'amber')} · This session: ${m.current === 'aal2' ? badge('Verified', 'green') : badge('Password only', 'amber')}</p>
        ${m.factors.length && m.current !== 'aal2' ? '<div class="field"><label>Enter the 6-digit code</label><input id="code" inputmode="numeric" maxlength="6"></div><button class="btn primary" id="verify">Verify</button>' : ''}
        ${!m.factors.length ? '<p class="small">Use Google Authenticator, Microsoft Authenticator or similar on your phone.</p><button class="btn primary" id="enroll">Set up two-factor authentication</button><div id="qr" class="mt"></div>' : ''}
        ${m.factors.length && m.current === 'aal2' && u.role === 'admin' ? '<p class="small mt"><a href="#/">Continue to dashboard →</a></p>' : ''}
      </div>
      <div class="card"><h2>Change password</h2><div class="field"><label>New password (min ${sec.min_password_length || 8} characters)</label><input type="password" id="pw" autocomplete="new-password"></div><button class="btn" id="cpw">Change password</button></div>
    </div>`;
  const vb = $('#verify'); if (vb) vb.onclick = async () => { try { await api.mfaVerify(m.factors[0].id, $('#code').value.trim()); toast('Verified'); location.hash = '#/'; } catch (x) { toast(x.message, true); } };
  const eb = $('#enroll'); if (eb) eb.onclick = async () => {
    try {
      const f = await api.mfaEnroll();
      $('#qr').innerHTML = `<img src="${f.totp.qr_code}" alt="QR code" style="width:200px;background:#fff;padding:8px;border-radius:8px"><p class="small">Or enter key: <code>${esc(f.totp.secret)}</code></p>
        <div class="field"><label>Code from the app</label><input id="c2" inputmode="numeric" maxlength="6"></div><button class="btn primary" id="v2">Confirm</button>`;
      $('#v2').onclick = async () => { try { await api.mfaVerify(f.id, $('#c2').value.trim()); toast('Two-factor authentication enabled'); security(el); } catch (x) { toast(x.message, true); } };
    } catch (x) { toast(x.message, true); }
  };
  $('#cpw').onclick = async () => { try { await api.changePassword($('#pw').value); toast('Password changed'); $('#pw').value = ''; } catch (x) { toast(x.message, true); } };
}
