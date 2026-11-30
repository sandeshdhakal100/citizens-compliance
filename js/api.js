// Data layer: Supabase (live) or Demo (in-browser). Pages only call these functions.
import { SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_JS } from './config.js?v=20261130114103';
import { todayAD } from './bs.js?v=20261130114103';

// ?demo=1 on the address opens a practice copy (sample data kept only in this browser)
export const LIVE = !!(SUPABASE_URL && SUPABASE_ANON_KEY) && !new URLSearchParams(location.search).has('demo');
const BASE_URL = SUPABASE_URL === 'same-origin' ? location.origin : SUPABASE_URL;
// invite / password-recovery links arrive as #access_token=...&type=invite|recovery
export const AUTH_LINK_TYPE = new URLSearchParams(location.hash.replace(/^#/, '')).get('type');
function loadScript(src) {
  return new Promise((ok, bad) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => bad(new Error('Could not load ' + src)); document.head.appendChild(s); });
}
let sb = null;            // supabase client
let D = null;             // demo state
let ME = null;            // current profile {id, full_name, email, role, department_id, dept}
let LAWS = null, CORPUS = null;

const err = e => { if (e) throw new Error(e.message || String(e)); };
const TASK_SELECT = '*, obligation:obligations(id, source, title, area, law_title, reference, pdf_page, citation_status, authority, deadline_rule, frequency, consequence, evidence_required, notes, event_rule)';

// ---------------------------------------------------------------- init / auth
export async function init() {
  if (LIVE) {
    let createClient;
    if (/\+esm$/.test(SUPABASE_JS)) ({ createClient } = await import(SUPABASE_JS));
    else { await loadScript(SUPABASE_JS); createClient = window.supabase.createClient; }
    sb = createClient(BASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
    await sb.auth.getSession();                       // consumes invite/recovery tokens from the URL
    if (AUTH_LINK_TYPE) history.replaceState(null, '', location.pathname + '#/');
    // One browser = one login. If another tab signs in as someone else (or signs out), refresh this tab
    // so it never keeps showing the previous user's screens.
    window.addEventListener('storage', e => {
      if (!e.key || !/^sb-.*-auth-token$/.test(e.key) || !ME) return;
      let uid = null; try { uid = JSON.parse(e.newValue || 'null')?.user?.id || null; } catch { }
      if (uid !== ME.id) location.reload();
    });
  } else {
    const { DEMO } = await import('./demo-data.js?v=20261130114103');
    let saved = null; try { saved = JSON.parse(localStorage.getItem('cc-demo') || 'null'); } catch { }
    D = saved && saved.v === 4 ? saved : demoState(DEMO);
  }
}
function demoState(DEMO) {
  const users = [
    { id: 'u-admin', full_name: 'Demo Admin (Compliance Officer)', email: 'admin@demo', role: 'admin', department_id: 1, active: true },
    { id: 'u-head-fin', full_name: 'Demo Head - Finance', email: 'fin.head@demo', role: 'dept_head', department_id: 2, active: true },
    { id: 'u-staff-fin', full_name: 'Demo Staff - Finance', email: 'fin.staff@demo', role: 'staff', department_id: 2, active: true },
    { id: 'u-head-caml', full_name: 'Demo Head - Compliance', email: 'caml.head@demo', role: 'dept_head', department_id: 1, active: true },
    { id: 'u-staff-caml', full_name: 'Demo Staff - Compliance', email: 'caml.staff@demo', role: 'staff', department_id: 1, active: true },
    { id: 'u-viewer', full_name: 'Demo Auditor (Viewer)', email: 'auditor@demo', role: 'viewer', department_id: null, active: true },
  ];
  return { v: 4, ...DEMO, users, comments: [], evidence: [], audit: [], notifications: [], me: null, seq: 1000 };
}
function save() { if (!LIVE) try { localStorage.setItem('cc-demo', JSON.stringify(D)); } catch { } }
export function resetDemo() { try { localStorage.removeItem('cc-demo'); } catch { } location.reload(); }

export async function session() {
  if (LIVE) {
    const { data } = await sb.auth.getSession(); if (!data.session) return null;
    const { data: p, error } = await sb.from('profiles').select('*, dept:departments(id, code, name)').eq('id', data.session.user.id).maybeSingle();
    err(error); if (!p || !p.active) return { user: data.session.user, profile: null };
    // all departments of this user (main + extra), and their codes
    const [{ data: ds }, { data: allD }] = await Promise.all([sb.rpc('my_depts'), sb.from('departments').select('id, code, name')]);
    p.depts = (ds && ds.length) ? ds : (p.department_id ? [p.department_id] : []);
    p.deptList = (allD || []).filter(d => p.depts.includes(d.id));
    ME = p; return { user: data.session.user, profile: p };
  }
  if (!D.me) return null;
  ME = { ...D.users.find(u => u.id === D.me) }; ME.dept = D.departments.find(d => d.id === ME.department_id) || null;
  ME.depts = [...new Set([ME.department_id, ...(ME.extra_departments || [])].filter(Boolean))];
  ME.deptList = D.departments.filter(d => ME.depts.includes(d.id));
  return { user: { email: ME.email }, profile: ME };
}
export const me = () => ME;
const inMyDepts = d => !!ME && (ME.depts || []).includes(d);
export { inMyDepts };
export async function approvalCount() {   // tasks this user may approve now
  if (!ME || !['admin', 'dept_head'].includes(ME.role)) return 0;
  if (LIVE) {
    let q = sb.from('tasks').select('id', { count: 'exact', head: true }).eq('status', 'submitted').neq('maker', ME.id);
    if (ME.role === 'dept_head') q = q.in('department_id', ME.depts.length ? ME.depts : [-1]);
    const { count } = await q; return count || 0;
  }
  return D.tasks.filter(t => t.status === 'submitted' && t.maker !== ME.id && (ME.role === 'admin' || inMyDepts(t.department_id))).length;
}
export const isAdmin = () => ME?.role === 'admin';
export const isViewer = () => ME?.role === 'viewer';
export const canCheck = deptId => ME && (ME.role === 'admin' || (ME.role === 'dept_head' && inMyDepts(deptId)));
export const canWork = t => ME && ['not_started', 'in_progress', 'rejected'].includes(t.status) &&
  (ME.role === 'admin' || (['dept_head', 'staff'].includes(ME.role) && (inMyDepts(t.department_id) || t.assignee === ME.id)));

export async function signIn(email, password) {
  if (LIVE) { const { error } = await sb.auth.signInWithPassword({ email, password }); err(error); return; }
  const u = D.users.find(x => x.id === email); if (!u) throw new Error('Pick a demo user'); D.me = u.id; save();
}
export async function signOut() { if (LIVE) await sb.auth.signOut(); else { D.me = null; save(); } ME = null; }
export async function resetPassword(email) {
  if (!LIVE) return; const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname }); err(error);
}
export const demoUsers = () => (LIVE ? [] : D.users);

// MFA (TOTP). Admin must be at aal2 for admin rights (enforced in the database).
export async function mfaStatus() {
  if (!LIVE) return { current: 'aal2', next: 'aal2', factors: [] };
  const { data, error } = await sb.auth.mfa.getAuthenticatorAssuranceLevel(); err(error);
  const f = await sb.auth.mfa.listFactors(); err(f.error);
  return { current: data.currentLevel, next: data.nextLevel, factors: (f.data?.totp || []).filter(x => x.status === 'verified') };
}
export async function mfaEnroll() {
  const { data, error } = await sb.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'Authenticator ' + new Date().toISOString().slice(0, 10) }); err(error);
  return data; // {id, totp:{qr_code, secret}}
}
let SEC = null;   // security level: settings.security (convenience mode by default)
export async function security() {
  if (SEC) return SEC;
  SEC = { require_admin_mfa: false, min_password_length: 8 };
  if (LIVE) { try { const { data } = await sb.from('settings').select('value').eq('key', 'security').maybeSingle(); if (data?.value) SEC = { ...SEC, ...data.value }; } catch { } }
  return SEC;
}
export async function changePassword(pw) {
  if (!LIVE) throw new Error('Not available in demo mode');
  const min = (await security()).min_password_length || 8;
  if (pw.length < min) throw new Error(`Use at least ${min} characters`);
  const { error } = await sb.auth.updateUser({ password: pw }); err(error);
}
export async function mfaVerify(factorId, code) { const { error } = await sb.auth.mfa.challengeAndVerify({ factorId, code }); err(error); }

// ---------------------------------------------------------------- reference
export async function departments() {
  if (LIVE) { const { data, error } = await sb.from('departments').select('*').order('id'); err(error); return data; }
  return D.departments;
}
export async function obligations() {
  if (LIVE) { const { data, error } = await sb.from('obligations').select('*').order('id'); err(error); return data; }
  return D.obligations;
}
// Clause-by-clause coverage of the company documents (private; live database only - never in the public demo)
export async function policyClauses() {
  if (!LIVE) return window.__COV_TEST || [];   // local rendering test hook (synthetic rows only)
  const all = []; let from = 0;
  for (;;) { const { data, error } = await sb.from('policy_clauses').select('*').order('id').range(from, from + 999); err(error); all.push(...data); if (data.length < 1000) break; from += 1000; }
  return all;
}
export async function laws() {
  if (LAWS) return LAWS;
  if (LIVE) { const { data, error } = await sb.from('laws').select('*').order('category'); err(error); LAWS = data; }
  else LAWS = D.laws.map((l, i) => ({ id: i + 1, ...l }));
  return LAWS;
}
export async function fiscalYears() {
  if (LIVE) { const { data, error } = await sb.from('fiscal_years').select('*').order('id'); err(error); return data; }
  return [{ ...D.fy, is_current: true }];
}
export async function profiles() {   // each profile gets extra_departments (ids) and depts (main + extra)
  let P;
  if (LIVE) {
    const [{ data, error }, { data: ud }] = await Promise.all([sb.from('profiles').select('*').order('full_name'), sb.from('user_departments').select('user_id, department_id')]);
    err(error); P = data.map(p => ({ ...p, extra_departments: (ud || []).filter(x => x.user_id === p.id).map(x => x.department_id) }));
  } else P = D.users.map(u => ({ ...u, extra_departments: u.extra_departments || [] }));
  return P.map(p => ({ ...p, depts: [...new Set([p.department_id, ...p.extra_departments].filter(Boolean))] }));
}
export async function setUserDepts(userId, extraDepts) {   // Admin: set a user's additional departments
  if (!isAdmin()) throw new Error('Admin only');
  if (LIVE) { const { error } = await sb.rpc('admin_set_user_depts', { p_user: userId, p_depts: extraDepts }); return err(error); }
  const u = D.users.find(x => x.id === userId); const old = { ...u };
  u.extra_departments = extraDepts.filter(d => d !== u.department_id); demoAudit('UPDATE', 'user_departments', userId, old, { ...u }); save();
}

// ---------------------------------------------------------------- tasks
function demoVisible(t) { return ME.role === 'admin' || ME.role === 'viewer' || inMyDepts(t.department_id) || t.assignee === ME.id; }
function demoTask(t) { return { ...t, due_bs_year: t.y, due_bs_month: t.m, due_bs_day: t.d, obligation: D.obligations.find(o => o.id === t.obligation_id) }; }
export async function tasks() {
  if (LIVE) {
    const all = []; let from = 0;
    for (;;) { const { data, error } = await sb.from('tasks').select(TASK_SELECT).order('due_ad').range(from, from + 999); err(error); all.push(...data); if (data.length < 1000) break; from += 1000; }
    return all;
  }
  return D.tasks.filter(demoVisible).map(demoTask).sort((a, b) => (a.due_ad || '').localeCompare(b.due_ad || ''));
}
export async function task(id) {
  if (LIVE) { const { data, error } = await sb.from('tasks').select(TASK_SELECT).eq('id', id).maybeSingle(); err(error); return data; }
  const t = D.tasks.find(x => x.id === +id); return t && demoVisible(t) ? demoTask(t) : null;
}
function demoAudit(action, table, pk, old, nw) { D.audit.push({ id: D.audit.length + 1, at: new Date().toISOString(), actor: ME.id, actor_email: ME.email, action, table_name: table, row_pk: String(pk), old_data: old, new_data: nw }); }
function demoNotify(userIds, title, body, link) { userIds.forEach(u => D.notifications.push({ id: ++D.seq, user_id: u, title, body, link, read_at: null, created_at: new Date().toISOString() })); }
function demoUpdateTask(id, patch) { const t = D.tasks.find(x => x.id === +id); const old = { ...t }; Object.assign(t, patch); demoAudit('UPDATE', 'tasks', id, old, { ...t }); save(); return t; }

export async function taskStart(id) {
  if (LIVE) { const { error } = await sb.rpc('task_start', { p_task: id }); return err(error); }
  const t = D.tasks.find(x => x.id === +id); if (!canWork(t)) throw new Error('Not allowed'); demoUpdateTask(id, { status: 'in_progress' });
}
export async function taskSubmit(id, completedOn, evidenceRef, comment) {
  if (LIVE) { const { error } = await sb.rpc('task_submit', { p_task: id, p_completed_on: completedOn, p_evidence_ref: evidenceRef, p_comment: comment || null }); return err(error); }
  const t = D.tasks.find(x => x.id === +id);
  if (!canWork(t)) throw new Error('Not allowed to submit this task');
  if (!completedOn) throw new Error('Completion date is required');
  if (!String(evidenceRef || '').trim() && !D.evidence.some(e => e.task_id === +id)) throw new Error('Attach evidence or give an evidence reference');
  demoUpdateTask(id, { status: 'submitted', maker: ME.id, submitted_at: new Date().toISOString(), completed_on: completedOn, evidence_ref: evidenceRef, checker: null, review_comment: null });
  if (comment) await addComment(id, comment);
  const ob = D.obligations.find(o => o.id === t.obligation_id);
  demoNotify(D.users.filter(u => u.id !== ME.id && (u.role === 'admin' || (u.role === 'dept_head' && u.department_id === t.department_id))).map(u => u.id), 'Task awaiting your approval', ob.title, '#/task/' + id); save();
}
export async function taskReview(id, approve, comment) {
  if (LIVE) { const { error } = await sb.rpc('task_review', { p_task: id, p_approve: approve, p_comment: comment || null }); return err(error); }
  const t = D.tasks.find(x => x.id === +id);
  if (t.status !== 'submitted') throw new Error('Task is not awaiting review');
  if (!canCheck(t.department_id)) throw new Error('Only the department head or admin can review');
  if (t.maker === ME.id && !isAdmin()) throw new Error('Maker-checker: you cannot approve your own submission');
  if (!approve && !String(comment || '').trim()) throw new Error('Give a reason for rejection');
  demoUpdateTask(id, { status: approve ? 'approved' : 'rejected', checker: ME.id, reviewed_at: new Date().toISOString(), review_comment: comment || null });
  if (t.maker) demoNotify([t.maker], approve ? 'Approved' : 'Returned for correction', D.obligations.find(o => o.id === t.obligation_id).title, '#/task/' + id); save();
}
export async function taskAdminComplete(id, completedOn, evidenceRef, comment) {
  if (LIVE) { const { error } = await sb.rpc('task_admin_complete', { p_task: id, p_completed_on: completedOn, p_evidence_ref: evidenceRef || '', p_comment: comment || null }); return err(error); }
  const t = D.tasks.find(x => x.id === +id);
  if (!isAdmin()) throw new Error('Admin only');
  if (t.status === 'approved') throw new Error('Task is already approved');
  if (!completedOn) throw new Error('Completion date is required');
  if (!String(evidenceRef || '').trim() && !D.evidence.some(e => e.task_id === +id)) throw new Error('Attach evidence or give an evidence reference');
  demoUpdateTask(id, { status: 'approved', maker: t.maker || ME.id, checker: ME.id, completed_on: completedOn, evidence_ref: evidenceRef || t.evidence_ref, reviewed_at: new Date().toISOString(), review_comment: 'Completed by Admin (single sign-off)' + (comment ? ': ' + comment : '') });
  if (comment) await addComment(id, comment);
}
export async function taskReopen(id, reason, to = 'submitted') {
  if (LIVE) { const { error } = await sb.rpc('task_reopen', { p_task: id, p_reason: reason, p_to: to }); return err(error); }
  const t = D.tasks.find(x => x.id === +id);
  if (!['approved', 'not_applicable'].includes(t.status)) throw new Error('Only approved or not-applicable tasks can be reopened');
  if (!canCheck(t.department_id)) throw new Error('Only the department head or admin can reopen');
  if (!String(reason || '').trim()) throw new Error('Give the reason for reopening');
  if (to === 'submitted' && !t.maker) to = 'rejected';
  demoUpdateTask(id, { status: to, checker: to === 'rejected' ? ME.id : null, review_comment: 'Reopened: ' + reason });
  await addComment(id, `REOPENED (${to === 'submitted' ? 'back to awaiting approval' : 'returned to maker'}): ${reason}`);
}
export async function taskAssign(id, userId) {
  if (LIVE) { const { error } = await sb.rpc('task_assign', { p_task: id, p_user: userId || null }); return err(error); }
  const t = D.tasks.find(x => x.id === +id); if (!canCheck(t.department_id)) throw new Error('Only the department head or admin can assign');
  demoUpdateTask(id, { assignee: userId || null }); if (userId) demoNotify([userId], 'Task assigned to you', D.obligations.find(o => o.id === t.obligation_id).title, '#/task/' + id); save();
}
export async function taskMarkNA(id, reason) {
  if (LIVE) { const { error } = await sb.rpc('task_mark_na', { p_task: id, p_reason: reason }); return err(error); }
  const t = D.tasks.find(x => x.id === +id); if (!canCheck(t.department_id)) throw new Error('Only the department head or admin');
  if (!String(reason || '').trim()) throw new Error('Reason required');
  demoUpdateTask(id, { status: 'not_applicable', checker: ME.id, reviewed_at: new Date().toISOString(), review_comment: reason });
}

// comments / evidence / history
export async function comments(taskId) {
  if (LIVE) { const { data, error } = await sb.from('task_comments').select('*').eq('task_id', taskId).order('created_at'); err(error); return data; }
  return D.comments.filter(c => c.task_id === +taskId);
}
export async function addComment(taskId, body) {
  if (LIVE) { const { error } = await sb.from('task_comments').insert({ task_id: taskId, body }); return err(error); }
  if (ME.role === 'viewer') throw new Error('Viewers cannot comment');
  const c = { id: ++D.seq, task_id: +taskId, author: ME.id, body, created_at: new Date().toISOString() }; D.comments.push(c); demoAudit('INSERT', 'task_comments', c.id, null, c); save();
}
export async function evidence(taskId) {
  if (LIVE) { const { data, error } = await sb.from('evidence').select('*').eq('task_id', taskId).order('uploaded_at'); err(error); return data; }
  return D.evidence.filter(e => e.task_id === +taskId);
}
async function sha256(file) { const b = await crypto.subtle.digest('SHA-256', await file.arrayBuffer()); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
export async function uploadEvidence(taskId, file) {
  if (file.size > 25 * 1024 * 1024) throw new Error('File larger than 25 MB');
  const hash = await sha256(file);
  const safe = file.name.replace(/[^\w.\- ]+/g, '_').slice(-120);
  const path = `${taskId}/${Date.now()}-${safe}`;
  if (LIVE) {
    const up = await sb.storage.from('evidence').upload(path, file, { upsert: false }); err(up.error);
    const { error } = await sb.from('evidence').insert({ task_id: taskId, storage_path: path, file_name: file.name, sha256: hash }); return err(error);
  }
  const t = D.tasks.find(x => x.id === +taskId); if (!canWork(t)) throw new Error('Not allowed');
  const e = { id: ++D.seq, task_id: +taskId, storage_path: path, file_name: file.name + ' (demo: file not stored)', sha256: hash, uploaded_by: ME.id, uploaded_at: new Date().toISOString() };
  D.evidence.push(e); demoAudit('INSERT', 'evidence', e.id, null, e); save();
}
// All evidence files the user may see (RLS filters by department), newest first, with task and obligation details.
export async function evidenceAll() {
  if (LIVE) {
    const all = []; let from = 0;
    for (;;) {
      const { data, error } = await sb.from('evidence')
        .select('*, task:tasks(id, obligation_id, instance_label, department_id, status, completed_on, evidence_ref, due_ad, obligation:obligations(title, law_title, reference))')
        .order('uploaded_at', { ascending: false }).range(from, from + 999);
      err(error); all.push(...data); if (data.length < 1000) break; from += 1000;
    }
    return all;
  }
  return D.evidence.filter(e => { const t = D.tasks.find(x => x.id === e.task_id); return t && demoVisible(t); })
    .map(e => ({ ...e, task: demoTask(D.tasks.find(x => x.id === e.task_id)) })).reverse();
}
export async function evidenceBlob(path) {   // file contents, for ZIP download
  if (!LIVE) throw new Error('Demo mode does not store files');
  const { data, error } = await sb.storage.from('evidence').download(path); err(error); return data;
}
// Admin only: delete an evidence file (reason required). The database records the deletion in the audit trail
// and adds the reason as a task comment; then the stored file is removed.
export async function deleteEvidence(e, reason) {
  if (!isAdmin()) throw new Error('Only the Admin can delete evidence');
  if (!String(reason || '').trim()) throw new Error('Give a reason for deleting this file');
  if (LIVE) {
    const { data: path, error } = await sb.rpc('admin_delete_evidence', { p_id: e.id, p_reason: reason.trim() }); err(error);
    const rm = await sb.storage.from('evidence').remove([path]);
    if (rm.error) throw new Error('The file was removed from the list, but the stored copy could not be deleted: ' + rm.error.message);
    return;
  }
  const i = D.evidence.findIndex(x => x.id === e.id); if (i < 0) throw new Error('Evidence file not found');
  const [old] = D.evidence.splice(i, 1);
  D.comments.push({ id: ++D.seq, task_id: old.task_id, author: ME.id, body: `Evidence file deleted by Admin: "${old.file_name}". Reason: ${reason.trim()}`, created_at: new Date().toISOString() });
  demoAudit('DELETE', 'evidence', old.id, old, null); save();
}
export async function evidenceUrl(path) {
  if (!LIVE) throw new Error('Demo mode does not store files');
  const { data, error } = await sb.storage.from('evidence').createSignedUrl(path, 120); err(error); return data.signedUrl;
}
export async function history(table, pk) {
  if (LIVE) {
    const { data, error } = await sb.from('audit_log').select('id, at, actor_email, action, old_data, new_data').eq('table_name', table).eq('row_pk', String(pk)).order('id');
    if (error) return null; return data;
  }
  if (!(ME.role === 'admin' || ME.role === 'viewer')) return null;
  return D.audit.filter(a => a.table_name === table && a.row_pk === String(pk));
}

// ---------------------------------------------------------------- decisions
export async function decisions() {
  if (LIVE) { const { data, error } = await sb.from('decisions').select('*').order('action_deadline_ad', { nullsFirst: false }); err(error); return data; }
  return D.decisions;
}
export const canEditDecisions = () => ME && (ME.role === 'admin' || (['dept_head', 'staff'].includes(ME.role) && (ME.deptList || []).some(d => ['BOARD', 'MGT'].includes(d.code))));
export async function saveDecision(row) {
  if (LIVE) {
    const r = { ...row }; delete r.id;
    const q = row.id ? sb.from('decisions').update(r).eq('id', row.id) : sb.from('decisions').insert(r);
    const { error } = await q; return err(error);
  }
  if (!canEditDecisions()) throw new Error('Only Board Secretariat, Management or Admin can edit decisions');
  if (row.id) { const d = D.decisions.find(x => x.id === row.id); const old = { ...d }; Object.assign(d, row); demoAudit('UPDATE', 'decisions', d.id, old, { ...d }); }
  else { const d = { ...row, id: ++D.seq, ref: row.ref || 'DEC-' + D.seq }; D.decisions.push(d); demoAudit('INSERT', 'decisions', d.id, null, d); }
  save();
}

// ---------------------------------------------------------------- notifications
export async function notifications() {
  if (LIVE) { const { data, error } = await sb.from('notifications').select('*').order('created_at', { ascending: false }).limit(50); err(error); return data; }
  return D.notifications.filter(n => n.user_id === ME.id).slice().reverse();
}
export async function markRead(ids) {
  if (!ids.length) return;
  if (LIVE) { const { error } = await sb.from('notifications').update({ read_at: new Date().toISOString() }).in('id', ids); return err(error); }
  D.notifications.forEach(n => { if (ids.includes(n.id)) n.read_at = new Date().toISOString(); }); save();
}

// ---------------------------------------------------------------- Ask Compliance (law search) – Admin only
// Question words (English / romanised Nepali) are dropped; common terms get the Nepali legal words the laws use.
const STOP = new Set(('a an the is are was be of to in on for and or with by at from as it this that what when where which who how why do does did ' +
  'can shall should must will would about under within days day filing file filed submit submission required requirement rule rules law laws ' +
  'ke ko ka ki le lai ma ho hun hunchha chha cha garne garnu garna gareko kaile kahile kati kun kasari kina bhitra vitra din dinma ra pani ta ni ' +
  'kun kunai sambandhi bare barema chahi chaiyo chahincha parne parcha parchha huncha k').split(' '));
const GLOSSARY = [
  [/\bttr\b|threshold/i, ['सीमा कारोबार', 'threshold transaction', 'TTR']],
  [/\bstr\b|\bsar\b|suspicious/i, ['शंकास्पद कारोबार', 'suspicious transaction', 'STR']],
  [/\bkyc\b|\bcdd\b|customer identification|due diligence/i, ['ग्राहक पहिचान', 'KYC']],
  [/\baml\b|money laundering|sampatti shuddhikaran/i, ['सम्पत्ति शुद्धीकरण']],
  [/\bagm\b|annual general meeting|sadharan sabha/i, ['वार्षिक साधारण सभा']],
  [/board meeting|sanchalak samiti|\bboard\b/i, ['सञ्चालक समिति', 'बैठक']],
  [/margin/i, ['मार्जिन']],
  [/renew|nabikaran|nawikaran/i, ['नवीकरण']],
  [/licen[cs]e|anumati/i, ['अनुमतिपत्र']],
  [/audit|lekhapariksh/i, ['लेखापरीक्षण']],
  [/gratuity|upadan/i, ['उपदान']],
  [/provident|sanchay/i, ['सञ्चय कोष']],
  [/\bssf\b|social security/i, ['सामाजिक सुरक्षा कोष']],
  [/\btds\b|withholding|kar katti/i, ['अग्रिम कर कट्टी']],
  [/\bvat\b|value added/i, ['मूल्य अभिवृद्धि कर']],
  [/income tax|aayakar|aykar/i, ['आयकर']],
  [/penalt|fine\b|jariwana|jarivana/i, ['जरिवाना']],
  [/report|pratibedan|prativedan/i, ['प्रतिवेदन']],
  [/complain|ujuri/i, ['उजुरी']],
  [/settle|rafsaf|clearing/i, ['राफसाफ']],
  [/\bdp\b|depository participant|nikshep/i, ['निक्षेप सदस्य']],
  [/demat|beneficiary|hitgrahi/i, ['हितग्राही खाता']],
  [/insider/i, ['भित्री कारोबार']],
  [/commission|kamishan/i, ['कमिशन']],
  [/broker|dalal/i, ['धितोपत्र दलाल']],
  [/leave|bida/i, ['बिदा']],
  [/\brent\b|bahal/i, ['घर बहाल']],
  [/financial statement/i, ['वित्तीय विवरण']],
  [/investor|laganikarta/i, ['लगानीकर्ता']],
  [/capital|punji/i, ['पूँजी']],
  [/net ?worth/i, ['नेटवर्थ', 'खुद सम्पत्ति']],
];
export function expandQuery(q) {
  const words = (q || '').replace(/[?!.,;:()"'।]/g, ' ').split(/\s+/).filter(Boolean);
  const keep = words.filter(w => /[\u0900-\u097F]/.test(w) || (!STOP.has(w.toLowerCase()) && w.length > 1));
  const terms = [...keep];
  for (const [re, add] of GLOSSARY) if (re.test(q)) add.forEach(a => { if (!terms.some(t => t.toLowerCase() === a.toLowerCase())) terms.push(a); });
  return terms.length ? terms : words;
}

export async function searchLaws(q, lim = 25) {
  if (!isAdmin()) throw new Error('Ask Compliance is available to the Admin only.');
  const terms = expandQuery(q);
  if (LIVE) { const { data, error } = await sb.rpc('search_laws', { q: terms.join(' '), lim, terms }); err(error); return { terms, hits: data || [] }; }
  // Demo/office-PC mode: load the local corpus file served next to the app (03 App/data/law_corpus.jsonl)
  if (!CORPUS) {
    const r = await fetch('../data/law_corpus.jsonl'); if (!r.ok) throw new Error('Law database not available in this mode. Connect Supabase and load it from Admin → Tools.');
    const txt = await r.text(); CORPUS = txt.split('\n').filter(Boolean).map(l => JSON.parse(l));
  }
  const L = await laws(); const pri = Object.fromEntries(L.map(l => [l.title, l.priority]));
  const T = terms.map(t => t.toLowerCase());
  const hits = [];
  for (const s of CORPUS) {
    const body = s.text.toLowerCase(), head = (s.heading || '').toLowerCase();
    const m = T.filter(t => body.includes(t) || head.includes(t));
    if (!m.length) continue;
    let score = m.reduce((a, t) => a + Math.min(body.split(t).length - 1, 10) + (head.includes(t) ? 5 : 0), 0) * Math.pow(1 + m.length, 2);
    if (m.length === T.length) score *= 3;
    if (['Critical', 'High'].includes(pri[s.doc])) score *= 2;
    if (/superseded|reference|DRAFT|historic|compilation|special publication|concept paper|policy paper|booklet/i.test(s.doc)) score *= 0.5;
    hits.push({ s, score, m });
  }
  hits.sort((a, b) => b.score - a.score);
  return { terms, hits: hits.slice(0, lim).map(({ s, score, m }) => {
    const first = m[0]; const i = Math.max(0, s.text.toLowerCase().indexOf(first) - 160);
    let snip = s.text.slice(i, i + 420);
    m.forEach(t => { snip = snip.replace(new RegExp(t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), x => '<<' + x + '>>'); });
    return { citation: s.citation, law_title: s.doc, source_url: s.url, file_path: s.file, page: s.page, snippet: (i > 0 ? '…' : '') + snip + '…', rank: score, matched: m.length };
  }) };
}

// AI answer from Claude (Edge Function "ask-compliance"): law database first, then official websites. Streams status lines.
export async function askClaude(question, onEvent) {
  if (!isAdmin()) throw new Error('Ask Compliance is available to the Admin only.');
  if (!LIVE) throw new Error('AI answers need the live system (not practice mode).');
  const { data: { session: s } } = await sb.auth.getSession();
  const r = await fetch(`${BASE_URL}/functions/v1/ask-compliance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + s?.access_token },
    body: JSON.stringify({ question }),
  });
  if (r.status === 404) throw new Error('The AI answer service is not installed yet (ask Claude to deploy ask-compliance).');
  if (!r.body) throw new Error('No response from the AI answer service.');
  const reader = r.body.getReader(); const dec = new TextDecoder(); let buf = '', last = null;
  for (;;) {
    const { value, done } = await reader.read();
    if (value) buf += dec.decode(value, { stream: true });
    let i;
    while ((i = buf.indexOf('\n')) >= 0) {
      const line = buf.slice(0, i).trim(); buf = buf.slice(i + 1);
      if (!line) continue;
      try { last = JSON.parse(line); onEvent(last); } catch { }
    }
    if (done) break;
  }
  if (!last || (last.type !== 'answer' && last.type !== 'error')) onEvent({ type: 'error', text: r.ok ? 'The answer was interrupted. Please try again.' : `Service error ${r.status}` });
}

// ---------------------------------------------------------------- admin
export async function auditLog(limit = 300) {
  if (LIVE) { const { data, error } = await sb.from('audit_log').select('id, at, actor_email, action, table_name, row_pk, hash').order('id', { ascending: false }).limit(limit); err(error); return data; }
  return D.audit.slice().reverse().slice(0, limit);
}
export async function auditVerify() {
  if (LIVE) { const { data, error } = await sb.rpc('audit_verify'); err(error); return data; }
  return null;
}
export async function updateProfile(id, role, dept, active, name) {
  if (LIVE) { const { error } = await sb.rpc('admin_update_profile', { p_user: id, p_role: role, p_dept: dept || null, p_active: active, p_name: name || null }); return err(error); }
  if (!isAdmin()) throw new Error('Admin only');
  const u = D.users.find(x => x.id === id); const old = { ...u }; Object.assign(u, { role, department_id: dept || null, active, full_name: name || u.full_name }); demoAudit('UPDATE', 'profiles', id, old, { ...u }); save();
}
// ---------------------------------------------------------------- daily checklist
export async function dailyItems() {   // daily obligations this user should see
  const O = await obligations();
  return O.filter(o => o.active !== false && o.frequency === 'Daily' &&
    (ME.role === 'admin' || ME.role === 'viewer' || inMyDepts(o.department_id)))
    .sort((a, b) => (a.department_id - b.department_id) || a.id.localeCompare(b.id));
}
export async function dailyChecks(fromAD, toAD) {
  if (LIVE) {
    const { data, error } = await sb.from('daily_checks').select('*').gte('check_date', fromAD).lte('check_date', toAD); err(error); return data;
  }
  D.daily = D.daily || [];
  return D.daily.filter(c => c.check_date >= fromAD && c.check_date <= toAD);
}
export const canTickDaily = o => ME && (ME.role === 'admin' || (['dept_head', 'staff'].includes(ME.role) && inMyDepts(o.department_id)));
export async function markDaily(obligationId, checkDate, note) {
  if (LIVE) { const { error } = await sb.from('daily_checks').insert({ obligation_id: obligationId, check_date: checkDate, note: note || null }); return err(error); }
  const o = D.obligations.find(x => x.id === obligationId); if (!canTickDaily(o)) throw new Error('Not allowed');
  D.daily = D.daily || [];
  if (D.daily.some(c => c.obligation_id === obligationId && c.check_date === checkDate)) throw new Error('Already marked done');
  const c = { id: ++D.seq, obligation_id: obligationId, check_date: checkDate, department_id: o.department_id, done_by: ME.id, done_at: new Date().toISOString(), note: note || null };
  D.daily.push(c); demoAudit('INSERT', 'daily_checks', c.id, null, c); save();
}
export async function undoDaily(id) {
  if (LIVE) { const { error, count } = await sb.from('daily_checks').delete({ count: 'exact' }).eq('id', id); err(error); if (!count) throw new Error('You can only undo your own tick on the same day'); return; }
  const c = (D.daily || []).find(x => x.id === id);
  if (!c || c.done_by !== ME.id || c.done_at.slice(0, 10) !== new Date().toISOString().slice(0, 10)) throw new Error('You can only undo your own tick on the same day');
  D.daily = D.daily.filter(x => x.id !== id); demoAudit('DELETE', 'daily_checks', id, c, null); save();
}

// Admin user management through the "admin-users" Edge Function (service key stays on the server)
async function adminUsersFn(body) {
  const { data, error } = await sb.functions.invoke('admin-users', { body });
  if (error) {
    let msg = error.message;
    try { const j = await error.context?.json?.(); if (j?.error) msg = j.error; } catch { }
    if (/Failed to send a request|not found|404/i.test(msg)) msg = 'User service not installed yet (ask Claude to deploy the admin-users function).';
    throw new Error(msg);
  }
  if (data?.error) throw new Error(data.error);
  return data;
}
export async function adminCreateUser(u) {
  if (!isAdmin()) throw new Error('Admin only');
  if (!LIVE) {
    if (D.users.some(x => x.email === u.email)) throw new Error('A user with this email already exists');
    const n = { id: 'u-' + (++D.seq), full_name: u.full_name, email: u.email, role: u.role, department_id: u.department_id || null, active: true, extra_departments: (u.extra_departments || []).filter(d => d !== u.department_id) };
    D.users.push(n); demoAudit('INSERT', 'profiles', n.id, null, n); save(); return { ok: true, id: n.id };
  }
  const { extra_departments, ...rest } = u;
  const r = await adminUsersFn({ action: 'create', ...rest });
  if (r?.id && (extra_departments || []).length) await setUserDepts(r.id, extra_departments);
  return r;
}
// Admin: delete a user (reason required). No history -> deleted completely; with history -> access closed, record kept.
export async function adminDeleteUser(userId, reason) {
  if (!isAdmin()) throw new Error('Admin only');
  if (userId === ME.id) throw new Error('You cannot delete your own account');
  if (!String(reason || '').trim()) throw new Error('Give a reason for deleting this user');
  if (LIVE) return adminUsersFn({ action: 'delete', user_id: userId, reason: reason.trim() });
  const u = D.users.find(x => x.id === userId); if (!u) throw new Error('User not found');
  const n = D.tasks.filter(t => t.maker === userId || t.checker === userId).length + D.evidence.filter(e => e.uploaded_by === userId).length + D.comments.filter(c => c.author === userId).length;
  D.tasks.forEach(t => { if (t.assignee === userId) t.assignee = null; });
  if (!n) { D.users = D.users.filter(x => x.id !== userId); demoAudit('DELETE', 'profiles', userId, u, null); save(); return { ok: true, mode: 'deleted' }; }
  const old = { ...u }; u.active = false; u.removed_at = new Date().toISOString(); u.extra_departments = [];
  demoAudit('UPDATE', 'profiles', userId, old, u); save(); return { ok: true, mode: 'removed', history: n };
}
export async function adminSetPassword(userId, password) {
  if (!isAdmin()) throw new Error('Admin only');
  if (!LIVE) return { ok: true };
  return adminUsersFn({ action: 'set_password', user_id: userId, password });
}
export async function upsertObligations(rows) {
  if (LIVE) { const { data, error } = await sb.rpc('admin_upsert_obligations', { p: rows }); err(error); return data; }
  if (!isAdmin()) throw new Error('Admin only');
  rows.forEach(r => {
    const dep = D.departments.find(d => d.name === r.department || d.code === r.department);
    const o = D.obligations.find(x => x.id === r.id);
    const v = { ...r, department_id: dep ? dep.id : o?.department_id }; delete v.department;
    if (o) Object.assign(o, v); else D.obligations.push({ citation_status: 'Verify clause', ...v });
  });
  demoAudit('UPSERT', 'obligations', rows.length + ' rows', null, null); save(); return rows.length;
}
export async function addTask(obligationId, fyId, label, y, m, d) {
  if (LIVE) { const { data, error } = await sb.rpc('admin_add_task', { p_obligation: obligationId, p_fy: fyId, p_label: label, y, m, d }); err(error); return data; }
  const { toAD } = await import('./bs.js?v=20261130114103');
  const o = D.obligations.find(x => x.id === obligationId); if (!o) throw new Error('Unknown obligation ' + obligationId);
  const t = { id: ++D.seq, obligation_id: obligationId, fy_id: fyId, instance_label: label, y, m, d, due_ad: toAD(y, m, d), department_id: o.department_id, status: 'not_started' };
  D.tasks.push(t); demoAudit('INSERT', 'tasks', t.id, null, t); save(); return t.id;
}
export async function rollForward(from, to) {
  if (LIVE) { const { data, error } = await sb.rpc('admin_roll_forward', { p_from: from, p_to: to }); err(error); return data; }
  throw new Error('Roll-forward runs on the live database (demo has one FY only).');
}
export async function setCurrentFY(fy) { if (LIVE) { const { error } = await sb.rpc('admin_set_current_fy', { p_fy: fy }); return err(error); } }

export async function loadCorpus(text, onProgress) {
  if (!LIVE) throw new Error('Connect Supabase first.');
  const lines = text.split('\n').filter(Boolean).map(l => JSON.parse(l));
  LAWS = null; const L = await laws(); const byTitle = Object.fromEntries(L.map(l => [l.title, l.id]));
  const missing = [...new Set(lines.map(s => s.doc))].filter(t => !byTitle[t]);
  if (missing.length) {
    const { data, error } = await sb.from('laws').insert(missing.map(t => ({ title: t, text_status: 'loaded from corpus' }))).select('id, title'); err(error);
    data.forEach(l => byTitle[l.title] = l.id);
  }
  const ids = [...new Set(lines.map(s => byTitle[s.doc]))];
  for (let i = 0; i < ids.length; i += 50) { const { error } = await sb.from('law_sections').delete().in('law_id', ids.slice(i, i + 50)); err(error); }
  for (let i = 0; i < lines.length; i += 400) {
    const batch = lines.slice(i, i + 400).map(s => ({ law_id: byTitle[s.doc], unit: s.unit, num: s.num, heading: s.heading, page: s.page, citation: s.citation, body: s.text }));
    const { error } = await sb.from('law_sections').insert(batch); err(error);
    onProgress && onProgress(Math.min(i + 400, lines.length), lines.length);
  }
  LAWS = null; return lines.length;
}
// Initial / refresh data load from files on this PC (served next to the app): laws, obligations, tasks, decisions.
export async function loadSeed(seed, onProgress = () => { }) {
  if (!LIVE) throw new Error('Connect Supabase first.');
  if (!isAdmin()) throw new Error('Admin only');
  onProgress('Laws…');
  for (let i = 0; i < seed.laws.length; i += 100) {
    const { error } = await sb.from('laws').upsert(seed.laws.slice(i, i + 100), { onConflict: 'title' }); err(error);
  }
  LAWS = null; const L = await laws(); const lid = Object.fromEntries(L.map(l => [l.title, l.id]));
  onProgress('Obligation register…');
  // The public seed is the statutory register only. Obligations refined from company documents (listed in
  // settings.register_overrides, loaded privately by SQL) and company-document rows are never overwritten from it.
  const { data: ov } = await sb.from('settings').select('value').eq('key', 'register_overrides').maybeSingle();
  const keep = new Set(Array.isArray(ov?.value) ? ov.value : []);
  const { data: co } = await sb.from('obligations').select('id').eq('source', 'company_doc');
  (co || []).forEach(r => keep.add(r.id));
  const ob = seed.obligations.filter(o => !keep.has(o.id)).map(o => ({ ...o, law_id: lid[o.law_title] || null, updated_at: new Date().toISOString() }));
  { const { error } = await sb.from('obligations').upsert(ob, { onConflict: 'id' }); err(error); }
  let n = 0;
  for (const t of seed.tasks) {
    const { error } = await sb.rpc('admin_add_task', { p_obligation: t.obligation_id, p_fy: seed.fy, p_label: t.label, y: t.y, m: t.m, d: t.d }); err(error);
    if (++n % 10 === 0) onProgress(`Tasks ${n} / ${seed.tasks.length}…`);
  }
  onProgress('Decision tracker…');
  { const { error } = await sb.from('decisions').upsert(seed.decisions, { onConflict: 'ref', ignoreDuplicates: true }); err(error); }
  return { laws: seed.laws.length, obligations: ob.length, tasks: seed.tasks.length, decisions: seed.decisions.length };
}
export async function exportAll() {
  const out = { exported_at: new Date().toISOString(), mode: LIVE ? 'live' : 'demo' };
  if (!LIVE) { const c = { ...D }; delete c.me; return { ...out, ...c }; }
  for (const t of ['departments', 'profiles', 'fiscal_years', 'laws', 'obligations', 'tasks', 'evidence', 'task_comments', 'decisions', 'settings', 'audit_log']) {
    const all = []; let from = 0;
    for (;;) { const { data, error } = await sb.from(t).select('*').range(from, from + 999); err(error); all.push(...data); if (data.length < 1000) break; from += 1000; }
    out[t] = all;
  }
  return out;
}
export const today = todayAD;
