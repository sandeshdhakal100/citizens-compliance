// Evidence register: every attachment and evidence reference in one place (RLS limits rows to what the user may see).
import * as api from './api.js?v=20261130114103';
import { esc, toast, badge, STATUS, downloadFile, toCSV, makeZip, icon, modal, $, $$ } from './ui.js?v=20261130114103';
import { adToBSText, todayAD } from './bs.js?v=20261130114103';

// Admin: ask for a reason, then delete the file. Returns true when deleted.
export async function deleteEvidenceDialog(e) {
  const ok = await modal('Delete evidence file', `<p>Delete <b>${esc(e.file_name)}</b>? The file is removed permanently. The deletion, with your reason, is kept in the task history and the audit trail.</p>
    <div class="field"><label>Reason (required)</label><textarea id="why" placeholder="e.g. Wrong file attached – correct file uploaded separately"></textarea></div>`,
    [{ label: 'Cancel', value: false }, { label: 'Delete file', cls: 'danger-solid', value: true, onClick: async bg => { await api.deleteEvidence(e, bg.querySelector('#why').value); } }]);
  if (ok) toast('Evidence file deleted');
  return !!ok;
}

const qs = () => Object.fromEntries(new URLSearchParams((location.hash.split('?')[1]) || ''));
const setQS = o => { const base = location.hash.split('?')[0]; const p = new URLSearchParams(Object.entries(o).filter(([, v]) => v)); history.replaceState(null, '', base + (p.toString() ? '?' + p : '')); };
const head = (t, s, a = '') => `<div class="pagehead"><div><h1>${t}</h1>${s ? `<p>${s}</p>` : ''}</div><div class="actions">${a}</div></div>`;
const cleanName = s => String(s || '').replace(/[\\/:*?"<>|]+/g, '_').trim().slice(0, 80);

export async function evidenceRegister(el) {
  const [E, T, D, P] = await Promise.all([api.evidenceAll(), api.tasks(), api.departments(), api.profiles().catch(() => [])]);
  const deptName = id => D.find(d => d.id === id)?.name || '—';
  const personName = id => P.find(p => p.id === id)?.full_name || (id ? 'User' : '—');
  const f = { tab: 'files', q: '', dept: '', month: '', ...qs() };
  const done = T.filter(t => (t.evidence_ref || '').trim() || ['approved', 'submitted'].includes(t.status));
  const months = [...new Set(E.map(e => (e.uploaded_at || '').slice(0, 7)).filter(Boolean))].sort().reverse();

  el.innerHTML = head('Evidence register', 'Every attachment and evidence reference in one place. You see evidence for the tasks you are allowed to see.',
      `<button class="btn" id="csv">Export CSV</button>${api.LIVE ? '<button class="btn primary" id="zip">Download files as ZIP</button>' : ''}`) + `
    <div class="row" style="margin-bottom:12px">
      <button class="btn ${f.tab === 'files' ? 'primary' : ''}" data-tab="files">Files (${E.length})</button>
      <button class="btn ${f.tab === 'refs' ? 'primary' : ''}" data-tab="refs">Evidence references (${done.length})</button></div>
    <div class="filters"><input type="search" id="q" placeholder="Search file, obligation, reference…" value="${esc(f.q)}">
      <select id="dept"><option value="">All departments</option>${D.map(d => `<option value="${d.id}" ${+f.dept === d.id ? 'selected' : ''}>${esc(d.name)}</option>`).join('')}</select>
      ${f.tab === 'files' ? `<select id="month"><option value="">All upload months</option>${months.map(m => `<option ${m === f.month ? 'selected' : ''}>${m}</option>`).join('')}</select>` : ''}
    </div><div id="tbl"></div><div id="zprog" class="small muted mt8"></div>`;

  const fileRows = () => {
    const q = $('#q').value.toLowerCase(), d = $('#dept').value, m = $('#month')?.value || '';
    return E.filter(e => (!d || e.task?.department_id === +d) && (!m || (e.uploaded_at || '').startsWith(m)) &&
      (!q || `${e.file_name} ${e.task?.obligation_id} ${e.task?.obligation?.title} ${e.task?.instance_label} ${e.task?.evidence_ref}`.toLowerCase().includes(q)));
  };
  const refRows = () => {
    const q = $('#q').value.toLowerCase(), d = $('#dept').value;
    return done.filter(t => (!d || t.department_id === +d) && (!q || `${t.obligation_id} ${t.obligation?.title} ${t.instance_label} ${t.evidence_ref}`.toLowerCase().includes(q)));
  };

  const draw = () => {
    setQS({ tab: f.tab, q: $('#q').value, dept: $('#dept').value, month: $('#month')?.value || '' });
    if (f.tab === 'files') {
      const R = fileRows();
      $('#tbl').innerHTML = R.length ? `<div class="tablewrap"><table><thead><tr><th>File</th><th>Task</th><th>Department</th><th>Uploaded</th><th>Task status</th>${api.isAdmin() ? '<th></th>' : ''}</tr></thead><tbody>${R.map(e => `
        <tr><td>${icon('doc')} <a href="#" data-path="${esc(e.storage_path)}">${esc(e.file_name)}</a><div class="s" title="SHA-256 fingerprint">#${esc((e.sha256 || '').slice(0, 16))}</div></td>
        <td><a href="#/task/${e.task_id}">${esc(e.task?.obligation_id || '')} · ${esc(e.task?.instance_label || '')}</a><div class="s">${esc(e.task?.obligation?.title || '')}</div></td>
        <td class="small">${esc(deptName(e.task?.department_id))}</td>
        <td class="small nowrap">${new Date(e.uploaded_at).toLocaleString()}<div class="s">${esc(personName(e.uploaded_by))}</div></td>
        <td>${e.task ? badge(...STATUS[e.task.status]) : ''}</td>${api.isAdmin() ? `<td class="nowrap"><button class="btn sm danger" data-del="${e.id}" title="Delete this file (Admin)">Delete</button></td>` : ''}</tr>`).join('')}</tbody></table></div>`
        : '<div class="card empty">No evidence files yet. Files are attached on each task page (Upload evidence / Complete &amp; sign off).</div>';
    } else {
      const R = refRows();
      $('#tbl').innerHTML = R.length ? `<div class="tablewrap"><table><thead><tr><th>Task</th><th>Department</th><th>Completed on</th><th>Evidence reference</th><th>Files</th><th>Status</th></tr></thead><tbody>${R.map(t => {
        const n = E.filter(e => e.task_id === t.id).length;
        return `<tr class="click" data-href="#/task/${t.id}"><td><div class="t">${esc(t.obligation_id)} · ${esc(t.instance_label)}</div><div class="s">${esc(t.obligation?.title || '')}</div></td>
        <td class="small">${esc(deptName(t.department_id))}</td><td class="small nowrap">${t.completed_on ? esc(t.completed_on) + '<div class="s">' + adToBSText(t.completed_on) + '</div>' : '—'}</td>
        <td>${esc(t.evidence_ref || '—')}</td><td>${n ? badge(n + ' file' + (n > 1 ? 's' : ''), 'teal') : badge('none', (t.evidence_ref || '').trim() ? '' : 'amber')}</td><td>${badge(...STATUS[t.status])}</td></tr>`;
      }).join('')}</tbody></table></div>` : '<div class="card empty">No completed or submitted tasks yet.</div>';
    }
    $$('[data-href]', el).forEach(r => r.onclick = () => location.hash = r.dataset.href);
    $$('[data-path]', el).forEach(a => a.onclick = async ev => { ev.preventDefault(); try { window.open(await api.evidenceUrl(a.dataset.path), '_blank', 'noopener'); } catch (x) { toast(x.message, true); } });
    $$('[data-del]', el).forEach(b => b.onclick = async ev => { ev.stopPropagation(); const e = E.find(x => x.id === +b.dataset.del); if (e && await deleteEvidenceDialog(e)) evidenceRegister(el); });
  };

  $$('[data-tab]', el).forEach(b => b.onclick = () => { f.tab = b.dataset.tab; setQS({ tab: f.tab }); evidenceRegister(el); });
  ['q', 'dept', 'month'].forEach(i => { const x = $('#' + i); if (x) x.addEventListener('input', draw); });

  $('#csv').onclick = () => f.tab === 'files'
    ? downloadFile(`evidence-files-${todayAD()}.csv`, toCSV(fileRows(), [
        { label: 'File name', key: 'file_name' }, { label: 'Obligation ID', get: e => e.task?.obligation_id }, { label: 'Obligation', get: e => e.task?.obligation?.title },
        { label: 'Instance', get: e => e.task?.instance_label }, { label: 'Department', get: e => deptName(e.task?.department_id) },
        { label: 'Uploaded at', key: 'uploaded_at' }, { label: 'Uploaded by', get: e => personName(e.uploaded_by) }, { label: 'SHA-256', key: 'sha256' },
        { label: 'Task status', get: e => e.task ? STATUS[e.task.status][0] : '' }, { label: 'Evidence reference', get: e => e.task?.evidence_ref },
        { label: 'Task link', get: e => location.origin + location.pathname + '#/task/' + e.task_id }]))
    : downloadFile(`evidence-references-${todayAD()}.csv`, toCSV(refRows(), [
        { label: 'Obligation ID', key: 'obligation_id' }, { label: 'Obligation', get: t => t.obligation?.title }, { label: 'Instance', key: 'instance_label' },
        { label: 'Department', get: t => deptName(t.department_id) }, { label: 'Completed on (AD)', key: 'completed_on' },
        { label: 'Completed on (BS)', get: t => t.completed_on ? adToBSText(t.completed_on) : '' }, { label: 'Evidence reference', key: 'evidence_ref' },
        { label: 'Files attached', get: t => E.filter(e => e.task_id === t.id).length }, { label: 'Status', get: t => STATUS[t.status][0] },
        { label: 'Maker', get: t => personName(t.maker) }, { label: 'Checker', get: t => personName(t.checker) }]));

  const z = $('#zip'); if (z) z.onclick = async () => {
    const R = fileRows(); if (!R.length) return toast('No files in this list', true);
    if (R.length > 300 && !confirm(`Download ${R.length} files? This may take a while.`)) return;
    z.disabled = true; const files = [], used = new Set();
    try {
      for (let i = 0; i < R.length; i++) {
        const e = R[i]; $('#zprog').textContent = `Downloading ${i + 1} / ${R.length}: ${e.file_name}`;
        const blob = await api.evidenceBlob(e.storage_path);
        let name = `${cleanName(deptName(e.task?.department_id))}/${cleanName((e.task?.obligation_id || '') + ' ' + (e.task?.instance_label || ''))}/${cleanName(e.file_name)}`;
        let k = 2; const base = name; while (used.has(name)) name = base.replace(/(\.[^./]+)?$/, m => ` (${k++})${m}`); used.add(name);
        files.push({ name, data: new Uint8Array(await blob.arrayBuffer()), e });
      }
      const list = toCSV(files, [{ label: 'File in ZIP', key: 'name' }, { label: 'SHA-256', get: x => x.e.sha256 }, { label: 'Uploaded at', get: x => x.e.uploaded_at },
        { label: 'Uploaded by', get: x => personName(x.e.uploaded_by) }, { label: 'Task status', get: x => x.e.task ? STATUS[x.e.task.status][0] : '' }]);
      files.push({ name: '_evidence-list.csv', data: new TextEncoder().encode('﻿' + list) });
      downloadFile(`evidence-${todayAD()}.zip`, makeZip(files), 'application/zip');
      $('#zprog').textContent = `ZIP ready: ${R.length} files + _evidence-list.csv`;
    } catch (x) { toast(x.message, true); $('#zprog').textContent = 'Stopped: ' + x.message; }
    z.disabled = false;
  };
  draw();
}
