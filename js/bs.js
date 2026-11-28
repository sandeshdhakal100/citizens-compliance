// Bikram Sambat calendar (BS 2081-2090). 2082-2083 verified against official anchors; later years: verify against official calendar.
export const MONTHS = ['Baisakh', 'Jestha', 'Ashadh', 'Shrawan', 'Bhadra', 'Ashwin', 'Kartik', 'Mangsir', 'Poush', 'Magh', 'Falgun', 'Chaitra'];
export const MONTHS_NP = ['बैशाख', 'जेठ', 'असार', 'साउन', 'भदौ', 'असोज', 'कात्तिक', 'मंसिर', 'पुस', 'माघ', 'फागुन', 'चैत'];
export const CAL = {
  2081: [31, 32, 31, 32, 31, 30, 30, 30, 29, 30, 29, 31], 2082: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30],
  2083: [31, 31, 32, 31, 31, 31, 30, 29, 30, 29, 30, 30], 2084: [31, 31, 32, 31, 31, 30, 30, 30, 29, 30, 30, 30],
  2085: [31, 32, 31, 32, 30, 31, 30, 30, 29, 30, 30, 30], 2086: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30],
  2087: [31, 31, 32, 31, 31, 31, 30, 29, 30, 30, 30, 30], 2088: [30, 31, 32, 32, 30, 31, 30, 30, 29, 30, 30, 30],
  2089: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30], 2090: [30, 32, 31, 32, 31, 30, 30, 30, 29, 30, 30, 30],
};
const EPOCH_Y = 2082, EPOCH = Date.UTC(2025, 3, 14); // 1 Baisakh 2082 = 14 Apr 2025
const DAY = 86400000;
const sum = a => a.reduce((x, y) => x + y, 0);

export function toAD(y, m, d) {           // returns 'YYYY-MM-DD'
  if (!CAL[y]) throw new Error('BS year ' + y + ' not in calendar');
  if (d === 'end') d = CAL[y][m - 1];
  d = Math.min(d, CAL[y][m - 1]);
  let days = 0;
  if (y >= EPOCH_Y) for (let yy = EPOCH_Y; yy < y; yy++) days += sum(CAL[yy]);
  else for (let yy = y; yy < EPOCH_Y; yy++) days -= sum(CAL[yy]);
  days += sum(CAL[y].slice(0, m - 1)) + d - 1;
  return new Date(EPOCH + days * DAY).toISOString().slice(0, 10);
}
export function toBS(ad) {               // ad: 'YYYY-MM-DD' or Date
  const t = typeof ad === 'string' ? Date.UTC(+ad.slice(0, 4), +ad.slice(5, 7) - 1, +ad.slice(8, 10)) : Date.UTC(ad.getFullYear(), ad.getMonth(), ad.getDate());
  let days = Math.round((t - EPOCH) / DAY), y = EPOCH_Y;
  if (days < 0) { while (days < 0) { y--; if (!CAL[y]) return null; days += sum(CAL[y]); } }
  while (days >= sum(CAL[y])) { days -= sum(CAL[y]); y++; if (!CAL[y]) return null; }
  let m = 1; while (days >= CAL[y][m - 1]) { days -= CAL[y][m - 1]; m++; }
  return { y, m, d: days + 1 };
}
export const fmtBS = b => b ? `${b.d} ${MONTHS[b.m - 1]} ${b.y}` : '—';
export const adToBSText = ad => ad ? fmtBS(toBS(ad)) : '—';
export const todayAD = () => { const n = new Date(); return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())).toISOString().slice(0, 10); };
export const addDaysAD = (ad, n) => new Date(Date.parse(ad + 'T00:00:00Z') + n * DAY).toISOString().slice(0, 10);
export const daysBetween = (a, b) => Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / DAY);
export function addMonthsBS(b, n) {      // same day n BS months later, clipped to month length
  let y = b.y, m = b.m + n; while (m > 12) { m -= 12; y++; } while (m < 1) { m += 12; y--; }
  return { y, m, d: Math.min(b.d, CAL[y] ? CAL[y][m - 1] : b.d) };
}
export const monthEnd = (y, m) => ({ y, m, d: CAL[y][m - 1] });
// fiscal-year helpers: FY starts 1 Shrawan (month 4)
export const fyOf = b => (b.m >= 4 ? b.y : b.y - 1);
export const fyLabel = y => `${y}/${String((y + 1) % 100).padStart(2, '0')}`;
