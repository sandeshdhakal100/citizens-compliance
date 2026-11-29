// Daily checklist: daily obligations to be ticked "Done" before the end of each working day.
import * as api from './api.js?v=20261129184038';
import { esc, toast, modal, badge, $, $$ } from './ui.js?v=20261129184038';
import { adToBSText, todayAD, addDaysAD } from './bs.js?v=20261129184038';

const head = (t, s, a = '') => `<div class="pagehead"><div><h1>${t}</h1>${s ? `<p>${s}</p>` : ''}</div><div class="actions">${a}</div></div>`;
const isSaturday = ad => new Date(ad + 'T00:00:00Z').getUTCDay() === 6;   // public holiday in Nepal
const DAILY_START = '2026-11-29';   // 13 Mangsir 2083: checklist went live - earlier days are not counted as missed
const weekday = ad => new Date(ad + 'T00:00:00Z').toLocaleDateString('en-GB', { weekday: 'long', timeZone: 'UTC' });
const localDate = iso => { const d = new Date(iso); return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString().slice(0, 10); };

// number of today's open daily items (for the menu badge and dashboard)
export async function dailyOpenCount() {
  const t = todayAD(); if (isSaturday(t)) return 0;
  const [items, checks] = await Promise.all([api.dailyItems(), api.dailyChecks(t, t)]);
  return items.filter(o => !checks.some(c => c.obligation_id === o.id)).length;
}

export async function dailyChecklist(el, dateArg) {
  const today = todayAD();
  const date = /^\d{4}-\d{2}-\d{2}$/.test(dateArg || '') && dateArg <= today ? dateArg : today;
  const from = addDaysAD(date, -10);
  const [items, checks, D, P] = await Promise.all([api.dailyItems(), api.dailyChecks(from, today), api.departments(), api.profiles().catch(() => [])]);
  const dn = id => D.find(d => d.id === id)?.name || '—';
  const pn = id => P.find(p => p.id === id)?.full_name || 'User';
  const me = api.me();
  const done = (oid, d) => checks.find(c => c.obligation_id === oid && c.check_date === d);
  const dayChecks = items.map(o => ({ o, c: done(o.id, date) }));
  const nDone = dayChecks.filter(x => x.c).length;
  // missed: last 7 working days before the shown date (not Saturdays)
  const missed = [];
  for (let k = 1, seen = 0; seen < 7 && k < 11; k++) {
    const d = addDaysAD(date, -k); if (d < DAILY_START) break; if (isSaturday(d)) continue; seen++;
    items.forEach(o => { if (!done(o.id, d)) missed.push({ o, d }); });
  }
  const isToday = date === today;
  el.innerHTML = head('Daily checklist', `${weekday(date)}, <b>${adToBSText(date)}</b> · ${date}${isToday ? ' (today)' : ''} — tick each duty <b>Done</b> before the end of the day.`,
      `<a class="btn" href="#/daily/${addDaysAD(date, -1)}">← Previous day</a>${isToday ? '' : `<a class="btn" href="#/daily">Today</a><a class="btn" href="#/daily/${addDaysAD(date, 1)}">Next day →</a>`}`) + `
    ${isSaturday(date) ? '<div class="card small">Saturday is a public holiday – no daily checks are required. You can still record anything done.</div>' : ''}
    <div class="grid g4 mt" style="margin-bottom:16px">
      <div class="card kpi ${nDone === items.length ? 'green' : 'amber'}"><div class="lab">Done ${isToday ? 'today' : 'on this day'}</div><div class="val">${nDone} / ${items.length}</div><div class="sub">${items.length - nDone ? (items.length - nDone) + ' still open' : 'all done'}</div></div>
      <div class="card kpi ${missed.length ? 'red' : 'green'}"><div class="lab">Missed in last 7 working days</div><div class="val">${missed.length}</div><div class="sub">see list below</div></div>
    </div>
    ${items.length ? `<div class="tablewrap"><table><thead><tr><th style="width:110px">Status</th><th>Daily duty</th><th>Legal basis</th><th>Department</th><th style="width:220px"></th></tr></thead><tbody>
    ${dayChecks.map(({ o, c }) => {
      const late = c && localDate(c.done_at) > c.check_date;
      const canUndo = c && c.done_by === me.id && localDate(c.done_at) === today;
      return `<tr><td>${c ? badge(late ? 'Done (late)' : 'Done', late ? 'amber' : 'green') : badge(isSaturday(date) ? 'Holiday' : 'Open', isSaturday(date) ? '' : 'red')}</td>
        <td><div class="t">${esc(o.title)}</div><div class="s">${esc(o.id)}${c ? ` · ${esc(pn(c.done_by))} at ${new Date(c.done_at).toLocaleString()}${c.note ? ' · “' + esc(c.note) + '”' : ''}` : ''}</div></td>
        <td class="small">${esc(o.law_title || '')}<div class="muted">${esc(o.reference || '')}</div></td>
        <td class="small">${esc(dn(o.department_id))}</td>
        <td class="nowrap">${!c && api.canTickDaily(o) ? `<button class="btn primary sm" data-done="${o.id}" data-date="${date}">Mark done</button>` : ''}${canUndo ? `<button class="btn sm" data-undo="${c.id}">Undo</button>` : ''}</td></tr>`;
    }).join('')}</tbody></table></div>` : '<div class="card empty">No daily duties for your department.</div>'}
    <div class="card mt"><h2>Missed in the last 7 working days</h2>
      ${missed.length ? `<div class="tablewrap"><table><tbody>${missed.map(({ o, d }) => `<tr><td class="nowrap" style="width:170px"><b>${adToBSText(d)}</b><div class="s">${d} · ${weekday(d)}</div></td>
        <td><div class="t">${esc(o.title)}</div><div class="s">${esc(o.id)} · ${esc(dn(o.department_id))}</div></td>
        <td class="nowrap" style="width:200px">${api.canTickDaily(o) ? `<button class="btn sm" data-done="${o.id}" data-date="${d}">Record as done (late)</button>` : ''}</td></tr>`).join('')}</tbody></table></div>`
        : '<div class="muted small">Nothing missed. Well done.</div>'}
      <p class="small muted mt8">Late entries are allowed for up to 30 days and are shown as “Done (late)”. Every tick is recorded in the audit trail.</p></div>`;

  $$('[data-done]', el).forEach(b => b.onclick = () => {
    const o = items.find(x => x.id === b.dataset.done), d = b.dataset.date;
    modal(d === today ? 'Mark done' : `Record as done for ${adToBSText(d)}`, `<p><b>${esc(o.title)}</b></p>
      <div class="field"><label>Note (optional – e.g. reference, exceptions found, who checked)</label><textarea id="nt"></textarea></div>
      ${d !== today ? '<p class="small" style="color:var(--amber)">This will be recorded as a late entry.</p>' : ''}`,
      [{ label: 'Cancel' }, { label: 'Done', cls: 'primary', onClick: async bg => { await api.markDaily(o.id, d, $('#nt', bg).value.trim()); toast('Recorded'); dailyChecklist(el, dateArg); window.dispatchEvent(new Event('cc-refresh-badges')); } }]);
  });
  $$('[data-undo]', el).forEach(b => b.onclick = async () => {
    try { await api.undoDaily(+b.dataset.undo); toast('Undone'); dailyChecklist(el, dateArg); window.dispatchEvent(new Event('cc-refresh-badges')); } catch (x) { toast(x.message, true); }
  });
}
