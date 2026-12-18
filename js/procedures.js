// Licensing work procedures + flowcharts (Broker/Dealer licence, DP, Margin trading, PMS).
import * as api from './api.js?v=20261218183102';
import { esc, badge, icon, $, $$ } from './ui.js?v=20261218183102';
import { PROCEDURES, SRC, ACTORS } from './procedures-data.js?v=20261218183102';

const head = (title, sub, actions = '') => `<div class="pagehead"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div><div class="actions">${actions}</div></div>`;
let URLS = null;
async function lawUrls() {
  if (URLS) return URLS;
  try { const L = await api.laws(); URLS = Object.fromEntries(L.filter(l => l.source_url).map(l => [l.title, l.source_url])); } catch { URLS = {}; }
  return URLS;
}
const actor = a => { const [n, c] = ACTORS[a] || [a, '']; return `<span class="b ${c}">${esc(n)}</span>`; };
function refHtml([code, clause, page, flag], U, compact = false) {
  const [title, short] = SRC[code] || [code, code];
  const url = U[title]; const pg = page ? `p.${page}` : '';
  const label = `${esc(short)}, ${esc(clause)}${pg ? ', ' + pg : ''}`;
  const link = url ? `<a href="${esc(url)}${page ? '#page=' + page : ''}" target="_blank" rel="noopener" title="Open the official PDF at this page">${label}</a>` : label;
  const fl = flag === 'v' ? '' : ` <span class="b amber" title="Clause number or detail not printed in our copy – verify before relying on it">verify clause</span>`;
  return compact ? `<span class="pref">${link}${fl}</span>` : `<li>${link}${fl}</li>`;
}
const stepCount = p => p.phases.reduce((n, ph) => n + ph.steps.length, 0);

export async function proceduresIndex(el) {
  el.innerHTML = head('Licensing procedures', 'Step-by-step work procedures and flowcharts for licences a stock broker can hold, with the exact Act, Regulation, Bylaw and Directive clause and page for every step.') +
    `<div class="proc-grid">${PROCEDURES.map((p, i) => `<a class="card proc-card" href="#/procedures/${p.id}">
      <div class="proc-no">${i + 1}</div><h2>${esc(p.short)}</h2><p class="muted small">${esc(p.summary)}</p>
      <div class="small muted mt">${p.phases.length} stages · ${stepCount(p)} steps · ${new Set(p.phases.flatMap(ph => ph.steps.flatMap(s => (s.refs || []).map(r => r[0])))).size} legal sources</div></a>`).join('')}</div>
    <div class="card mt small muted">${icon('book')} Built only from rules in force that are stored in the Law library. Page numbers are the PDF pages of the stored official copy; clicking a reference opens the official PDF at that page. Items marked <span class="b amber">verify clause</span> need a check against the regulator’s current text or checklist. Fees, deposits and limits change: confirm the latest circulars before filing.</div>`;
}

export async function procedureDetail(el, id) {
  const p = PROCEDURES.find(x => x.id === id);
  if (!p) { el.innerHTML = '<div class="card empty">Procedure not found.</div>'; return; }
  const U = await lawUrls();
  let n = 0;
  const numbered = p.phases.map(ph => ({ ...ph, steps: ph.steps.map(s => ({ ...s, n: ++n })) }));
  const sources = [...new Set(p.phases.flatMap(ph => ph.steps.flatMap(s => (s.refs || []).map(r => r[0]))).concat((p.facts.refs || []).map(r => r[0])))];

  el.innerHTML = head(esc(p.title), esc(p.summary), `<a class="btn back-btn" href="#/procedures">← All procedures</a><button class="btn" id="prn">Print / PDF</button>`) + `
    <div class="card"><h2>Key requirements</h2><div class="tablewrap"><table class="facts"><thead><tr>${p.facts.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
      <tbody>${p.facts.rows.map(r => `<tr>${r.map((c, i) => i ? `<td>${esc(c)}</td>` : `<td class="t">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <div class="small mt"><b>Sources:</b> ${p.facts.refs.map(r => refHtml(r, U, true)).join(' · ')}</div>
      ${p.notes.length ? `<div class="proc-notes mt">${p.notes.map(t => `<div class="cite small">${icon('alert')} ${esc(t)}</div>`).join('')}</div>` : ''}</div>

    <div class="tabs mt" role="tablist"><button class="tab on" data-v="flow">Flowchart</button><button class="tab" data-v="steps">Step-by-step with references</button><button class="tab" data-v="both">Both (for printing)</button></div>
    <div id="v-flow" class="card mt"><div class="flow-legend small">${Object.keys(ACTORS).filter(a => p.phases.some(ph => ph.steps.some(s => s.a === a))).map(actor).join(' ')}<span class="muted"> – who acts at each step. Click a box to see its legal references.</span></div>${flowchart(numbered)}</div>
    <div id="v-steps" class="mt" hidden>${numbered.map(ph => `<div class="card mt"><h2>${esc(ph.name)}</h2><ol class="proc-steps">${ph.steps.map(s => stepHtml(s, U)).join('')}</ol></div>`).join('')}
      <div class="card mt"><h2>Laws used in this procedure</h2><ul class="small">${sources.map(c => `<li>${U[SRC[c][0]] ? `<a href="${esc(U[SRC[c][0]])}" target="_blank" rel="noopener">${esc(SRC[c][1])}</a>` : esc(SRC[c][1])} <span class="muted">– stored as “${esc(SRC[c][0])}”</span></li>`).join('')}</ul></div></div>`;

  const show = v => {
    $$('.tab', el).forEach(t => t.classList.toggle('on', t.dataset.v === v));
    $('#v-flow').hidden = v === 'steps'; $('#v-steps').hidden = v === 'flow';
  };
  $$('.tab', el).forEach(t => t.onclick = () => show(t.dataset.v));
  $('#prn').onclick = () => { show('both'); setTimeout(() => window.print(), 100); };
  $$('[data-step]', el).forEach(b => b.onclick = () => { show('both'); const t = document.getElementById('st-' + b.dataset.step); if (t) { t.scrollIntoView({ block: 'center' }); t.classList.add('flash'); setTimeout(() => t.classList.remove('flash'), 2200); } });
}

function stepHtml(s, U) {
  const dec = s.k === 'decision';
  return `<li id="st-${s.n}" class="proc-step"><div class="ps-head"><span class="ps-no">${s.n}</span>${actor(s.a)} <b>${esc(s.t)}</b>${dec ? ' <span class="b">decision</span>' : ''}</div>
    ${dec ? `<div class="ps-body"><div><span class="b green">Yes</span> ${esc(s.yes)}</div><div class="mt-s"><span class="b red">No</span> ${esc(s.no)}</div></div>` : `<div class="ps-body">${esc(s.d)}</div>`}
    <ul class="ps-refs small">${(s.refs || []).map(r => refHtml(r, U)).join('')}</ul></li>`;
}

// Vertical flowchart: start → phase bands → boxes (decisions as diamonds with a "No" branch) → end.
function flowchart(phases) {
  const box = s => {
    const col = (ACTORS[s.a] || ['', ''])[1] || 'grey';
    if (s.k === 'decision') return `<div class="fc-row fc-decrow"><div></div><button class="fc-dec fc-${col}" data-step="${s.n}" title="Show references"><span>${s.n}. ${esc(s.t)}</span></button>
      <div class="fc-no"><span class="b red">No</span> ${esc(s.no)}</div></div><div class="fc-yes"><span class="b green">Yes</span> ${esc(s.yes)}</div>`;
    return `<div class="fc-row"><button class="fc-box fc-${col}" data-step="${s.n}" title="Show references"><span class="fc-who">${esc((ACTORS[s.a] || [s.a])[0])}</span><span>${s.n}. ${esc(s.t)}</span></button></div>`;
  };
  return `<div class="fc"><div class="fc-row"><div class="fc-term">Start</div></div>
    ${phases.map(ph => `<div class="fc-phase"><div class="fc-phase-name">${esc(ph.name)}</div>${ph.steps.map(box).join('<div class="fc-arrow"></div>')}</div>`).join('<div class="fc-arrow"></div>')}
    <div class="fc-arrow"></div><div class="fc-row"><div class="fc-term">Ready to operate</div></div></div>`;
}
