// Licensing work procedures + flowcharts (Broker/Dealer licence, DP, Margin trading, PMS).
import * as api from './api.js?v=20261222103543';
import { esc, badge, icon, $, $$ } from './ui.js?v=20261222103543';
import * as LIC from './procedures-data.js?v=20261222103543';
import * as IPO from './ipo-data.js?v=20261222103543';
import { FORMS } from './forms-index.js?v=20261222103543';

// Two desks share one renderer: licensing (stock broker) and IPO / issue management (kept separate from compliance).
const DESKS = {
  lic: { ...LIC, base: '#/procedures', title: 'Licensing procedures', end: 'Ready to operate', all: '← All procedures',
    intro: 'Step-by-step work procedures and flowcharts for licences a stock broker can hold, with the exact Act, Regulation, Bylaw and Directive clause and page for every step.',
    foot: 'Built only from rules in force that are stored in the Law library. Page numbers are the PDF pages of the stored official copy; clicking a reference opens the official PDF at that page.' },
  ipo: { ...IPO, base: '#/ipo', title: 'IPO desk – issue management', end: 'Done', all: '← All IPO procedures',
    intro: 'Issue-manager work procedures for taking a company from private limited to IPO allotment and listing, with the Act, Regulation, Directive and Bylaw clause and page for every step. Separate from the company’s own compliance register.',
    foot: 'Each reference opens SEBON’s official PDF (sebon.gov.np) at that page; the Securities Act, Companies Act and CDS Bylaws open from the Law library. These IPO laws are not added to the company’s compliance register.' },
};
let D = DESKS.lic, SRC = D.SRC, ACTORS = D.ACTORS;
const use = k => { D = DESKS[k]; SRC = D.SRC; ACTORS = D.ACTORS; return D.PROCEDURES; };
const formLinks = ids => (ids || []).filter(id => FORMS[id]).map(id => `<a class="btn small form-dl" href="${esc(FORMS[id].file)}" download title="${esc(FORMS[id].basis)}">${icon('doc')} ${esc(FORMS[id].title)}</a>`).join(' ');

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
  const url = (SRC[code] || [])[2] || U[title]; const pg = page ? `p.${page}` : '';
  const label = `${esc(short)}, ${esc(clause)}${pg ? ', ' + pg : ''}`;
  const link = url ? `<a href="${esc(url)}${page ? '#page=' + page : ''}" target="_blank" rel="noopener" title="Open the official PDF at this page">${label}</a>` : label;
  const fl = flag === 'v' ? '' : ` <span class="b amber" title="Clause number or detail not printed in our copy – verify before relying on it">verify clause</span>`;
  return compact ? `<span class="pref">${link}${fl}</span>` : `<li>${link}${fl}</li>`;
}
const stepCount = p => p.phases.reduce((n, ph) => n + ph.steps.length, 0);

export const proceduresIndex = el => deskIndex(el, 'lic');
export const procedureDetail = (el, id) => deskDetail(el, id, 'lic');
export const ipoIndex = el => deskIndex(el, 'ipo');
export const ipoDetail = (el, id) => deskDetail(el, id, 'ipo');

async function deskIndex(el, k) {
  const PROCEDURES = use(k);
  el.innerHTML = head(D.title, D.intro) +
    `<div class="proc-grid">${PROCEDURES.map((p, i) => `<a class="card proc-card" href="${D.base}/${p.id}">
      <div class="proc-no">${i + 1}</div><h2>${esc(p.short)}</h2><p class="muted small">${esc(p.summary)}</p>
      <div class="small muted mt">${p.phases.length} stages · ${stepCount(p)} steps · ${new Set(p.phases.flatMap(ph => ph.steps.flatMap(s => (s.refs || []).map(r => r[0])))).size} legal sources</div></a>`).join('')}</div>
    <div class="card mt small muted">${icon('doc')} Every step that needs a letter or application has a <b>Word sample</b> (Preeti font, size 12): the prescribed format where the law gives one, otherwise a sample with the required contents. Add the letter number, चलानी नं. and date, print on letterhead, sign and submit.</div>
    <div class="card mt small muted">${icon('book')} ${D.foot} Items marked <span class="b amber">verify clause</span> need a check against the regulator’s current text or checklist. Fees, deposits and limits change: confirm the latest circulars before filing.</div>`;
}

async function deskDetail(el, id, k) {
  const p = use(k).find(x => x.id === id);
  if (!p) { el.innerHTML = '<div class="card empty">Procedure not found.</div>'; return; }
  const U = await lawUrls();
  let n = 0;
  const numbered = p.phases.map(ph => ({ ...ph, steps: ph.steps.map(s => ({ ...s, n: ++n })) }));
  const allForms = [...new Set(p.phases.flatMap(ph => ph.steps.flatMap(s => s.f || [])))].filter(id => FORMS[id]);
  const sources = [...new Set(p.phases.flatMap(ph => ph.steps.flatMap(s => (s.refs || []).map(r => r[0]))).concat((p.facts.refs || []).map(r => r[0])))];

  el.innerHTML = head(esc(p.title), esc(p.summary), `<a class="btn back-btn" href="${D.base}">${D.all}</a><button class="btn" id="prn">Print / PDF</button>`) + `
    <div class="card"><h2>Key requirements</h2><div class="tablewrap"><table class="facts"><thead><tr>${p.facts.head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead>
      <tbody>${p.facts.rows.map(r => `<tr>${r.map((c, i) => i ? `<td>${esc(c)}</td>` : `<td class="t">${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
      <div class="small mt"><b>Sources:</b> ${p.facts.refs.map(r => refHtml(r, U, true)).join(' · ')}</div>
      ${p.notes.length ? `<div class="proc-notes mt">${p.notes.map(t => `<div class="cite small">${icon('alert')} ${esc(t)}</div>`).join('')}</div>` : ''}</div>

    <div class="tabs mt" role="tablist"><button class="tab on" data-v="flow">Flowchart</button><button class="tab" data-v="steps">Step-by-step with references</button><button class="tab" data-v="both">Both (for printing)</button></div>
    <div id="v-flow" class="card mt"><div class="flow-legend small">${Object.keys(ACTORS).filter(a => p.phases.some(ph => ph.steps.some(s => s.a === a))).map(actor).join(' ')}<span class="muted"> – who acts at each step. Click a box to see its legal references.</span></div>${flowchart(numbered, p.end || D.end)}</div>
    <div id="v-steps" class="mt" hidden>${numbered.map(ph => `<div class="card mt"><h2>${esc(ph.name)}</h2><ol class="proc-steps">${ph.steps.map(s => stepHtml(s, U)).join('')}</ol></div>`).join('')}
      ${allForms.length ? `<div class="card mt"><h2>Application samples in this procedure (Word, Preeti 12)</h2><div class="form-list">${formLinks(allForms)}</div></div>` : ''}
      <div class="card mt"><h2>Laws used in this procedure</h2><ul class="small">${sources.map(c => { const u = SRC[c][2] || U[SRC[c][0]]; return `<li>${u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(SRC[c][1])}</a>` : esc(SRC[c][1])} <span class="muted">– ${SRC[c][2] ? 'official SEBON copy: ' : 'stored as '}“${esc(SRC[c][0])}”</span></li>`; }).join('')}</ul></div></div>`;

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
    <ul class="ps-refs small">${(s.refs || []).map(r => refHtml(r, U)).join('')}</ul>${s.f && s.f.some(id => FORMS[id]) ? `<div class="ps-forms small">${formLinks(s.f)}</div>` : ''}</li>`;
}

// Vertical flowchart: start → phase bands → boxes (decisions as diamonds with a "No" branch) → end.
function flowchart(phases, end) {
  const box = s => {
    const col = (ACTORS[s.a] || ['', ''])[1] || 'grey';
    if (s.k === 'decision') return `<div class="fc-row fc-decrow"><div></div><button class="fc-dec fc-${col}" data-step="${s.n}" title="Show references"><span>${s.n}. ${esc(s.t)}</span></button>
      <div class="fc-no"><span class="b red">No</span> ${esc(s.no)}</div></div><div class="fc-yes"><span class="b green">Yes</span> ${esc(s.yes)}</div>`;
    return `<div class="fc-row"><button class="fc-box fc-${col}" data-step="${s.n}" title="Show references"><span class="fc-who">${esc((ACTORS[s.a] || [s.a])[0])}</span>${s.f && s.f.some(id => FORMS[id]) ? '<span class="fc-doc" title="Word sample available">✎</span>' : ''}<span>${s.n}. ${esc(s.t)}</span></button></div>`;
  };
  return `<div class="fc"><div class="fc-row"><div class="fc-term">Start</div></div>
    ${phases.map(ph => `<div class="fc-phase"><div class="fc-phase-name">${esc(ph.name)}</div>${ph.steps.map(box).join('<div class="fc-arrow"></div>')}</div>`).join('<div class="fc-arrow"></div>')}
    <div class="fc-arrow"></div><div class="fc-row"><div class="fc-term">${esc(end)}</div></div></div>`;
}
