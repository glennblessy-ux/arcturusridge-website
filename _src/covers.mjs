// Small drawings for the guides, one idea each. 360 x 180, brand colours only.
const N = '#0b1f3a', G = '#c9a24a', P = '#fff', L = '#cfd5de', S = '#8b97a8';
const r = (x, y, w, h, f, q = 0, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${f}"${o}/>`;
const line = (d, c, w = 2, o = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${o}/>`;
const doc = (x, y, w, h, hi) => r(x, y, w, h, P, 5) + r(x + 12, y + 14, w * 0.42, 6, N, 3) + [0, 1, 2].map((i) => r(x + 12, y + 34 + i * 18, w - 24, 8, i === hi ? G : L, 4)).join('');
const tick = (x, y, s = 14) => `<circle cx="${x}" cy="${y}" r="${s}" fill="${N}"/>` + line(`M${x - s * 0.42} ${y}l${s * 0.3} ${s * 0.32} ${s * 0.56}-${s * 0.6}`, G, 3);
const A = {
  'days-in-ar-explained': [96, 80, 66, 54, 44, 36].map((h, i) => r(66 + i * 40, 142 - h, 26, h, i === 5 ? G : N, 3)).join('') + line('M54 142h252', S, 2) + line('M70 30C140 40 220 74 296 90', G, 3, ' stroke-dasharray="1 8"'),
  'vendor-bank-detail-change-fraud': r(52, 48, 104, 72, P, 7) + r(66, 64, 40, 7, N, 3) + r(66, 82, 76, 7, L, 3) + r(66, 98, 50, 7, L, 3) + r(204, 48, 104, 72, N, 7) + r(218, 64, 40, 7, G, 3) + r(218, 82, 76, 7, '#3b4f6e', 3) + r(218, 98, 50, 7, '#3b4f6e', 3) + line('M164 84h32', S, 2.5, ' stroke-dasharray="2 7"') + `<circle cx="180" cy="84" r="17" fill="${G}"/>` + line('M174 78l12 12M186 78l-12 12', N, 3),
  'accounts-payable-kpis': [[0.82, G], [0.58, N], [0.71, N], [0.4, N]].map(([v, c], i) => r(60, 44 + i * 26, 240, 10, '#dfe3e9', 5) + r(60, 44 + i * 26, 240 * v, 10, c, 5) + `<circle cx="${60 + 240 * v}" cy="${49 + i * 26}" r="9" fill="${P}" stroke="${c}" stroke-width="4"/>`).join(''),
  'three-way-matching-explained': [50, 138, 226].map((x) => doc(x, 38, 84, 104, 1)).join('') + line('M36 94h288', G, 2.5) + tick(324, 94),
  'gst-compliance-for-accounts-payable': r(108, 34, 144, 112, P, 8) + r(108, 34, 144, 26, N, 8) + r(108, 50, 144, 10, N) + [0, 1, 2].map((y) => [0, 1, 2, 3, 4].map((x) => r(121 + x * 25, 72 + y * 23, 16, 14, y === 2 && x === 3 ? G : L, 3)).join('')).join('') + tick(252, 146, 17),
  'in-house-vs-outsourced-accounts-payable': r(92, 108, 62, 36, N, 2) + r(92, 82, 62, 24, '#3b4f6e', 2) + r(92, 60, 62, 20, S, 2) + r(92, 42, 62, 16, L, 2) + r(206, 74, 62, 70, G, 2) + line('M70 146h220', S, 2),
};
export const cover = (slug) => `<span class="in-cv" aria-hidden="true"><svg viewBox="0 0 360 180">${A[slug]}</svg></span>`;
