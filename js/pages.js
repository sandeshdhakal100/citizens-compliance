import * as api from './api.js?v=20261228120827';
import { esc, toast, modal, badge, STATUS, downloadFile, toCSV, icon, $, $$ } from './ui.js?v=20261228120827';
import { MONTHS, CAL, toAD, toBS, fmtBS, adToBSText, todayAD, daysBetween, addDaysAD, addMonthsBS, monthEnd } from './bs.js?v=20261228120827';
import { dailyOpenCount } from './daily.js?v=20261228120827';
import { deleteEvidenceDialog } from './evidence.js?v=20261228120827';
import { lettersFor } from './letters.js?v=20261228120827';

// ------------------------------------------------------------ helpers
const isDone = t => ['approved', 'not_applicable'].includes(t.status);
export function stateOf(t, today = todayAD()) {
  if (isDone(t)) return 'done';
  if (t.status === 'submitted') return 'submitted';
  if (!t.due_ad) return 'nodate';
  const d = daysBetween(today, t.due_ad);
  return d < 0 ? 'overdue' : d <= 30 ? 'due30' : 'upcoming';
}
const STATE = { done: ['Completed', 'green'], submitted: ['Awaiting approval', 'amber'], overdue: ['Date passed', 'red'], due30: ['Due ≤ 30 days', 'amber'], upcoming: ['Upcoming', 'blue'], nodate: ['No date', ''] };
const dueTxt = t => t.due_ad ? `<div class="t nowrap">${fmtBS({ y: t.due_bs_year, m: t.due_bs_month, d: t.due_bs_day })}</div><div class="s">${t.due_ad}</div>` : '—';
const daysTxt = t => { if (!t.due_ad || isDone(t)) return ''; const d = daysBetween(todayAD(), t.due_ad); return d < 0 ? `<span class="small" style="color:var(--red)">${-d} days ago</span>` : `<span class="small muted">in ${d} days</span>`; };
const qs = () => Object.fromEntries(new URLSearchParams((location.hash.split('?')[1]) || ''));
const setQS = o => { const base = location.hash.split('?')[0]; const p = new URLSearchParams(Object.entries(o).filter(([, v]) => v)); history.replaceState(null, '', base + (p.toString() ? '?' + p : '')); };
let DEPTS = null; async function depts() { if (!DEPTS) DEPTS = await api.departments(); return DEPTS; }
const deptName = (id) => (DEPTS || []).find(d => d.id === id)?.name || '—';
let PROFILES = null; async function people() { if (!PROFILES) { try { PROFILES = await api.profiles(); } catch { PROFILES = []; } } return PROFILES; }
const personName = id => (PROFILES || []).find(p => p.id === id)?.full_name || (id ? 'User' : '—');
const head = (title, sub, actions = '') => `<div class="pagehead"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div><div class="actions">${actions}</div></div>`;
const citeBadge = s => s === 'Verified in text' ? badge('Citation verified', 'green') : badge('Verify clause', 'amber');
const isCompany = o => o?.source === 'company_doc' || /^Company:/.test(o?.law_title || '');
const srcBadge = o => isCompany(o) ? badge('Company document', 'blue') : '';
const sourceLine = (o, law) => isCompany(o)
  ? `<span class="small">Office copy in <b>02 Company Documents</b> (${esc(String(o.law_title || '').replace(/^Company:\s*/, ''))})</span>`
  : `${law?.source_url ? `<a href="${esc(law.source_url)}" target="_blank" rel="noopener">Official source</a>` : '—'}${law?.file_path ? ` <span class="small muted">· Office copy: 01 Applicable Laws\\${esc(law.file_path)}</span>` : ''}`;

// ------------------------------------------------------------ dashboard
export async function dashboard(el) {
  const [T, dailyOpen] = await Promise.all([api.tasks(), dailyOpenCount().catch(() => null), depts()]);
  const dailyCard = dailyOpen === null ? '' : `<div class="notice ${dailyOpen ? 'amber' : 'green'}">
    <span class="nic">${icon(dailyOpen ? 'clock' : 'check')}</span>
    <div><b>Daily checklist</b><div class="small">${dailyOpen ? `${dailyOpen} daily dut${dailyOpen > 1 ? 'ies' : 'y'} still open today – tick them Done before the end of the day.` : `All of today's daily duties are done.`}</div></div>
    <div class="spacer"></div><a class="btn ${dailyOpen ? 'primary' : ''}" href="#/daily">Open daily checklist</a></div>`;
  const today = todayAD(), u = api.me();
  const st = T.map(t => [t, stateOf(t, today)]);
  const count = k => st.filter(([, s]) => s === k).length;
  const dueToDate = T.filter(t => t.due_ad && t.due_ad <= today);
  const pct = dueToDate.length ? Math.round(100 * dueToDate.filter(isDone).length / dueToDate.length) : 100;
  const byDept = DEPTS.map(d => {
    const tt = st.filter(([t]) => t.department_id === d.id);
    return { d, n: tt.length, done: tt.filter(([, s]) => s === 'done').length, sub: tt.filter(([, s]) => s === 'submitted').length, over: tt.filter(([, s]) => s === 'overdue').length, soon: tt.filter(([, s]) => s === 'due30').length };
  }).filter(x => x.n);
  const list = (rows, empty) => rows.length ? `<div class="tablewrap"><table><tbody>${rows.map(([t]) => `<tr class="click" data-href="#/task/${t.id}"><td style="width:150px">${dueTxt(t)}</td><td><div class="t">${esc(t.obligation?.title)}</div><div class="s">${esc(t.obligation_id)} · ${esc(t.instance_label)} · ${esc(deptName(t.department_id))}</div></td><td class="nowrap">${daysTxt(t)}</td></tr>`).join('')}</tbody></table></div>` : `<div class="empty">${empty}</div>`;
  el.innerHTML = head(`Good ${new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, ${esc((u.full_name || '').split(' ')[0] || 'there')}`,
      `FY 2083/84 compliance position${['admin', 'viewer'].includes(u.role) ? ' — all departments' : ' — ' + esc((u.deptList || []).map(d => d.name).join(', ') || u.dept?.name || '')}`,
      `<a class="btn" href="#/tasks">${icon('list')}All tasks</a>${api.isAdmin() ? `<a class="btn primary" href="#/ask">${icon('ask')}Ask Compliance</a>` : ''}`) + dailyCard + `
    <div class="grid g4">
      <div class="card kpi red" data-href="#/tasks?state=overdue"><div class="kic">${icon('alert')}</div><div class="lab">Date passed – not confirmed</div><div class="val">${count('overdue')}</div><div class="sub">record completion or escalate</div></div>
      <div class="card kpi amber" data-href="#/tasks?state=due30"><div class="kic">${icon('clock')}</div><div class="lab">Due in next 30 days</div><div class="val">${count('due30')}</div><div class="sub">plan now</div></div>
      <div class="card kpi blue" data-href="#/tasks?state=submitted"><div class="kic">${icon('inbox')}</div><div class="lab">Awaiting approval</div><div class="val">${count('submitted')}</div><div class="sub">maker-checker queue</div></div>
      <div class="card kpi green" data-href="#/tasks?state=done"><div class="kic">${icon('check')}</div><div class="lab">Compliance to date</div><div class="val">${pct}%</div><div class="sub">${dueToDate.filter(isDone).length} of ${dueToDate.length} due items completed</div></div>
    </div>
    <div class="grid g2 mt">
      <div class="card"><h2>Date passed – confirm or file now</h2>${list(st.filter(([, s]) => s === 'overdue').slice(0, 8), 'Nothing overdue.')}${count('overdue') > 8 ? `<p class="small mt8"><a href="#/tasks?state=overdue">See all ${count('overdue')} →</a></p>` : ''}</div>
      <div class="card"><h2>Next 30 days</h2>${list(st.filter(([, s]) => s === 'due30').slice(0, 8), 'Nothing due in the next 30 days.')}</div>
    </div>
    <div class="card mt"><h2>By department</h2>
      <div class="tablewrap"><table><thead><tr><th>Department</th><th>Tasks</th><th>Completed</th><th>Awaiting approval</th><th>Date passed</th><th>Due ≤30 days</th><th style="width:28%">Progress</th></tr></thead><tbody>
      ${byDept.map(x => `<tr class="click" data-href="#/tasks?dept=${x.d.id}"><td class="t">${esc(x.d.name)}</td><td>${x.n}</td><td>${x.done}</td><td>${x.sub}</td><td>${x.over ? `<b style="color:var(--red)">${x.over}</b>` : 0}</td><td>${x.soon}</td>
        <td><div class="bar"><i style="width:${100 * x.done / x.n}%;background:var(--green)"></i><i style="width:${100 * x.sub / x.n}%;background:var(--amber)"></i><i style="width:${100 * x.over / x.n}%;background:var(--red)"></i></div></td></tr>`).join('')}
      </tbody></table></div></div>`;
  $$('[data-href]', el).forEach(r => r.onclick = () => location.hash = r.dataset.href);
}

// ------------------------------------------------------------ tasks list
export async function tasks(el) {
  const [T] = await Promise.all([api.tasks(), depts(), people()]);
  const f = { state: '', dept: '', area: '', q: '', ...qs() };
  const areas = [...new Set(T.map(t => t.obligation?.area).filter(Boolean))].sort();
  el.innerHTML = head('Compliance tasks', 'Every dated obligation for FY 2083/84. Click a row to work on it.', `<button class="btn" id="csv">Export CSV</button>`) + `
    <div class="filters">
      <input type="search" id="q" placeholder="Search obligation, law, ID…" value="${esc(f.q)}">
      <select id="state"><option value="">All statuses</option>${Object.entries(STATE).map(([k, [l]]) => `<option value="${k}" ${f.state === k ? 'selected' : ''}>${l}</option>`).join('')}<option value="open" ${f.state === 'open' ? 'selected' : ''}>All open</option></select>
      <select id="dept"><option value="">All departments</option>${DEPTS.map(d => `<option value="${d.id}" ${+f.dept === d.id ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select>
      <select id="area"><option value="">All areas</option>${areas.map(a => `<option ${f.area === a ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select>
    </div><div id="tbl"></div>`;
  const filtered = () => {
    const q = $('#q').value.toLowerCase(), s = $('#state').value, d = $('#dept').value, a = $('#area').value;
    setQS({ q: $('#q').value, state: s, dept: d, area: a });
    return T.filter(t => {
      const k = stateOf(t);
      if (s === 'open' ? k === 'done' : s && k !== s) return false;
      if (d && t.department_id !== +d) return false;
      if (a && t.obligation?.area !== a) return false;
      if (q && !`${t.obligation_id} ${t.obligation?.title} ${t.obligation?.law_title} ${t.obligation?.reference} ${t.instance_label}`.toLowerCase().includes(q)) return false;
      return true;
    });
  };
  const draw = () => {
    const R = filtered();
    $('#tbl').innerHTML = R.length ? `<div class="small muted" style="margin-bottom:6px">${R.length} tasks</div><div class="tablewrap"><table><thead><tr><th>Due</th><th>Obligation</th><th>Reference</th><th>Department</th><th>Status</th><th>Assignee</th></tr></thead><tbody>${R.map(t => {
      const k = stateOf(t); const [sl, sc] = STATUS[t.status];
      return `<tr class="click" data-href="#/task/${t.id}"><td style="width:140px">${dueTxt(t)}${daysTxt(t)}</td>
      <td><div class="t">${esc(t.obligation?.title)}</div><div class="s">${esc(t.obligation_id)} · ${esc(t.instance_label)}</div></td>
      <td class="small">${esc(t.obligation?.reference)}<div>${citeBadge(t.obligation?.citation_status)}</div></td>
      <td class="small">${esc(deptName(t.department_id))}</td>
      <td>${badge(sl, sc)}${k === 'overdue' ? '<div class="mt8">' + badge('Date passed', 'red') + '</div>' : ''}</td>
      <td class="small">${esc(personName(t.assignee))}</td></tr>`;
    }).join('')}</tbody></table></div>` : '<div class="card empty">No tasks match these filters.</div>';
    $$('[data-href]', el).forEach(r => r.onclick = () => location.hash = r.dataset.href);
  };
  ['q', 'state', 'dept', 'area'].forEach(id => $('#' + id).addEventListener('input', draw));
  $('#csv').onclick = () => downloadFile(`compliance-tasks-${todayAD()}.csv`, toCSV(filtered(), [
    { label: 'Task ID', key: 'id' }, { label: 'Obligation ID', key: 'obligation_id' }, { label: 'Obligation', get: t => t.obligation?.title }, { label: 'Instance', key: 'instance_label' },
    { label: 'Due (BS)', get: t => fmtBS({ y: t.due_bs_year, m: t.due_bs_month, d: t.due_bs_day }) }, { label: 'Due (AD)', key: 'due_ad' },
    { label: 'Law', get: t => t.obligation?.law_title }, { label: 'Reference', get: t => t.obligation?.reference }, { label: 'Citation status', get: t => t.obligation?.citation_status },
    { label: 'Department', get: t => deptName(t.department_id) }, { label: 'Status', get: t => STATUS[t.status][0] }, { label: 'Assignee', get: t => personName(t.assignee) },
    { label: 'Completed on', key: 'completed_on' }, { label: 'Evidence ref', key: 'evidence_ref' }, { label: 'Review comment', key: 'review_comment' }]));
  draw();
}

// ------------------------------------------------------------ task detail
export async function taskDetail(el, id) {
  const [t] = await Promise.all([api.task(+id), depts(), people()]);
  if (!t) { el.innerHTML = '<div class="card empty">Task not found, or you do not have access to it.</div>'; return; }
  const o = t.obligation || {}; const L = await api.laws(); const law = L.find(l => l.title === o.law_title);
  const [C, E, H] = await Promise.all([api.comments(t.id), api.evidence(t.id), api.history('tasks', t.id)]);
  const k = stateOf(t); const [sl, sc] = STATUS[t.status];
  const steps = ['Not started', 'In progress', 'Submitted', 'Approved'];
  const at = { not_started: 0, in_progress: 1, rejected: 1, submitted: 2, approved: 3, not_applicable: 3 }[t.status];
  const work = api.canWork(t), check = api.canCheck(t.department_id) && t.status === 'submitted', head_ = api.canCheck(t.department_id);
  el.innerHTML = head(esc(o.title), `${esc(t.obligation_id)} · ${esc(t.instance_label)} · ${esc(deptName(t.department_id))}`,
      `<a class="btn back-btn" href="#/tasks">← Back</a>`) + `
    <div class="grid g3" style="grid-template-columns:2fr 1fr">
      <div>
        <div class="card">
          <div class="row">${badge(sl, sc)} ${['submitted', 'done'].includes(k) ? '' : badge(...STATE[k])} ${citeBadge(o.citation_status)}<div class="spacer"></div>
            <span class="small muted">Due</span> <b>${t.due_ad ? fmtBS({ y: t.due_bs_year, m: t.due_bs_month, d: t.due_bs_day }) + ' · ' + t.due_ad : '—'}</b></div>
          <div class="steps mt">${steps.map((s, i) => `<span class="${i < at ? 'done' : i === at ? 'on' : ''}">${s}</span>`).join('')}</div>
          ${t.status === 'rejected' ? `<div class="cite" style="border-color:var(--red);background:var(--red-soft)"><b>Returned for correction:</b> ${esc(t.review_comment)}</div>` : ''}
          ${t.status === 'not_applicable' ? `<div class="cite"><b>Marked not applicable:</b> ${esc(t.review_comment)}</div>` : ''}
          <div class="row mt" id="actions">
            ${api.isAdmin() && !isDone(t) && t.status !== 'submitted' ? '<button class="btn primary" id="adminDone">Complete &amp; sign off</button>' : ''}
            ${work && t.status !== 'in_progress' && !api.isAdmin() ? '<button class="btn" id="start">Start</button>' : ''}
            ${work && !api.isAdmin() ? '<button class="btn primary" id="submit">Submit for approval</button>' : ''}
            ${check ? '<button class="btn primary" id="approve">Approve</button><button class="btn danger" id="reject">Return</button>' : ''}
            ${head_ && !isDone(t) ? '<button class="btn" id="assign">Assign</button><button class="btn" id="na">Not applicable</button>' : ''}
            ${head_ && isDone(t) ? '<button class="btn" id="reopen">Reopen</button>' : ''}
            ${work ? '<label class="btn" style="margin:0">Upload evidence<input type="file" id="file" hidden></label>' : ''}
          </div>
        </div>
        <div class="card mt"><h2>Legal basis</h2>
          <div class="cite"><b>${esc(o.law_title)}</b>, ${esc(o.reference)}${o.pdf_page && o.pdf_page !== '-' ? ', PDF page ' + esc(o.pdf_page) : ''} ${srcBadge(o)}
            ${o.citation_status !== 'Verified in text' ? '<div class="small" style="margin-top:4px">⚠ Section/clause number not confirmed in the text. Check the PDF page before quoting.</div>' : ''}</div>
          <dl class="dl mt">
            <dt>Authority</dt><dd>${esc(o.authority)}</dd><dt>Deadline rule</dt><dd>${esc(o.deadline_rule)}</dd><dt>Frequency</dt><dd>${esc(o.frequency)}</dd>
            <dt>If not done</dt><dd>${esc(o.consequence)}</dd><dt>Evidence required</dt><dd>${esc(o.evidence_required)}</dd>
            ${o.notes ? `<dt>Notes</dt><dd>${esc(o.notes)}</dd>` : ''}
            <dt>Source</dt><dd>${sourceLine(o, law)}</dd>
          </dl></div>
        ${lettersFor(t.obligation_id)}
        <div class="card mt"><h2>Comments</h2>
          ${C.length ? '<ul class="timeline">' + C.map(c => `<li><b>${esc(personName(c.author))}</b> <span class="small muted">${new Date(c.created_at).toLocaleString()}</span><div>${esc(c.body)}</div></li>`).join('') + '</ul>' : '<div class="muted small">No comments yet.</div>'}
          ${api.isViewer() ? '' : '<div class="row mt"><input id="cm" placeholder="Add a comment" style="flex:1"><button class="btn" id="addc">Post</button></div>'}
        </div>
      </div>
      <div>
        <div class="card"><h2>Record</h2><dl class="dl" style="grid-template-columns:110px 1fr">
          <dt>Assignee</dt><dd>${esc(personName(t.assignee))}</dd><dt>Completed on</dt><dd>${t.completed_on ? esc(t.completed_on) + '<div class="small muted">' + adToBSText(t.completed_on) + '</div>' : '—'}</dd>
          <dt>Evidence ref</dt><dd>${esc(t.evidence_ref || '—')}</dd><dt>Maker</dt><dd>${esc(t.maker ? personName(t.maker) : '—')}</dd>
          <dt>Checker</dt><dd>${esc(t.checker ? personName(t.checker) : '—')}</dd>${t.review_comment && t.status === 'approved' ? `<dt>Checker note</dt><dd>${esc(t.review_comment)}</dd>` : ''}</dl></div>
        <div class="card mt"><h2>Evidence files</h2>${E.length ? '<ul class="timeline">' + E.map(e => `<li>${icon('doc')} <a href="#" data-path="${esc(e.storage_path)}">${esc(e.file_name)}</a><div class="small muted">${new Date(e.uploaded_at).toLocaleString()} · ${esc(personName(e.uploaded_by))}</div><div class="small muted" title="SHA-256">#${esc((e.sha256 || '').slice(0, 16))}</div>${api.isAdmin() ? `<button class="btn sm danger mt8" data-del="${e.id}">Delete</button>` : ''}</li>`).join('') + '</ul>' : '<div class="muted small">No files yet.</div>'}</div>
        ${H ? `<div class="card mt"><h2>History</h2><ul class="timeline">${H.map(h => `<li><b>${esc(h.action)}</b> by ${esc(h.actor_email || '')}<div class="small muted">${new Date(h.at).toLocaleString()}</div>${h.new_data?.status && h.old_data?.status !== h.new_data?.status ? `<div class="small">${esc(h.old_data?.status || '')} → ${esc(h.new_data.status)}</div>` : ''}</li>`).join('')}</ul></div>` : ''}
      </div>
    </div>`;
  const reload = () => taskDetail(el, id);
  const act = async fn => { try { await fn(); toast('Saved'); reload(); } catch (e) { toast(e.message, true); } };
  const on = (sel, fn) => { const b = $(sel, el); if (b) b.onclick = fn; };
  on('#start', () => act(() => api.taskStart(t.id)));
  on('#submit', () => modal('Submit for approval', `
      <div class="field"><label>Date completed / filed (AD)</label><input type="date" id="dt" value="${todayAD()}"></div>
      <div class="field"><label>Evidence reference (receipt no., letter ref., portal ack.)</label><input id="ref" value="${esc(t.evidence_ref || '')}"></div>
      <div class="field"><label>Comment (optional)</label><textarea id="cmt"></textarea></div>
      <p class="small muted">A different person (Department Head or Admin) must approve it. Upload files with “Upload evidence”.</p>`,
    [{ label: 'Cancel' }, { label: 'Submit', cls: 'primary', onClick: async bg => { await api.taskSubmit(t.id, $('#dt', bg).value, $('#ref', bg).value, $('#cmt', bg).value); toast('Submitted for approval'); reload(); } }]));
  on('#adminDone', () => modal('Complete & sign off (Admin)', `
      <div class="field"><label>Date completed / filed (AD)</label><input type="date" id="dt" value="${todayAD()}"></div>
      <div class="field"><label>Evidence reference (receipt no., letter ref., portal acknowledgement)</label><input id="ref" value="${esc(t.evidence_ref || '')}"></div>
      <div class="field"><label>Attach evidence files (optional, you can select several)</label><input type="file" id="files" multiple></div>
      <div class="field"><label>Note (optional)</label><textarea id="cmt"></textarea></div>
      <p class="small muted">Recorded as "Completed by Admin (single sign-off)". You can Reopen it later if needed.</p>`,
    [{ label: 'Cancel' }, { label: 'Complete', cls: 'primary', onClick: async bg => {
      const files = [...($('#files', bg).files || [])];
      for (const f of files) await api.uploadEvidence(t.id, f);
      await api.taskAdminComplete(t.id, $('#dt', bg).value, $('#ref', bg).value, $('#cmt', bg).value);
      toast('Completed and signed off'); reload();
    } }]));
  on('#reopen', () => modal('Reopen task', `
      <p class="small">Use this to correct a mistaken approval. The original approval stays in the history and audit trail.</p>
      <div class="field"><label>Reason (required)</label><textarea id="c"></textarea></div>
      <div class="field"><label>Send it to</label><select id="to">${t.maker ? '<option value="submitted">Awaiting approval (review again)</option>' : ''}<option value="rejected">Returned to the person who did it, for correction</option></select></div>`,
    [{ label: 'Cancel' }, { label: 'Reopen', cls: 'danger', onClick: async bg => { await api.taskReopen(t.id, $('#c', bg).value, $('#to', bg).value); toast('Task reopened'); reload(); } }]));
  on('#approve', () => modal('Approve', `<p>Confirm the filing/evidence is correct and complete.</p><div class="field"><label>Note (optional)</label><textarea id="c"></textarea></div>`,
    [{ label: 'Cancel' }, { label: 'Approve', cls: 'primary', onClick: async bg => { await api.taskReview(t.id, true, $('#c', bg).value); toast('Approved'); reload(); } }]));
  on('#reject', () => modal('Return for correction', `<div class="field"><label>Reason (required)</label><textarea id="c"></textarea></div>`,
    [{ label: 'Cancel' }, { label: 'Return', cls: 'danger', onClick: async bg => { await api.taskReview(t.id, false, $('#c', bg).value); toast('Returned'); reload(); } }]));
  on('#assign', () => {
    const opts = (PROFILES || []).filter(p => p.active && !p.removed_at && p.role !== 'viewer' && (p.depts || [p.department_id]).includes(t.department_id));
    modal('Assign task', `<div class="field"><label>Assign to</label><select id="u"><option value="">— Unassigned —</option>${opts.map(p => `<option value="${p.id}" ${p.id === t.assignee ? 'selected' : ''}>${esc(p.full_name || p.email)}</option>`).join('')}</select></div>`,
      [{ label: 'Cancel' }, { label: 'Save', cls: 'primary', onClick: async bg => { await api.taskAssign(t.id, $('#u', bg).value); toast('Assigned'); reload(); } }]);
  });
  on('#na', () => modal('Mark not applicable', `<div class="field"><label>Reason and legal basis (required)</label><textarea id="c"></textarea></div>`,
    [{ label: 'Cancel' }, { label: 'Save', cls: 'primary', onClick: async bg => { await api.taskMarkNA(t.id, $('#c', bg).value); toast('Saved'); reload(); } }]));
  const fi = $('#file', el); if (fi) fi.onchange = () => fi.files[0] && act(() => api.uploadEvidence(t.id, fi.files[0]));
  on('#addc', () => { const v = $('#cm', el).value.trim(); if (v) act(() => api.addComment(t.id, v)); });
  $$('[data-path]', el).forEach(a => a.onclick = async e => { e.preventDefault(); try { window.open(await api.evidenceUrl(a.dataset.path), '_blank', 'noopener'); } catch (x) { toast(x.message, true); } });
  $$('[data-del]', el).forEach(b => b.onclick = async () => { const ev = E.find(x => x.id === +b.dataset.del); if (ev && await deleteEvidenceDialog(ev)) taskDetail(el, t.id); });
}

// ------------------------------------------------------------ BS calendar
export async function calendar(el, y, m) {
  const tb = toBS(todayAD());
  y = +y || tb.y; m = +m || tb.m;
  if (!CAL[y]) { y = tb.y; m = tb.m; }
  const [T] = await Promise.all([api.tasks(), depts()]);
  const first = toAD(y, m, 1), dow = new Date(first + 'T00:00:00Z').getUTCDay(), n = CAL[y][m - 1];
  const prev = m === 1 ? [y - 1, 12] : [y, m - 1], next = m === 12 ? [y + 1, 1] : [y, m + 1];
  const inMonth = T.filter(t => t.due_bs_year === y && t.due_bs_month === m);
  const cells = [];
  for (let i = 0; i < dow; i++) cells.push('<div class="d off"></div>');
  for (let d = 1; d <= n; d++) {
    const ad = toAD(y, m, d), ev = inMonth.filter(t => t.due_bs_day === d);
    const cls = { done: 'green', overdue: 'red', due30: 'amber', submitted: 'amber' };
    cells.push(`<div class="d ${ad === todayAD() ? 'today' : ''}"><div class="n">${d}<small>${ad.slice(5).replace('-', '/')}</small></div>${ev.map(t => `<a class="ev ${cls[stateOf(t)] || ''}" href="#/task/${t.id}" title="${esc(t.obligation?.title)}">${esc(t.obligation_id)} ${esc(t.obligation?.title)}</a>`).join('')}</div>`);
  }
  el.innerHTML = head(`${MONTHS[m - 1]} ${y}`, `${first} to ${toAD(y, m, n)} · ${inMonth.length} deadlines`,
      `${CAL[prev[0]] ? `<a class="btn" href="#/calendar/${prev[0]}/${prev[1]}">←</a>` : ''}<a class="btn" href="#/calendar">Today</a><a class="btn" href="#/letters">Letter samples</a>${CAL[next[0]] ? `<a class="btn" href="#/calendar/${next[0]}/${next[1]}">→</a>` : ''}`) + `
    <div class="cal">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => `<div class="dh">${d}</div>`).join('')}${cells.join('')}</div>
    <p class="small muted mt">Red = date passed and not confirmed · Amber = due within 30 days or awaiting approval · Green = completed · Blue = upcoming.</p>`;
}

// ------------------------------------------------------------ obligation register
export async function register(el) {
  const [O] = await Promise.all([api.obligations(), depts()]);
  const f = { q: '', area: '', cite: '', src: '', ...qs() };
  const areas = [...new Set(O.map(o => o.area))].sort();
  el.innerHTML = head('Obligation register', `${O.length} obligations (${O.filter(o => !isCompany(o)).length} from laws, ${O.filter(isCompany).length} from company documents) · ${O.filter(o => o.citation_status === 'Verified in text').length} citations verified in the text`, `<button class="btn" id="csv">Export CSV</button>`) + `
    <div class="filters"><input type="search" id="q" placeholder="Search…" value="${esc(f.q)}">
      <select id="area"><option value="">All areas</option>${areas.map(a => `<option ${a === f.area ? 'selected' : ''}>${esc(a)}</option>`).join('')}</select>
      <select id="cite"><option value="">All citations</option><option value="v" ${f.cite === 'v' ? 'selected' : ''}>Verified in text</option><option value="x" ${f.cite === 'x' ? 'selected' : ''}>Verify clause</option></select>
      <select id="src"><option value="">All sources</option><option value="law" ${f.src === 'law' ? 'selected' : ''}>Laws & regulations</option><option value="co" ${f.src === 'co' ? 'selected' : ''}>Company documents</option></select></div><div id="tbl"></div>`;
  const filtered = () => {
    const q = $('#q').value.toLowerCase(), a = $('#area').value, c = $('#cite').value, sr = $('#src').value; setQS({ q: $('#q').value, area: a, cite: c, src: sr });
    return O.filter(o => (!a || o.area === a) && (!sr || (sr === 'co') === isCompany(o)) && (!c || (c === 'v') === (o.citation_status === 'Verified in text')) && (!q || `${o.id} ${o.title} ${o.law_title} ${o.reference} ${o.authority}`.toLowerCase().includes(q)));
  };
  const draw = () => {
    const R = filtered();
    $('#tbl').innerHTML = `<div class="tablewrap"><table><thead><tr><th>ID</th><th>Obligation</th><th>Law & reference</th><th>Deadline rule</th><th>Department</th></tr></thead><tbody>${R.map(o => `<tr class="click" data-href="#/obligation/${o.id}"><td class="nowrap">${esc(o.id)}</td><td><div class="t">${esc(o.title)}</div><div class="s">${esc(o.area)}</div></td><td class="small"><div>${esc(o.law_title)}</div><div class="muted">${esc(o.reference)}${o.pdf_page && o.pdf_page !== '-' ? ' · p.' + esc(o.pdf_page) : ''}</div>${citeBadge(o.citation_status)} ${srcBadge(o)}</td><td class="small">${esc(o.deadline_rule)}</td><td class="small">${esc(deptName(o.department_id))}</td></tr>`).join('')}</tbody></table></div>`;
    $$('[data-href]', el).forEach(r => r.onclick = () => location.hash = r.dataset.href);
  };
  ['q', 'area', 'cite', 'src'].forEach(i => $('#' + i).addEventListener('input', draw));
  $('#csv').onclick = () => downloadFile(`obligation-register-${todayAD()}.csv`, toCSV(filtered(), [
    { label: 'id', key: 'id' }, { label: 'source', get: o => isCompany(o) ? 'Company document' : 'Law / regulation' }, { label: 'area', key: 'area' }, { label: 'title', key: 'title' }, { label: 'law_title', key: 'law_title' }, { label: 'reference', key: 'reference' },
    { label: 'pdf_page', key: 'pdf_page' }, { label: 'citation_status', key: 'citation_status' }, { label: 'authority', key: 'authority' }, { label: 'deadline_rule', key: 'deadline_rule' },
    { label: 'frequency', key: 'frequency' }, { label: 'consequence', key: 'consequence' }, { label: 'department', get: o => deptName(o.department_id) },
    { label: 'evidence_required', key: 'evidence_required' }, { label: 'notes', key: 'notes' }]));
  draw();
}
export async function obligationDetail(el, id) {
  const [O, T] = await Promise.all([api.obligations(), api.tasks(), depts()]);
  const o = O.find(x => x.id === id); if (!o) { el.innerHTML = '<div class="card empty">Not found.</div>'; return; }
  const L = await api.laws(); const law = L.find(l => l.title === o.law_title);
  const mine = T.filter(t => t.obligation_id === id);
  el.innerHTML = head(esc(o.title), `${esc(o.id)} · ${esc(o.area)}`, '<a class="btn back-btn" href="#/register">← Back</a>') + `
    <div class="card"><div class="cite"><b>${esc(o.law_title)}</b>, ${esc(o.reference)}${o.pdf_page && o.pdf_page !== '-' ? ', PDF page ' + esc(o.pdf_page) : ''} ${citeBadge(o.citation_status)} ${srcBadge(o)}</div>
      <dl class="dl mt"><dt>Authority</dt><dd>${esc(o.authority)}</dd><dt>Deadline rule</dt><dd>${esc(o.deadline_rule)}</dd><dt>Frequency</dt><dd>${esc(o.frequency)}</dd>
      <dt>If not done</dt><dd>${esc(o.consequence)}</dd><dt>Department</dt><dd>${esc(deptName(o.department_id))}</dd><dt>Evidence</dt><dd>${esc(o.evidence_required)}</dd>
      ${o.notes ? `<dt>Notes</dt><dd>${esc(o.notes)}</dd>` : ''}${o.event_rule ? `<dt>Event rule</dt><dd>${esc(o.event_rule.event)} ${o.event_rule.offset > 0 ? '+' : ''}${o.event_rule.offset} ${esc(o.event_rule.unit)} · <a href="#/calculator?o=${o.id}">open calculator</a></dd>` : ''}
      <dt>Source</dt><dd>${sourceLine(o, law)}</dd></dl></div>
    <div class="card mt"><h2>Dated tasks</h2>${mine.length ? `<div class="tablewrap"><table><tbody>${mine.map(t => `<tr class="click" data-href="#/task/${t.id}"><td style="width:150px">${dueTxt(t)}</td><td>${esc(t.instance_label)}</td><td>${badge(...STATUS[t.status])}</td></tr>`).join('')}</tbody></table></div>` : '<div class="muted small">Event-based or ongoing – no fixed date. Use the deadline calculator when the event happens.</div>'}</div>${lettersFor(o.id)}`;
  $$('[data-href]', el).forEach(r => r.onclick = () => location.hash = r.dataset.href);
}

// ------------------------------------------------------------ policy coverage
// Every clause of every company policy, bylaw and agreement, and what makes sure it is followed:
// a dated obligation in the register, or the owning department head's quarterly certification (ATT-*).
const KIND = { obligation: ['Dated obligation', 'blue'], standing: ['Quarterly certification', 'green'], not_duty: ['Not a duty', ''] };
export async function coverage(el) {
  const u = api.me();
  const [C, O, T] = await Promise.all([api.policyClauses(), api.obligations(), api.tasks(), depts()]);
  if (!C.length) {
    el.innerHTML = head('Policy coverage', 'Clause-by-clause coverage of company policies, bylaws and agreements') + `<div class="card empty">${api.LIVE ? 'No clause data is loaded yet. Ask the Admin.' : 'The demo has no company documents. Clause coverage is shown only in the live app, after sign-in.'}</div>`;
    return;
  }
  const OB = Object.fromEntries(O.map(o => [o.id, o]));
  const deptOf = c => c.all_staff ? null : c.department_id || OB[c.obligation_id]?.department_id || null;
  const coverTxt = c => c.kind === 'not_duty' ? '<span class="muted small">Definition / description – nothing to do</span>'
    : c.obligation_id === 'ATT-ALL' ? '<span class="small">Staff rule – in every department head\'s quarterly certification (ATT-*)</span>'
    : OB[c.obligation_id] ? `<a href="#/obligation/${esc(c.obligation_id)}" class="small"><b>${esc(c.obligation_id)}</b> · ${esc(OB[c.obligation_id].title.slice(0, 90))}${OB[c.obligation_id].title.length > 90 ? '…' : ''}</a>`
    : `<span class="small" style="color:var(--red)">${esc(c.obligation_id || 'Not covered')}</span>`;
  const isCovered = c => c.kind === 'not_duty' || c.obligation_id === 'ATT-ALL' || !!OB[c.obligation_id];
  const duties = C.filter(c => c.kind !== 'not_duty'), gaps = duties.filter(c => !isCovered(c));
  const docs = [...new Map(C.map(c => [c.doc_key, c.doc_title])).entries()];
  const byDoc = docs.map(([k, t]) => { const r = C.filter(c => c.doc_key === k); const d = r.filter(c => c.kind !== 'not_duty');
    return { k, t, n: r.length, ob: r.filter(c => c.kind === 'obligation').length, st: r.filter(c => c.kind === 'standing').length, nd: r.length - d.length, cov: d.filter(isCovered).length, d: d.length }; });
  // quarterly certifications: the latest open or most recent task per department
  const today = todayAD();
  const att = T.filter(t => /^ATT-/.test(t.obligation_id || '')).sort((x, y) => (x.due_ad || '').localeCompare(y.due_ad || ''));
  const attRows = [...new Set(att.map(t => t.obligation_id))].map(id => { const tt = att.filter(t => t.obligation_id === id);
    return { id, dept: tt[0].department_id, next: tt.find(t => !isDone(t)) || tt[tt.length - 1], done: tt.filter(isDone).length, n: tt.length }; });
  const f = { doc: '', kind: '', dept: '', q: '', ...qs() };
  el.innerHTML = head('Policy coverage', `${C.length} clauses in ${docs.length} company policies, bylaws and agreements · read clause by clause`, `<button class="btn" id="csv">Export CSV</button>`) + `
    <div class="notice ${gaps.length ? 'red' : 'green'}"><span class="nic">${icon(gaps.length ? 'alert' : 'check')}</span>
      <div><b>${gaps.length ? `${gaps.length} duty clause${gaps.length > 1 ? 's are' : ' is'} not covered` : `All ${duties.length} duty clauses are covered`}</b>
      <div class="small">Each duty in a company document is covered by a dated obligation (with its own task and evidence) or by the owning department head's quarterly signed certification, which lists any exceptions. Clauses that only define or describe are marked "Not a duty".</div></div></div>
    <div class="grid g4 mt">
      <div class="card kpi blue" data-k="obligation"><div class="kic">${icon('cal')}</div><div class="lab">Dated obligations</div><div class="val">${C.filter(c => c.kind === 'obligation').length}</div><div class="sub">clauses with a deadline and evidence</div></div>
      <div class="card kpi green" data-k="standing"><div class="kic">${icon('shield')}</div><div class="lab">Standing controls</div><div class="val">${C.filter(c => c.kind === 'standing').length}</div><div class="sub">certified each quarter by the department head</div></div>
      <div class="card kpi" data-k="not_duty"><div class="kic">${icon('doc')}</div><div class="lab">Not a duty</div><div class="val">${C.filter(c => c.kind === 'not_duty').length}</div><div class="sub">definitions, descriptions</div></div>
      <div class="card kpi ${gaps.length ? 'red' : 'green'}"><div class="kic">${icon(gaps.length ? 'alert' : 'check')}</div><div class="lab">Coverage</div><div class="val">${duties.length ? Math.round(100 * (duties.length - gaps.length) / duties.length) : 100}%</div><div class="sub">${duties.length - gaps.length} of ${duties.length} duty clauses</div></div>
    </div>
    ${attRows.length ? `<div class="card mt"><h2>Quarterly certifications</h2><p class="small muted">Within 15 days after each quarter end, each department head signs that every standing control of their department (and the staff rules) was followed, and lists any exceptions. Attach the signed certification as evidence.</p>
      <div class="tablewrap"><table><thead><tr><th>Certification</th><th>Department</th><th>Next / latest</th><th>Status</th><th>Done this year</th></tr></thead><tbody>
      ${attRows.map(r => `<tr class="click" data-href="#/task/${r.next.id}"><td class="nowrap"><b>${esc(r.id)}</b></td><td>${esc(deptName(r.dept))}</td><td>${dueTxt(r.next)}</td><td>${badge(...STATE[stateOf(r.next, today)])}</td><td>${r.done} of ${r.n}</td></tr>`).join('')}
      </tbody></table></div></div>` : ''}
    <div class="card mt"><h2>By document</h2><div class="tablewrap"><table><thead><tr><th>Document</th><th>Clauses</th><th>Dated</th><th>Certified</th><th>Not a duty</th><th style="width:22%">Coverage</th></tr></thead><tbody>
      ${byDoc.map(x => `<tr class="click" data-doc="${esc(x.k)}"><td class="t">${esc(x.t)}</td><td>${x.n}</td><td>${x.ob}</td><td>${x.st}</td><td>${x.nd}</td>
        <td><div class="small">${x.d ? Math.round(100 * x.cov / x.d) : 100}% · ${x.cov}/${x.d}</div><div class="bar"><i style="width:${x.d ? 100 * x.cov / x.d : 100}%;background:var(--green)"></i><i style="width:${x.d ? 100 * (x.d - x.cov) / x.d : 0}%;background:var(--red)"></i></div></td></tr>`).join('')}
    </tbody></table></div></div>
    <div class="card mt"><h2>Clauses</h2>
      <div class="filters"><input type="search" id="q" placeholder="Search clause text or ID…" value="${esc(f.q)}">
        <select id="doc"><option value="">All documents</option>${docs.map(([k, t]) => `<option value="${esc(k)}" ${k === f.doc ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>
        <select id="kind"><option value="">All kinds</option>${Object.entries(KIND).map(([k, [l]]) => `<option value="${k}" ${k === f.kind ? 'selected' : ''}>${l}</option>`).join('')}<option value="gap" ${f.kind === 'gap' ? 'selected' : ''}>Not covered</option></select>
        <select id="dept"><option value="">All departments</option><option value="all" ${f.dept === 'all' ? 'selected' : ''}>Staff rules (everyone)</option>${DEPTS.map(d => `<option value="${d.id}" ${String(d.id) === f.dept ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select></div>
      <div id="cl"></div></div>
    <p class="small muted mt">Clause text comes from the office copies in 02 Company Documents (scanned pages were read by OCR, so check the original before relying on a quotation). The full text of each clause is in compliance-master.xlsx, sheet "Clause coverage". ${['admin', 'viewer'].includes(u.role) ? '' : 'You see the clauses of your departments, the staff rules and the dated obligations.'}</p>`;
  let limit = 200;
  const filtered = () => {
    const q = $('#q').value.toLowerCase(), d = $('#doc').value, k = $('#kind').value, dp = $('#dept').value; setQS({ q: $('#q').value, doc: d, kind: k, dept: dp });
    return C.filter(c => (!d || c.doc_key === d) && (!k || (k === 'gap' ? !isCovered(c) : c.kind === k))
      && (!dp || (dp === 'all' ? c.all_staff : String(deptOf(c)) === dp)) && (!q || `${c.clause_id} ${c.body} ${c.obligation_id || ''}`.toLowerCase().includes(q)));
  };
  const draw = () => {
    const R = filtered();
    $('#cl').innerHTML = `<p class="small muted">${R.length} clause${R.length === 1 ? '' : 's'}</p><div class="tablewrap"><table><thead><tr><th>Clause</th><th>Text (start)</th><th>Kind</th><th>Covered by</th><th>Department</th></tr></thead><tbody>
      ${R.slice(0, limit).map(c => `<tr><td class="nowrap"><b>${esc(c.clause_id)}</b><div class="s">p.${esc(c.page || '-')}</div></td><td class="small" style="max-width:420px">${esc(c.body)}</td><td>${badge(...KIND[c.kind])}</td><td>${coverTxt(c)}</td><td class="small">${c.all_staff ? 'All staff' : esc(deptName(deptOf(c)))}</td></tr>`).join('')}
      </tbody></table></div>${R.length > limit ? `<p class="mt8"><button class="btn" id="more">Show ${Math.min(200, R.length - limit)} more</button></p>` : ''}`;
    const m = $('#more'); if (m) m.onclick = () => { limit += 200; draw(); };
  };
  ['q', 'doc', 'kind', 'dept'].forEach(i => $('#' + i).addEventListener('input', () => { limit = 200; draw(); }));
  $$('[data-doc]', el).forEach(r => r.onclick = () => { $('#doc').value = r.dataset.doc; limit = 200; draw(); $('#cl').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  $$('[data-k]', el).forEach(r => r.onclick = () => { $('#kind').value = r.dataset.k; limit = 200; draw(); $('#cl').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  $$('[data-href]', el).forEach(r => r.onclick = () => location.hash = r.dataset.href);
  $('#csv').onclick = () => downloadFile(`policy-coverage-${todayAD()}.csv`, toCSV(filtered(), [
    { label: 'document', key: 'doc_title' }, { label: 'clause', key: 'clause_id' }, { label: 'page', key: 'page' }, { label: 'kind', get: c => KIND[c.kind][0] },
    { label: 'covered_by', get: c => c.obligation_id || '' }, { label: 'obligation_title', get: c => OB[c.obligation_id]?.title || (c.obligation_id === 'ATT-ALL' ? 'All department heads quarterly certification (staff rules)' : '') },
    { label: 'department', get: c => c.all_staff ? 'All staff' : deptName(deptOf(c)) }, { label: 'text_start', key: 'body' }]));
  draw();
}

// ------------------------------------------------------------ decisions
export async function decisions(el) {
  const [R] = await Promise.all([api.decisions(), depts()]);
  const edit = api.canEditDecisions();
  el.innerHTML = head('Board / AGM / committee decision tracker', 'Expected statutory decisions and every recorded decision with its follow-up action.',
      `<button class="btn" id="csv">Export CSV</button>${edit ? '<button class="btn primary" id="add">Record decision</button>' : ''}`) + `
    <div class="tablewrap"><table><thead><tr><th>Ref</th><th>Meeting</th><th>Agenda / decision</th><th>Legal basis</th><th>Department</th><th>Action deadline</th><th>Status</th></tr></thead><tbody>
    ${R.map(d => `<tr class="${edit ? 'click' : ''}" data-id="${d.id}"><td class="nowrap">${esc(d.ref || '')}</td><td class="small">${esc(d.meeting_type)}${d.meeting_no ? ' #' + esc(d.meeting_no) : ''}<div class="muted">${esc(d.meeting_date_bs || '')}</div></td>
      <td><div class="t">${esc(d.agenda)}</div>${d.decision_text ? `<div class="s">${esc(d.decision_text)}</div>` : ''}</td><td class="small">${esc(d.legal_basis || '')}</td><td class="small">${esc(deptName(d.department_id))}</td>
      <td class="small nowrap">${esc(d.action_deadline_bs || 'Event-based')}<div class="muted">${esc(d.action_deadline_ad || '')}</div></td>
      <td>${badge(d.status, /complete|Filed/.test(d.status) ? 'green' : /Overdue/.test(d.status) ? 'red' : /pending/.test(d.status) ? 'amber' : '')}</td></tr>`).join('')}
    </tbody></table></div>`;
  const form = d => {
    d = d || { meeting_type: 'Board', status: 'Decided - action pending' };
    const statuses = ['Expected - not yet recorded', 'Decided - action pending', 'Action complete', 'Filed with regulator', 'Overdue'];
    return modal(d.id ? 'Edit decision' : 'Record decision', `
      <div class="grid g2"><div class="field"><label>Meeting type</label><select id="mt">${['Board', 'AGM', 'EGM', 'Audit Committee', 'Risk Management Committee', 'AML Committee', 'HR Committee', 'Management'].map(x => `<option ${x === d.meeting_type ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
      <div class="field"><label>Meeting no.</label><input id="mn" value="${esc(d.meeting_no || '')}"></div></div>
      <div class="grid g2"><div class="field"><label>Meeting date (AD)</label><input type="date" id="md" value="${esc(d.meeting_date_ad || '')}"></div>
      <div class="field"><label>Action deadline (AD)</label><input type="date" id="ad" value="${esc(d.action_deadline_ad || '')}"></div></div>
      <div class="field"><label>Agenda / decision required</label><input id="ag" value="${esc(d.agenda || '')}"></div>
      <div class="field"><label>Decision text (from minutes)</label><textarea id="dt">${esc(d.decision_text || '')}</textarea></div>
      <div class="grid g2"><div class="field"><label>Legal basis</label><input id="lb" value="${esc(d.legal_basis || '')}"></div>
      <div class="field"><label>Responsible department</label><select id="dp">${DEPTS.map(x => `<option value="${x.id}" ${x.id === d.department_id ? 'selected' : ''}>${esc(x.name)}</option>`).join('')}</select></div></div>
      <div class="grid g2"><div class="field"><label>Status</label><select id="st">${statuses.map(x => `<option ${x === d.status ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
      <div class="field"><label>Minute reference</label><input id="mr" value="${esc(d.minute_ref || '')}"></div></div>
      <div class="field"><label>Regulatory filing done (ref / date)</label><input id="fr" value="${esc(d.filing_ref || '')}"></div>`,
      [{ label: 'Cancel' }, { label: 'Save', cls: 'primary', onClick: async bg => {
        const v = s => $(s, bg).value.trim() || null;
        if (!v('#ag')) throw new Error('Agenda is required');
        await api.saveDecision({ id: d.id, ref: d.ref, meeting_type: v('#mt'), meeting_no: v('#mn'), meeting_date_ad: v('#md'), meeting_date_bs: v('#md') ? adToBSText(v('#md')) : null,
          action_deadline_ad: v('#ad'), action_deadline_bs: v('#ad') ? adToBSText(v('#ad')) : null, agenda: v('#ag'), decision_text: v('#dt'), legal_basis: v('#lb'),
          department_id: +v('#dp'), status: v('#st'), minute_ref: v('#mr'), filing_ref: v('#fr') });
        toast('Saved'); decisions(el);
      } }]);
  };
  if (edit) { $('#add').onclick = () => form(); $$('tr[data-id]', el).forEach(r => r.onclick = () => form(R.find(x => String(x.id) === r.dataset.id))); }
  $('#csv').onclick = () => downloadFile(`decisions-${todayAD()}.csv`, toCSV(R, ['ref', 'meeting_type', 'meeting_no', 'meeting_date_bs', 'meeting_date_ad', 'agenda', 'decision_text', 'legal_basis', 'action_deadline_bs', 'action_deadline_ad', 'status', 'filing_ref', 'minute_ref'].map(k => ({ label: k, key: k }))
    .concat([{ label: 'department', get: d => deptName(d.department_id) }])));
}

// ------------------------------------------------------------ deadline calculator
export async function calculator(el) {
  const O = (await api.obligations()).filter(o => o.event_rule);
  const pre = qs().o || '';
  const tb = toBS(todayAD());
  const ySel = (id, v) => `<select id="${id}">${Object.keys(CAL).map(y => `<option ${+y === v ? 'selected' : ''}>${y}</option>`).join('')}</select>`;
  const mSel = (id, v) => `<select id="${id}">${MONTHS.map((n, i) => `<option value="${i + 1}" ${i + 1 === v ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
  el.innerHTML = head('Event-based deadline calculator', 'Pick the rule, enter the date of the event (in BS or AD) and get the legal deadline with its citation.') + `
    <div class="grid g2">
      <div class="card">
        <div class="field"><label>Rule</label><select id="rule"><option value="">Custom: add days / months</option>${O.map(o => `<option value="${o.id}" ${o.id === pre ? 'selected' : ''}>${esc(o.id)} – ${esc(o.title.slice(0, 80))}</option>`).join('')}</select></div>
        <div id="evlab" class="small muted" style="margin-bottom:8px"></div>
        <label>Event date (BS)</label><div class="row" style="margin-bottom:10px">${ySel('y', tb.y)}${mSel('m', tb.m)}<input id="d" type="number" min="1" max="32" value="${tb.d}" style="width:70px"><span class="small muted">or AD</span><input type="date" id="ad" value="${todayAD()}"></div>
        <div class="row" id="custom"><div class="field"><label>Add</label><input id="n" type="number" value="15" style="width:90px"></div><div class="field"><label>Unit</label><select id="unit"><option value="days">days</option><option value="months">BS months</option></select></div></div>
        <button class="btn primary" id="go">Calculate</button>
      </div>
      <div class="card" id="out"><div class="empty">The deadline will appear here.</div></div>
    </div>`;
  const syncAD = () => { try { $('#ad').value = toAD(+$('#y').value, +$('#m').value, +$('#d').value); } catch { } };
  const syncBS = () => { const b = toBS($('#ad').value); if (b) { $('#y').value = b.y; $('#m').value = b.m; $('#d').value = b.d; } };
  ['y', 'm', 'd'].forEach(i => $('#' + i).addEventListener('change', syncAD)); $('#ad').addEventListener('change', syncBS);
  const showRule = () => { const o = O.find(x => x.id === $('#rule').value); $('#custom').style.display = o ? 'none' : ''; $('#evlab').textContent = o ? `Event: ${o.event_rule.event} · ${o.event_rule.offset > 0 ? '+' : ''}${o.event_rule.offset} ${o.event_rule.unit}` : ''; };
  $('#rule').onchange = showRule; showRule();
  $('#go').onclick = () => {
    const o = O.find(x => x.id === $('#rule').value);
    const b = { y: +$('#y').value, m: +$('#m').value, d: Math.min(+$('#d').value, CAL[+$('#y').value][+$('#m').value - 1]) };
    const unit = o ? o.event_rule.unit : $('#unit').value, n = o ? o.event_rule.offset : +$('#n').value;
    let res;
    try { res = unit === 'months' ? addMonthsBS(b, n) : toBS(addDaysAD(toAD(b.y, b.m, b.d), n)); } catch (e) { return toast(e.message, true); }
    if (!res || !CAL[res.y]) return toast('Result outside the loaded BS calendar', true);
    const ad = toAD(res.y, res.m, res.d), left = daysBetween(todayAD(), ad);
    const wd = new Date(ad + 'T00:00:00Z').toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' });
    $('#out').innerHTML = `<div class="small muted">Deadline</div><div style="font-size:26px;font-weight:650">${fmtBS(res)}</div><div>${ad} · ${wd}</div>
      <div class="mt8">${left < 0 ? badge(-left + ' days ago', 'red') : badge('in ' + left + ' days', left <= 30 ? 'amber' : 'blue')}</div>
      <div class="small mt">${fmtBS(b)} ${n >= 0 ? '+' : '−'} ${Math.abs(n)} ${unit === 'months' ? 'BS months' : 'days'}</div>
      ${o ? `<div class="cite mt"><b>${esc(o.law_title)}</b>, ${esc(o.reference)} ${citeBadge(o.citation_status)}<div class="small mt8">${esc(o.deadline_rule)}</div></div>` : ''}
      ${new Date(ad + 'T00:00:00Z').getUTCDay() === 6 ? '<p class="small mt" style="color:var(--amber)">Falls on Saturday (public holiday). Treat the previous working day as the safe deadline unless the law says otherwise.</p>' : ''}`;
  };
  if (pre) $('#go').click();
}

// ------------------------------------------------------------ Ask Compliance
// In-app AI answers need an Anthropic API key in Supabase. Off for now: Claude desktop (with the law folder) is used instead.
const AI_ANSWERS = false;
const PORTALS = 'sebon.gov.np, nepalstock.com, cdsc.com.np, nrb.org.np/fiu, ird.gov.np, lawcommission.gov.np, ocr.gov.np, dol.gov.np, ssf.gov.np';
// small, safe Markdown → HTML for Claude's answers (escape first, then add formatting)
function mdToHtml(md) {
  const inline = t => esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
    .replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2" target="_blank" rel="noopener">$2</a>');
  const out = []; let list = null;
  const close = () => { if (list) { out.push(`</${list}>`); list = null; } };
  for (const raw of (md || '').split('\n')) {
    const line = raw.trimEnd(); let m;
    if ((m = line.match(/^#{1,4}\s+(.*)/))) { close(); out.push(`<h3>${inline(m[1])}</h3>`); }
    else if ((m = line.match(/^\s*[-*•]\s+(.*)/))) { if (list !== 'ul') { close(); out.push('<ul>'); list = 'ul'; } out.push(`<li>${inline(m[1])}</li>`); }
    else if ((m = line.match(/^\s*\d+[.)]\s+(.*)/))) { if (list !== 'ol') { close(); out.push('<ol>'); list = 'ol'; } out.push(`<li>${inline(m[1])}</li>`); }
    else if (/^\s*\|/.test(line)) { close(); if (!/^\s*\|[\s:|-]+\|\s*$/.test(line)) out.push(`<div class="mdrow">${line.split('|').slice(1, -1).map(c => `<span>${inline(c.trim())}</span>`).join('')}</div>`); }
    else if (!line.trim()) { close(); }
    else { close(); out.push(`<p>${inline(line)}</p>`); }
  }
  close(); return out.join('');
}

export async function ask(el) {
  if (!api.isAdmin()) {
    el.innerHTML = head('Ask Compliance', '') + '<div class="card empty">Ask Compliance is available to the Admin only. For a compliance question, please ask the Compliance Officer.</div>';
    return;
  }
  el.innerHTML = head('Ask Compliance', AI_ANSWERS ? 'Admin only. Claude answers from the company law database first, then from official regulator websites only – with exact Act, section/rule/clause and page.' : 'Admin only. Searches the company law database and compliance register, with exact Act, section/rule/clause and page. For a written answer, send the question to Claude.') + `
    <div class="card"><div class="ask-box"><input id="q" placeholder="Search in English or Nepali, e.g.  TTR filing kaile garne?  ·  margin call notice period  ·  वार्षिक साधारण सभा कहिले" value="${esc(qs().q || '')}"><button class="btn primary" id="go">${icon('ask')}Ask</button></div>
    <p class="small muted mt8">${AI_ANSWERS ? "Ask a full question. You get (1) the checked answer from the compliance register, (2) Claude's answer with citations, and (3) the matching law provisions to verify." : 'Type a question or key words (English, Roman Nepali or Nepali). You get the checked answer from the compliance register and the matching law provisions with page numbers.'}</p></div>
    <div class="grid g3 mt" style="grid-template-columns:2fr 1fr">
      <div>${AI_ANSWERS ? `<div class="card" id="ai"><h2>Claude's answer</h2><div class="empty">Type a question and press Ask.</div></div>` : `<div class="card" id="ai"><h2>Ask Claude</h2><p class="small">For a written answer, open the <b>Claude desktop app</b> on the office PC. It can read the law folder (01 Applicable Laws) directly through the <b>Citizens Compliance connector</b>: ask your question there and ask for citations.</p>
        <p class="small">Or press the button after searching: it copies your question plus the matching provisions below, opens Claude, and you paste (Ctrl+V).</p>
        <button class="btn primary" id="claude" disabled>Copy question pack & open Claude</button></div>`}
        <div class="card mt" id="res"><h2>Law provisions</h2><div class="empty">Matching provisions with exact citations appear here.</div></div></div>
      <div><div class="card"><h2>From the compliance register</h2><div id="obl" class="small muted">—</div></div>
        ${AI_ANSWERS ? `<div class="card mt"><h2>Other ways</h2><p class="small">Copy the question and the matching provisions, and paste them into the Claude desktop app (the <b>Citizens Compliance connector</b> on the office PC searches the law folder directly).</p>
        <button class="btn" id="claude" disabled>Copy question pack & open Claude</button></div>` : ''}</div></div>`;
  let last = [];
  const showAI = async q => {
    const box = $('#ai'); const steps = [];
    box.innerHTML = `<h2>Claude's answer</h2><div class="ai-wait"><span class="spin"></span> <span id="aiStatus">Starting…</span></div><ol class="ai-steps small muted" id="aiSteps"></ol>`;
    try {
      await api.askClaude(q, ev => {
        if (ev.type === 'status') { steps.push(ev.text); const st = $('#aiStatus'); if (st) st.textContent = ev.text; const ol = $('#aiSteps'); if (ol) ol.innerHTML = steps.slice(0, -1).map(t => `<li>${esc(t)}</li>`).join(''); }
        else if (ev.type === 'answer') {
          box.innerHTML = `<h2>Claude's answer</h2><div class="md">${mdToHtml(ev.text)}</div>
            ${ev.web?.length ? `<div class="small mt8"><b>Official websites used:</b><ul>${ev.web.slice(0, 10).map(w => `<li><a href="${esc(w.url)}" target="_blank" rel="noopener">${esc(w.title)}</a></li>`).join('')}</ul></div>` : ''}
            <p class="small muted mt8">AI answer (${esc(ev.model || '')}, ${ev.seconds}s). Check each citation on the PDF page before relying on it; "verify clause" means the number could not be confirmed.</p>
            <details class="small muted"><summary>How Claude researched this (${steps.length} steps)</summary><ol>${steps.map(t => `<li>${esc(t)}</li>`).join('')}</ol></details>`;
        } else if (ev.type === 'error') {
          box.innerHTML = `<h2>Claude's answer</h2><div class="empty" style="text-align:left">${esc(ev.text)}${ev.code === 'no_key' ? '<br><br>Until then, use the register answer and law provisions on this page, or “Copy question pack & open Claude”.' : ''}</div>`;
        }
      });
    } catch (e) { box.innerHTML = `<h2>Claude's answer</h2><div class="empty">${esc(e.message)}</div>`; }
  };
  const go = async () => {
    const q = $('#q').value.trim(); if (!q) return; setQS({ q });
    $('#res').innerHTML = '<h2>Law provisions</h2><div class="empty">Searching…</div>';
    if (!AI_ANSWERS) { /* Claude desktop route: card stays as is */ } else if (api.LIVE) showAI(q); else $('#ai').innerHTML = `<h2>Claude's answer</h2><div class="empty">AI answers work in the live system only (this is practice mode).</div>`;
    let terms = [];
    try { const r = await api.searchLaws(q, 25); last = r.hits; terms = r.terms; } catch (e) { $('#res').innerHTML = `<h2>Law provisions</h2><div class="empty">${esc(e.message)}</div>`; return; }
    $('#claude').disabled = false;
    $('#res').innerHTML = `<h2>Law provisions</h2><p class="small muted">Searched for: ${terms.map(t => `<span class="b">${esc(t)}</span>`).join(' ')}</p>` + (last.length ? `<p class="small" style="color:var(--amber)">Section/clause labels are generated automatically from the law text (some laws are OCR'd). Confirm the number on the PDF page before quoting it.</p>` + last.map(h => `<div class="hit"><div class="c">${esc(h.citation)}</div>
      <div class="small muted">${h.source_url ? `<a href="${esc(h.source_url)}" target="_blank" rel="noopener">Official source</a> · ` : ''}Office copy: 01 Applicable Laws\\${esc(h.file_path || '')}${h.page ? ', page ' + h.page : ''}${h.matched ? ` · matches ${h.matched}/${terms.length} terms` : ''}</div>
      <div class="snip">${esc(h.snippet).replace(/&lt;&lt;/g, '<mark>').replace(/&gt;&gt;/g, '</mark>')}</div></div>`).join('')
      : `<div class="empty">No provision in the local database matches. Claude's answer above also searches the official portals (${PORTALS}).</div>`);
    const O = await api.obligations(); const T = terms.filter(t => !/[\u0900-\u097F]/.test(t)).map(t => t.toLowerCase());
    const scored = O.map(o => { const hay = `${o.id} ${o.title} ${o.law_title} ${o.reference} ${o.area} ${o.notes || ''}`.toLowerCase(); return { o, n: T.filter(t => hay.includes(t)).length }; })
      .filter(x => x.n).sort((a, b) => b.n - a.n).slice(0, 6);
    $('#obl').innerHTML = scored.length ? scored.map(({ o }) => `<div class="regans"><a href="#/obligation/${o.id}"><b>${esc(o.id)}</b></a> ${esc(o.title)}
      <div class="mt8"><b>Deadline:</b> ${esc(o.deadline_rule || '—')}${o.frequency ? ` · ${esc(o.frequency)}` : ''}</div>
      <div><b>Legal basis:</b> ${esc(o.law_title || '')}${o.reference ? ', ' + esc(o.reference) : ''}${o.pdf_page ? ', p.' + esc(o.pdf_page) : ''} ${o.citation_status && /verify/i.test(o.citation_status) ? badge('verify clause', 'amber') : ''}</div></div>`).join('') : 'No matching obligation in the register.';
  };
  $('#go').onclick = go; $('#q').addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
  $('#claude').onclick = async () => {
    const q = $('#q').value.trim();
    const pack = `I am the Compliance Officer of Citizens Share Broker Ltd (Nepal). Question: ${q}

Search the Citizens Compliance connector (law folder) first. Use the provisions below, citing the exact Act/Regulation/Directive, section/rule/clause number and page for every statement. If a number is uncertain (OCR text), say "verify clause". If these provisions are not enough, search only official sources (${PORTALS}) and give the circular/notice number and date. Do not guess section numbers.

${last.slice(0, 10).map((h, i) => `[${i + 1}] ${h.citation}\nSource: ${h.source_url || h.file_path}\n${h.snippet.replace(/<<|>>/g, '')}`).join('\n\n')}`;
    try { await navigator.clipboard.writeText(pack); toast('Question pack copied – paste it into Claude'); } catch { await modal('Copy this into Claude', `<textarea style="min-height:300px">${esc(pack)}</textarea>`); }
    window.open('https://claude.ai/new', '_blank', 'noopener');
  };
  if (qs().q) go();
}

// ------------------------------------------------------------ law library
export async function lawsPage(el) {
  const L = await api.laws();
  const cats = [...new Set(L.map(l => l.category))];
  el.innerHTML = head('Law library', `${L.length} official documents downloaded from regulator and government websites.`) + `
    <div class="filters"><input type="search" id="q" placeholder="Search law name…"><select id="pr"><option value="">All priorities</option>${['Critical', 'High', 'Conditional', 'Medium', 'Watch', 'Low', 'Reference'].map(p => `<option>${p}</option>`).join('')}</select></div><div id="lst"></div>`;
  const pc = { Critical: 'red', High: 'amber', Conditional: 'blue', Watch: 'blue', Medium: '', Low: '', Reference: '' };
  const draw = () => {
    const q = $('#q').value.toLowerCase(), p = $('#pr').value;
    $('#lst').innerHTML = cats.map(c => {
      const R = L.filter(l => l.category === c && (!p || l.priority === p) && (!q || l.title.toLowerCase().includes(q)));
      return R.length ? `<div class="card mt"><h2>${esc(c)}</h2><div class="tablewrap"><table><tbody>${R.map(l => `<tr><td><div class="t">${esc(l.title)}</div><div class="s">${esc(l.authority || '')} · ${esc(l.version || '')} · ${esc(l.text_status || '')}</div></td><td>${badge(l.priority || '', pc[l.priority] || '')}</td><td class="nowrap">${l.source_url ? `<a href="${esc(l.source_url)}" target="_blank" rel="noopener">Official source</a>` : ''}</td></tr>`).join('')}</tbody></table></div></div>` : '';
    }).join('') || '<div class="card empty">No match.</div>';
  };
  $('#q').oninput = draw; $('#pr').onchange = draw; draw();
}
