// Small DOM helpers (no framework).
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

export function toast(msg, err = false) {
  const t = document.createElement('div'); t.className = 'toast' + (err ? ' err' : ''); t.textContent = msg;
  document.getElementById('toasts').appendChild(t); setTimeout(() => t.remove(), err ? 7000 : 3500);
}

export function modal(title, bodyHtml, buttons = [{ label: 'Close' }]) {
  return new Promise(resolve => {
    const bg = document.createElement('div'); bg.className = 'modal-bg';
    bg.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><h2>${esc(title)}</h2><div class="mb">${bodyHtml}</div><div class="foot"></div></div>`;
    const foot = bg.querySelector('.foot');
    buttons.forEach(b => {
      const el = document.createElement('button'); el.className = 'btn ' + (b.cls || ''); el.textContent = b.label;
      el.onclick = async () => {
        if (b.onClick) { try { const r = await b.onClick(bg); if (r === false) return; } catch (e) { toast(e.message || String(e), true); return; } }
        bg.remove(); resolve(b.value ?? null);
      };
      foot.appendChild(el);
    });
    bg.addEventListener('click', e => { if (e.target === bg) { bg.remove(); resolve(null); } });
    document.body.appendChild(bg);
    const f = bg.querySelector('input,select,textarea'); if (f) f.focus();
  });
}

export const confirmBox = (title, text) => modal(title, `<p>${esc(text)}</p>`, [{ label: 'Cancel', value: false }, { label: 'Confirm', cls: 'primary', value: true }]);

export function badge(text, color = '') { return `<span class="b ${color}">${esc(text)}</span>`; }

export const STATUS = {
  not_started: ['Not started', ''], in_progress: ['In progress', 'blue'], submitted: ['Awaiting approval', 'amber'],
  approved: ['Approved', 'green'], rejected: ['Returned', 'red'], not_applicable: ['Not applicable', ''],
};

export function downloadFile(name, content, type = 'text/csv;charset=utf-8') {
  const blob = new Blob([type.startsWith('text/csv') ? '﻿' + content : content], { type });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export function toCSV(rows, cols) {
  const q = v => { const s = String(v ?? ''); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  return [cols.map(c => q(c.label)).join(','), ...rows.map(r => cols.map(c => q(typeof c.get === 'function' ? c.get(r) : r[c.key])).join(','))].join('\r\n');
}

export function parseCSV(text) {
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; }
    else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); rows.push(row); row = []; f = ''; }
    else f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  const head = (rows.shift() || []).map(h => h.replace(/^﻿/, '').trim());
  return rows.filter(r => r.some(x => x.trim())).map(r => Object.fromEntries(head.map((h, i) => [h, (r[i] ?? '').trim()])));
}

export function icon(name) {
  const P = {
    dash: 'M3 13h8V3H3zm10 8h8V11h-8zM3 21h8v-6H3zm10-18v6h8V3z', list: 'M4 6h16M4 12h16M4 18h10', cal: 'M7 3v3m10-3v3M4 8h16M5 5h14a1 1 0 011 1v14a1 1 0 01-1 1H5a1 1 0 01-1-1V6a1 1 0 011-1z',
    book: 'M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2zm0 0v16', gavel: 'M14 4l6 6M4 20l8-8m-1-5l6 6-3 3-6-6z', calc: 'M6 3h12v18H6zM9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01',
    ask: 'M12 18h.01M9.1 9a3 3 0 115.8 1c0 2-3 2.5-3 4.5M12 22a10 10 0 110-20 10 10 0 010 20z', users: 'M16 11a4 4 0 10-8 0 4 4 0 008 0zM4 21a8 8 0 0116 0',
    tool: 'M14.7 6.3a4 4 0 00-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 005.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z', shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z',
    bell: 'M6 8a6 6 0 1112 0c0 7 3 8 3 8H3s3-1 3-8zm4 12a2 2 0 004 0', menu: 'M4 6h16M4 12h16M4 18h16', law: 'M12 3v18M5 7h14M5 7l-3 7a4 4 0 006 0zm14 0l-3 7a4 4 0 006 0z',
    out: 'M15 12H3m12 0l-4-4m4 4l-4 4M21 3v18', doc: 'M7 3h7l5 5v13H7zM14 3v5h5',
  };
  return `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${P[name] || ''}"/></svg>`;
}
