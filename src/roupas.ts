/** Blusas, casacos, calças, shorts, saias, vestidos, sapatos, saltos e meias. */
import { caminho, Geo, inteiro, P, passos, PE_RETO, PE_SALTO, quad, VIRILHA } from './corpo';
import { claro, CORACAO, escuro, espelho, ESTRELA, forma, linha, lisa, Pincel, Tinta } from './tinta';

export interface Camadas { tras?: string; baixo?: string; tronco?: string; manga?: string; pe?: string }
export interface Opcoes { /** Cós da peça de baixo, quando a blusa vai por dentro. */ cos?: number; /** O pé está de salto. */ salto?: boolean }
export interface Item {
  id: string; nome: string; cor: [string, string, string?];
  desenha: (g: Geo, k: Pincel, t: Tinta, o: Opcoes) => Camadas;
  /** Altura do cós, para a blusa por dentro. */ cos?: number;
  /** Peça justa: a bota passa por cima. */ justa?: boolean;
  /** Vestido usado sobre blusa (jardineira). */ comBlusa?: boolean;
  /** Sapato de salto e altura do solado. */ salto?: boolean; solo?: number;
}

const rs = (n: number) => Math.round(n * 10) / 10;
const xy = (x: number, y: number) => rs(200 + x) + ' ' + rs(y);
const sobe = (t: Tinta, c = t.c2): Tinta => ({ c1: c, c2: t.c1, pat: 'liso' });
const tom = (t: Tinta, v = 0.14): Tinta => ({ c1: escuro(t.c1, v), c2: t.c2, pat: 'liso' });

// ───────────────────────────── tronco ─────────────────────────────
type Gola = 'careca' | 'redonda' | 'v' | 'vfundo' | 'funda' | 'quadrada' | 'canoa' | 'ombros' | 'alcinha' | 'tomara' | 'nuca' | 'umombro';
interface Manga { t: number; e?: number; e1?: number; bufa?: number; punho?: 'c1' | 'c2' | 'canelado'; t0?: number }
interface Corte {
  gola: Gola; hem: number; e?: number; eh?: number; solto?: number; curva?: number; cava?: number; manga?: Manga;
  larg?: (y: number) => number; dentro?: string; fora?: string; barra?: 'c2' | 'canelado';
}
const GOLAS: Partial<Record<Gola, [number, number]>> = { careca: [217, 18], redonda: [226, 22], v: [250, 20], vfundo: [278, 22], funda: [246, 27], quadrada: [244, 29], canoa: [216, 32] };

function meia(g: Geo, c: Corte, w: (y: number) => number, lado: 1 | -1): P[] {
  const e = c.e ?? 2, p: P[] = [];
  let y0 = 266;
  const gola: Gola = c.gola === 'umombro' ? (lado < 0 ? 'funda' : 'tomara') : c.gola;
  const cava = GOLAS[gola];
  if (cava) {
    const [f, nw] = cava, topo: P = [nw, g.ombro(nw) - 1];
    if (gola[0] === 'v') p.push([0, f], topo);
    else if (gola === 'quadrada') p.push([0, f], [nw - 2, f], topo);
    else p.push(...quad([0, c.gola === 'umombro' ? 256 : f], [nw * (c.gola === 'umombro' ? 0.6 : 0.95), f], topo));
    if (c.manga) { p.push(...quad([g.c.sh - 10, g.ombro(g.c.sh - 10) - 1], [g.c.sh + e, 225], [g.c.sh + e, 240])); y0 = 244; }
    else { const so = Math.min(c.cava ?? g.c.sh - 5, g.c.sh - 3); p.push(...quad([so, g.ombro(so) - 1], [so - 6, 252], [w(266), 266])); }
  } else if (gola === 'ombros') { p.push(...quad([0, 252], [g.c.sh * 0.6, 250], [g.c.sh + 4, 240])); y0 = 246; }
  else if (gola === 'nuca') p.push([0, 222], [11, 203], ...quad([14, 206], [20, 250], [w(266), 266]));
  else if (gola === 'alcinha') p.push([0, 257], ...quad([0, 257], [18, 236], [w(262), 260]));
  else p.push([0, 256], ...quad([0, 256], [22, 244], [w(262), 258]));
  for (let y = y0; y < c.hem; y += 6) p.push([w(y), y]);
  p.push(...quad([w(c.hem), c.hem], [w(c.hem) * 0.5, c.hem + (c.curva ?? 4)], [0, c.hem + (c.curva ?? 4)], 6));
  return p;
}

function largura(g: Geo, c: Corte) {
  const e = c.e ?? 2, eh = c.eh ?? e, s = c.solto ?? 0;
  return c.larg ?? ((y: number) => {
    const u = Math.max(0, Math.min(1, (y - 266) / Math.max(1, c.hem - 266))), justo = g.P(y) + e + (eh - e) * u;
    if (y < 266) return g.P(y) + e;
    const reto = g.c.ch + e + (Math.max(g.P(Math.max(c.hem, 380)), g.c.ch) + eh - g.c.ch - e) * u;
    return justo + Math.max(0, reto - justo) * s;
  });
}

function mangas(g: Geo, k: Pincel, t: Tinta, m: Manga): string {
  const e = m.e ?? 2.5, e1 = m.e1 ?? e;
  const f = (u: number) => e + (e1 - e) * u + (m.bufa ?? 0) * Math.sin(Math.PI * Math.min(1, u * 1.02)) ** 0.8;
  const [ex, ey] = g.braco(Math.min(m.t, 0.55));
  const dobra = m.t > 0.5 ? linha('M' + xy(ex - 9, ey + 2) + 'q8 5 13 1', escuro(t.c1), 1.4, 0.5) : '';
  // Perto do ombro a manga para na costura da cava, em vez de invadir o peito.
  const cava = (p: P[]) => p.map(([x, y]) => [y < 285 ? Math.max(x, g.c.sh - 11 - Math.max(0, y - 255) * 0.22) : x, y] as P);
  let s = k.peca(caminho(cava(g.tubo(m.t0 ?? 0, m.t, f))), t, dobra);
  if (m.punho) {
    const cor = m.punho === 'c2' ? sobe(t) : m.punho === 'c1' ? lisa(t.c1) : tom(t, 0.1);
    s += k.peca(caminho(g.tubo(m.t - (m.punho === 'canelado' ? 0.07 : 0.05), m.t + 0.015, () => (m.bufa ? 2 : e1) + 0.6)), cor);
  }
  return espelho(s);
}

function blusa(g: Geo, k: Pincel, t: Tinta, c0: Corte, o: Opcoes = {}): Camadas {
  const c = o.cos && c0.hem > o.cos + 8 ? { ...c0, hem: o.cos + 8, curva: 0, barra: undefined } : c0;
  const w0 = largura(g, c0), cos = o.cos;
  const w = c === c0 ? w0 : (y: number) => { const u = Math.max(0, Math.min(1, (y - 280) / (cos! - 280))); return w0(y) + (g.P(y) + 1 - w0(y)) * u ** 3; };
  const dir = meia(g, c, w, 1), esq = c.gola === 'umombro' ? meia(g, c, w, -1) : dir;
  let dentro = linha('M' + xy(g.c.ch - 4, 300) + 'q-12 14 -20 16M' + xy(4 - g.c.ch, 306) + 'q10 12 18 14', escuro(t.c1), 1.5, 0.35) + (c.dentro ?? '');
  if (c.barra) {
    const h = c.barra === 'c2' ? 7 : 12;
    dentro += forma('M100 ' + (c.hem - h) + 'H300V' + (c.hem + 12) + 'H100Z', c.barra === 'c2' ? t.c2 : escuro(t.c1, 0.14));
    if (c.barra === 'canelado') for (let x = -70; x < 72; x += 6) dentro += linha('M' + xy(x, c.hem - h + 2) + 'v14', escuro(t.c1, 0.34), 1, 0.6);
  }
  let tronco = k.peca(caminho([...dir, ...esq.slice().reverse().map(([x, y]) => [-x, y] as P)]), t, dentro);
  if (c.gola === 'alcinha') tronco += espelho(linha('M' + xy(19, 248) + 'L' + xy(22, g.ombro(22) - 1), escuro(t.c1), 5) + linha('M' + xy(19, 248) + 'L' + xy(22, g.ombro(22) - 1), t.c1, 2.8));
  return { tronco: tronco + (c.fora ?? ''), manga: c.manga ? mangas(g, k, t, c.manga) : '' };
}

const botoes = (y0: number, y1: number, n: number, cor: string, x = 0) =>
  Array.from({ length: n }, (_, i) => '<circle cx="' + (200 + x) + '" cy="' + rs(y0 + ((y1 - y0) * i) / (n - 1)) + '" r="2.3" fill="' + cor + '" stroke="#2a0a24" stroke-opacity=".35" stroke-width=".8"/>').join('');
const colarinho = (k: Pincel, t: Tinta) => espelho(k.peca(caminho([[0.5, 224], [12, 200], [19, 203], [27, 213], [19, 233]]), t, '', 0.06));
const golaRibana = (c: string, f: number, nw: number, g: Geo, w = 5) => linha('M' + xy(-nw, g.ombro(nw) + 1) + 'Q' + xy(-nw * 0.9, f + 1) + ' ' + xy(0, f + 1) + 'Q' + xy(nw * 0.9, f + 1) + ' ' + xy(nw, g.ombro(nw) + 1), c, w);
const babado = (g: Geo, k: Pincel, t: Tinta, y: number, h: number, folga: number, cap = false) => {
  const b = g.c.sh + folga, p: P[] = cap ? quad([-b + 6, y - 10], [0, y + 6], [b - 6, y - 10]) : [[-b, y], [b, y]];
  for (let i = 0; i <= 40; i++) { const x = b * (1 - i / 20); p.push([x, y + h - (cap ? 10 * (x / b) ** 2 : 0) + Math.sin((i * Math.PI) / 3) * 2.4]); }
  let f = '';
  for (let x = -0.85; x < 0.9; x += 0.21) f += 'M' + xy(x * b, y + 2) + 'l' + rs(x * 5) + ' ' + (h - 8);
  return k.peca(caminho(p), t, linha(f, escuro(t.c1), 1.4, 0.4));
};

const top = (id: string, nome: string, cor: Item['cor'], corte: (g: Geo, k: Pincel, t: Tinta) => Corte): Item =>
  ({ id, nome, cor, desenha: (g, k, t, o) => blusa(g, k, t, corte(g, k, t), o) });

export const BLUSAS: Item[] = [
  top('camiseta', 'Camiseta', ['#ffffff', '#e5174f'], (g, _k, t) => ({ gola: 'redonda', hem: 392, e: 3, solto: 0.5, manga: { t: 0.36, e: 4, e1: 6 }, fora: golaRibana(escuro(t.c1, 0.12), 226, 22, g, 4) })),
  top('babylook', 'Baby look', ['#ff7fa5', '#ffffff'], (_g, _k, t) => ({ gola: 'redonda', hem: 352, e: 1.5, manga: { t: 0.22, e: 2 }, dentro: '<g transform="translate(200 280) scale(2.4)">' + forma(CORACAO, t.c2) + '</g>' })),
  top('regata', 'Regata', ['#e5174f', '#ffffff'], (g) => ({ gola: 'funda', hem: 380, e: 1.5, cava: Math.min(38, g.c.sh - 5) })),
  top('alcinha', 'Alcinha', ['#ffd84d', '#ffffff'], (_g, _k, t) => ({ gola: 'alcinha', hem: 372, e: 1.5, eh: 5, dentro: linha('M150 266Q200 274 250 266', escuro(t.c1), 1.5, 0.5) })),
  top('cropped', 'Cropped', ['#3a0f24', '#ff7fa5'], () => ({ gola: 'quadrada', hem: 312, e: 1.5, cava: 40, curva: 1 })),
  top('croppedlongo', 'Cropped manga longa', ['#c9a7eb', '#ffffff'], () => ({ gola: 'funda', hem: 314, e: 1.5, curva: 1, manga: { t: 0.97, e: 1.5 } })),
  top('tomara', 'Tomara que caia', ['#1f8a8c', '#ffffff'], (_g, _k, t) => ({ gola: 'tomara', hem: 338, e: 1.5, dentro: linha('M150 268H250', escuro(t.c1), 1.5, 0.5) })),
  top('ciganinha', 'Ciganinha', ['#ffffff', '#f2542d', 'floral'], (g, k, t) => ({ gola: 'ombros', hem: 360, e: 3, eh: 5, solto: 0.4, fora: babado(g, k, t, 248, 28, 15, true) })),
  top('frenteunica', 'Frente única', ['#f2542d', '#ffd84d'], () => ({ gola: 'nuca', hem: 345, e: 1.5 })),
  top('umombro', 'Um ombro só', ['#2d4bc9', '#ffffff'], () => ({ gola: 'umombro', hem: 356, e: 1.5, cava: 40 })),
  top('social', 'Camisa social', ['#ffffff', '#8fb8ea'], (_g, k, t) => ({ gola: 'v', hem: 398, e: 4, solto: 0.5, curva: 9, manga: { t: 0.98, e: 4, punho: 'c1' }, dentro: linha('M200 250V420', escuro(t.c1), 1.4, 0.6) + botoes(262, 386, 6, t.c2), fora: colarinho(k, t) })),
  top('amarrada', 'Camisa amarrada', ['#e5174f', '#ffffff', 'vichy'], (_g, k, t) => ({ gola: 'v', hem: 318, e: 3, manga: { t: 0.42, e: 4, punho: 'c1' }, dentro: linha('M200 250V320', escuro(t.c1), 1.4, 0.6) + botoes(264, 292, 2, t.c2), fora: colarinho(k, t) + k.peca('M198 314L176 344L190 346L201 322L214 348L226 342L206 314Z', t) + k.peca('M190 308H211V323H190Z', t) })),
  top('golaalta', 'Gola alta', ['#2a2a35', '#ffffff'], (_g, k, t) => ({ gola: 'careca', hem: 378, e: 1.5, manga: { t: 0.98, e: 1.8 }, fora: k.peca('M184 188Q200 196 216 188L219 214Q200 226 181 214Z', t, linha('M186 199Q200 207 215 199', escuro(t.c1, 0.6), 1.3, 0.6)) })),
  top('sueter', 'Suéter de tricô', ['#f0b48a', '#ffffff'], (g, _k, t) => {
    let trama = '';
    for (let x = -60; x <= 60; x += 20) for (let y = 246; y < 400; y += 13) trama += 'M' + xy(x - 4, y) + 'q4 7 8 0M' + xy(x - 4, y + 6) + 'q4 7 8 0';
    return { gola: 'careca', hem: 394, e: 7, solto: 0.8, barra: 'canelado', manga: { t: 0.96, e: 6, e1: 7, punho: 'canelado' }, dentro: linha(trama, escuro(t.c1, 0.25), 1.6, 0.6), fora: golaRibana(escuro(t.c1, 0.14), 217, 18, g, 6) };
  }),
  top('moletom', 'Moletom', ['#ffd84d', '#3a0f24'], (g, _k, t) => ({ gola: 'careca', hem: 396, e: 8, solto: 0.9, barra: 'canelado', manga: { t: 0.95, e: 7, e1: 8, punho: 'canelado' }, dentro: '<g transform="translate(200 292) scale(3.2)">' + forma(ESTRELA, t.c2) + '</g>', fora: golaRibana(escuro(t.c1, 0.14), 217, 18, g, 6) })),
  top('capuz', 'Moletom com capuz', ['#8fa3b8', '#ffffff'], (_g, k, t) => ({ gola: 'careca', hem: 396, e: 8, solto: 0.9, barra: 'canelado', manga: { t: 0.95, e: 7, e1: 8, punho: 'canelado' }, dentro: linha('M162 376L172 340H228L238 376', escuro(t.c1), 1.8, 0.8),
    fora: k.peca('M176 204Q160 214 170 232Q186 242 200 232Q214 242 230 232Q240 214 224 204Q216 220 200 222Q184 220 176 204Z', t) + linha('M190 234V266M210 234V262', t.c2, 3) })),
  top('polo', 'Polo', ['#1f8a5b', '#ffffff'], (_g, k, t) => ({ gola: 'v', hem: 388, e: 3, solto: 0.4, manga: { t: 0.3, e: 3.5, punho: 'c2' }, dentro: linha('M200 248V282', escuro(t.c1), 1.4, 0.7) + botoes(258, 274, 2, t.c2), fora: colarinho(k, sobe(t)) })),
  top('bufante', 'Manga bufante', ['#ffc2d4', '#e5174f'], (_g, _k, t) => ({ gola: 'quadrada', hem: 350, e: 1.5, manga: { t: 0.42, e: 3, bufa: 13, punho: 'c1' }, dentro: linha('M170 270V360M185 264V360M215 264V360M230 270V360', escuro(t.c1), 1.4, 0.4) })),
  top('bata', 'Bata boho', ['#fdf3e7', '#c2502e'], (_g, _k, t) => ({ gola: 'v', hem: 404, e: 6, eh: 8, solto: 1, barra: 'c2', manga: { t: 0.86, e: 4, e1: 15 }, dentro: linha('M182 214L200 252L218 214', t.c2, 4) + linha('M200 252V276M200 262l-7 12M200 262l7 12', t.c2, 2) })),
  top('corset', 'Corset', ['#7b1035', '#f5c26b'], (_g, _k, t) => ({ gola: 'tomara', hem: 356, e: 1, curva: 16, dentro: linha('M176 250L184 380M224 250L216 380M160 260L170 370M240 260L230 370', escuro(t.c1), 1.6, 0.7) + linha('M194 264L206 274L194 284L206 294L194 304L206 314L194 324L206 334L194 344M206 264L194 274L206 284L194 294L206 304L194 314L206 324L194 334L206 344', t.c2, 1.6) })),
  top('transpassada', 'Transpassada', ['#1f8a8c', '#ffffff', 'bolinhas'], (g, k, t) => ({ gola: 'vfundo', hem: 356, e: 2, manga: { t: 0.62, e: 3, e1: 7 }, dentro: linha('M' + xy(20, 210) + 'L' + xy(-g.c.wa - 2, 326), escuro(t.c1), 2), fora: k.peca('M' + xy(-g.c.wa - 4, 324) + 'L' + xy(g.c.wa + 4, 324) + 'V338H' + rs(196 - g.c.wa) + 'Z', lisa(t.c1)) })),
  top('peplum', 'Peplum', ['#e5174f', '#ffffff'], (g, k, t) => ({ gola: 'canoa', hem: 334, e: 1.5, manga: { t: 0.2, e: 2 }, fora: saia(g, k, t, { cos: 330, len: 384, b: g.c.hi + 16, n: 6, amp: 3 }) })),
  top('oversized', 'Oversized', ['#2a2a35', '#ffd84d'], (g, _k, t) => ({ gola: 'careca', hem: 424, e: 9, solto: 1, manga: { t: 0.52, e: 9, e1: 12 }, dentro: '<rect x="172" y="262" width="56" height="44" rx="6" fill="' + t.c2 + '"/>' + linha('M180 292l12 -16l9 11l7 -7l12 12', t.c1, 3), fora: golaRibana(escuro(t.c1, 0.2), 217, 18, g, 4) })),
  top('raglan', 'Raglan', ['#ffffff', '#2d4bc9'], (g, k, t) => ({ gola: 'redonda', hem: 388, e: 3, solto: 0.4, fora: mangas(g, k, sobe(t), { t: 0.68, e: 3.5 }) + golaRibana(t.c2, 226, 22, g, 4) })),
  top('time', 'Camisa de time', ['#ffdc2e', '#1f8a5b'], (g, _k, t) => ({ gola: 'v', hem: 398, e: 5, solto: 0.7, barra: 'c2', manga: { t: 0.38, e: 5, e1: 7, punho: 'c2' }, dentro: '<text x="200" y="318" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="46" fill="' + t.c2 + '">10</text>', fora: linha('M' + xy(-20, g.ombro(20)) + 'L200 251L' + xy(20, g.ombro(20)), t.c2, 5) })),
  top('colete', 'Colete de alfaiataria', ['#6b4a3a', '#f5c26b'], (_g, _k, t) => ({ gola: 'vfundo', hem: 356, e: 2, curva: 12, dentro: linha('M200 278V380', escuro(t.c1), 1.6) + botoes(290, 348, 4, t.c2) + linha('M170 326h16M214 326h16', escuro(t.c1), 2.4) })),
];

// ───────────────────────────── casacos ─────────────────────────────
interface Aberto { hem: number; e: number; eh?: number; ab: [number, number]; solto?: number; manga?: Manga; det?: string; lapela?: 'bico' | 'xale' | 'gola' | 'pelo' | 'capuz'; barra?: boolean; gomos?: boolean; fecho?: string }
function casaco(g: Geo, k: Pincel, t: Tinta, c: Aberto): Camadas {
  const w = largura(g, { gola: 'careca', hem: c.hem, e: c.e, eh: c.eh, solto: c.solto ?? 0.6 }), m: P[] = [[17, g.ombro(17) - 2]];
  m.push(...quad([g.c.sh - 10, g.ombro(g.c.sh - 10) - 2], [g.c.sh + c.e, 224], [g.c.sh + c.e, 240]));
  for (let y = 246; y < c.hem; y += 6) m.push([w(y), y]);
  m.push([w(c.hem), c.hem], [c.ab[1], c.hem + 3], ...quad([c.ab[1], c.hem], [c.ab[0], 290], [17, g.ombro(17) - 2]));
  let det = c.det ?? '';
  if (c.barra) det += forma('M200 ' + (c.hem - 11) + 'H320V' + (c.hem + 10) + 'H200Z', escuro(t.c1, 0.18));
  if (c.gomos) for (let y = 258; y < c.hem; y += 24) det += linha('M200 ' + y + 'q50 8 120 0', escuro(t.c1), 2, 0.6);
  let lado = k.peca(caminho(m), t, det);
  if (c.fecho) lado += linha('M' + xy(c.ab[1], c.hem) + 'Q' + xy(c.ab[0], 290) + ' ' + xy(17, 206), c.fecho, 2.4);
  const lap = c.lapela;
  if (lap === 'bico') lado += k.peca(caminho([[14, 202], [24, 208], [36, 236], [27, 242], [34, 250], [c.ab[0] * 0.8 + 3, 304], [11, 236]]), tom(t, 0.08), '', 0.06);
  if (lap === 'gola') lado += k.peca(caminho([[13, 199], [23, 205], [35, 226], [22, 238], [13, 220]]), t, '', 0.06);
  if (lap === 'xale') lado += k.peca(caminho([[13, 200], ...quad([22, 206], [36, 240], [c.ab[1] + 7, 320]), [c.ab[1] - 1, 322], ...quad([c.ab[1] - 1, 322], [16, 240], [12, 212])]), tom(t, 0.1), '', 0.06);
  if (lap === 'pelo') { for (const [x, y] of [[14, 206], [22, 214], [27, 226], [28, 240], [25, 253]]) lado += '<circle cx="' + (200 + x) + '" cy="' + y + '" r="10" fill="' + t.c2 + '" stroke="' + escuro(t.c2, 0.25) + '" stroke-width="1.4"/>'; }
  if (lap === 'capuz') lado += k.peca(caminho([[12, 198], ...quad([22, 202], [44, 212], [30, 236]), [18, 232], [15, 214]]), t);
  const fundo: P[] = [[0, 212], [g.c.sh, 226]];
  for (let y = 246; y < c.hem; y += 8) fundo.push([w(y) - 1, y]);
  fundo.push([w(c.hem) - 1, c.hem - 2], [0, c.hem - 4]);
  let mg = c.manga ? mangas(g, k, t, c.manga) : '';
  if (c.gomos && c.manga) mg += espelho([0.2, 0.38, 0.56, 0.74].map((q) => { const [x, y] = g.braco(q); return linha('M' + xy(x - 17, y + 3) + 'q17 7 34 -4', escuro(t.c1), 2, 0.6); }).join(''));
  return { tras: k.peca(inteiro(fundo), lisa(escuro(t.c1, 0.4))), tronco: espelho(lado), manga: mg };
}
const casa = (id: string, nome: string, cor: Item['cor'], c: (g: Geo, k: Pincel, t: Tinta) => Aberto): Item => ({ id, nome, cor, desenha: (g, k, t) => casaco(g, k, t, c(g, k, t)) });
const bolsoCasaco = (t: Tinta, y: number, x = 24) => '<rect x="' + (200 + x) + '" y="' + y + '" width="20" height="4" rx="1.500" fill="' + escuro(t.c1, 0.3) + '"/>';

export const CASACOS: Item[] = [
  casa('jaquetajeans', 'Jaqueta jeans', ['#5b84b8', '#ffffff', 'jeans'], (g) => ({ hem: 366, e: 5, ab: [16, 14], lapela: 'gola', barra: true, manga: { t: 0.97, e: 5, punho: 'c1' }, det: linha('M200 262H' + (200 + g.c.sh) + 'M232 262L226 366', '#f2b35e', 1.6) + '<rect x="222" y="262" width="20" height="17" rx="2" fill="none" stroke="#f2b35e" stroke-width="1.500"/>' + botoes(256, 350, 5, '#f2d9a8', 21) })),
  casa('blazer', 'Blazer', ['#2f3560', '#f5c26b'], (_g, _k, t) => ({ hem: 404, e: 4, ab: [14, 10], lapela: 'bico', manga: { t: 0.99, e: 4 }, det: bolsoCasaco(t, 352) + botoes(322, 340, 2, t.c2, 17) })),
  casa('couro', 'Jaqueta de couro', ['#26222b', '#d5d9e2'], (_g, _k, t) => ({ hem: 352, e: 4, ab: [20, 18], lapela: 'bico', manga: { t: 0.98, e: 4 }, fecho: t.c2, det: linha('M226 318l22 -10', t.c2, 2.2) + linha('M238 236L232 300', claro(t.c1), 3, 0.5) })),
  casa('cardigan', 'Cardigã', ['#ff9f7a', '#ffffff'], (_g, _k, t) => ({ hem: 398, e: 5, ab: [22, 14], barra: true, manga: { t: 0.97, e: 5, punho: 'canelado' }, fecho: escuro(t.c1, 0.18), det: botoes(300, 384, 5, t.c2, 23) })),
  casa('sobretudo', 'Sobretudo', ['#c99a66', '#6b4a3a'], (g, _k, t) => ({ hem: 560, e: 6, eh: 18, solto: 1, ab: [15, 15], lapela: 'bico', manga: { t: 0.99, e: 6, punho: 'c1' }, det: bolsoCasaco(t, 392, 32) + forma('M200 326H' + (230 + g.c.hi) + 'V338H200Z', t.c2) + botoes(290, 380, 4, t.c2, 25) })),
  casa('trench', 'Trench coat', ['#e8d3a9', '#8a5a35'], (g, _k, t) => ({ hem: 500, e: 5, eh: 16, solto: 0.5, ab: [12, 8], lapela: 'bico', manga: { t: 0.99, e: 5, punho: 'c2' }, det: forma('M200 324H' + (230 + g.c.hi) + 'V337H200Z', escuro(t.c1, 0.22)) + botoes(282, 312, 2, t.c2, 23) + botoes(356, 400, 2, t.c2, 23) + linha('M232 232Q236 262 262 268', escuro(t.c1), 1.6, 0.7) })),
  casa('puffer', 'Puffer', ['#e5174f', '#ffffff'], (_g, _k, t) => ({ hem: 380, e: 11, solto: 1, ab: [17, 15], lapela: 'capuz', gomos: true, manga: { t: 0.97, e: 9, e1: 7, punho: 'canelado' }, fecho: t.c2 })),
  casa('pelucia', 'Casaco de pelúcia', ['#f7c6d9', '#fff3f8'], () => ({ hem: 416, e: 10, solto: 1, ab: [20, 18], lapela: 'pelo', manga: { t: 0.96, e: 9, e1: 10 } })),
  casa('college', 'Jaqueta college', ['#7b1035', '#ffffff'], (_g, _k, t) => ({ hem: 372, e: 7, solto: 0.8, ab: [17, 15], barra: true, fecho: t.c2, det: '<g transform="translate(235 268) scale(1.500)">' + forma(ESTRELA, t.c2) + '</g>' + botoes(262, 354, 5, t.c2, 24), manga: undefined, lapela: 'gola' })),
  casa('quimono', 'Quimono', ['#1f8a8c', '#ffd84d', 'floral'], () => ({ hem: 480, e: 7, eh: 12, solto: 1, ab: [20, 24], lapela: 'xale', manga: { t: 0.72, e: 6, e1: 19 } })),
  casa('bolero', 'Bolero', ['#ffffff', '#ff7fa5'], () => ({ hem: 298, e: 3, ab: [26, 34], lapela: 'xale', manga: { t: 0.6, e: 3, e1: 4 } })),
  casa('coleteaberto', 'Colete puffer', ['#ffd84d', '#3a0f24'], (_g, _k, t) => ({ hem: 376, e: 8, solto: 1, ab: [19, 17], gomos: true, fecho: t.c2, lapela: 'gola' })),
];
// Mangas em outra cor na jaqueta college.
{ const c = CASACOS.find((x) => x.id === 'college')!, d = c.desenha; c.desenha = (g, k, t, o) => ({ ...d(g, k, t, o), manga: mangas(g, k, sobe(t), { t: 0.96, e: 6, punho: 'c2' }) }); }

// ───────────────────────────── calças e shorts ─────────────────────────────
interface Perna { cos: number; len: number; q?: number; j?: number; b?: number; det?: string; ladoDet?: string; barra?: 'c1' | 'c2' | 'canelado'; elastico?: boolean; semCos?: boolean }
function calca(g: Geo, k: Pincel, t: Tinta, c: Perna): string {
  const q = c.q ?? 2, j = c.j ?? q, b = c.b ?? j;
  const ez = passos([[c.cos, 1.5], [398, q], ...(c.len > 560 ? [[545, j] as P] : []), [Math.max(c.len, 420), b]]);
  const dentro = (y: number) => Math.max(0.6, g.I(y) - ez(y));
  const m: P[] = [[0, c.cos + 2]];
  for (let y = c.cos; y < c.len; y += 6) m.push([g.P(y) + ez(y), y]);
  m.push([g.P(c.len) + b, c.len], [dentro(c.len), c.len + 2]);
  for (let y = c.len - 4; y > VIRILHA + 6; y -= 6) m.push([dentro(y), y]);
  m.push([0, VIRILHA + 5]);
  const esc = escuro(t.c1);
  let det = linha('M200 ' + (c.cos + 10) + 'V' + (VIRILHA + 6), esc, 1.5, 0.6) + espelho(
    linha('M' + xy(4, 420) + 'q12 -2 20 -9', esc, 1.5, 0.45) + (c.elastico ? '' : linha('M' + xy(g.P(c.cos + 12) - 16, c.cos + 11) + 'Q' + xy(g.P(380) - 13, c.cos + 32) + ' ' + xy(g.P(380) + 6, c.cos + 32), esc, 1.5, 0.7)) + (c.ladoDet ?? '')) + (c.det ?? '');
  if (c.barra) {
    const h = c.barra === 'canelado' ? 13 : 9;
    det += forma('M60 ' + (c.len - h) + 'H340V' + (c.len + 10) + 'H60Z', c.barra === 'c2' ? t.c2 : escuro(t.c1, 0.16)) + linha('M60 ' + (c.len - h) + 'H340', esc, 1.4, 0.7);
  }
  if (!c.semCos) det += forma('M100 ' + (c.cos - 4) + 'H300V' + (c.cos + 10) + 'H100Z', escuro(t.c1, 0.1)) + linha('M100 ' + (c.cos + 10) + 'H300', esc, 1.4, 0.7);
  if (c.elastico) for (let x = -66; x < 68; x += 7) det += linha('M' + xy(x, c.cos + 1) + 'v8', esc, 1.1, 0.5);
  return k.peca(inteiro(m), t, det);
}
const botao = (y: number, c: string) => '<circle cx="200" cy="' + y + '" r="3" fill="' + c + '" stroke="#2a0a24" stroke-opacity=".5"/>';
const baixa = (id: string, nome: string, cor: Item['cor'], c: (g: Geo, t: Tinta, k: Pincel) => Perna, extra: Partial<Item> = {}): Item => {
  const it: Item = { id, nome, cor, desenha: (g, k, t) => ({ baixo: calca(g, k, t, c(g, t, k)) }), ...extra };
  return it;
};
const vinco = (g: Geo, y1: number, c: string) => linha('M' + xy(g.ax - 1, 372) + 'L' + xy(g.ax, y1), c, 1.5, 0.55);

export const CALCAS: Item[] = [
  baixa('skinny', 'Skinny', ['#3f5f92', '#f2b35e', 'jeans'], (_g, t) => ({ cos: 342, len: 666, q: 1.5, j: 1.5, b: 1.5, det: botao(348, t.c2) }), { cos: 342, justa: true }),
  baixa('reta', 'Jeans reto', ['#6b94c9', '#ffffff', 'jeans'], (g) => ({ cos: 336, len: 678, q: 3, j: 5, b: 7, barra: 'c1', det: botao(341, '#f2b35e'), ladoDet: linha('M' + xy(g.ax, 430) + 'V660', '#ffffff', 9, 0.16) }), { cos: 336 }),
  baixa('rasgada', 'Jeans rasgado', ['#8fb3dd', '#ffffff', 'jeans'], (g) => ({ cos: 338, len: 670, q: 3, j: 4, b: 4, det: botao(343, '#f2b35e'), ladoDet: '<g fill="#fff" stroke="#3f5f92" stroke-width="1.200"><rect x="' + (200 + g.ax - 12) + '" y="530" width="24" height="17" rx="5"/><rect x="' + (200 + g.ax - 6) + '" y="468" width="19" height="10" rx="4"/></g>' + linha('M' + xy(g.ax - 11, 536) + 'h22M' + xy(g.ax - 11, 541) + 'h22', '#8fb3dd', 1.3) }), { cos: 338 }),
  baixa('flare', 'Flare', ['#2f4a7a', '#f2b35e', 'jeans'], (_g, t) => ({ cos: 330, len: 696, q: 2, j: 2, b: 17, det: botao(335, t.c2) }), { cos: 330 }),
  baixa('sino', 'Boca de sino', ['#f2542d', '#ffd84d', 'floral'], () => ({ cos: 330, len: 700, q: 2, j: 3, b: 27 }), { cos: 330 }),
  baixa('pantalona', 'Pantalona', ['#fdf3e7', '#c99a66'], (g, t) => ({ cos: 326, len: 700, q: 7, j: 15, b: 21, ladoDet: vinco(g, 696, escuro(t.c1)) }), { cos: 326 }),
  baixa('alfaiataria', 'Alfaiataria', ['#55596b', '#ffffff'], (g, t) => ({ cos: 334, len: 680, q: 4, j: 5, b: 4, ladoDet: vinco(g, 676, escuro(t.c1)) }), { cos: 334 }),
  baixa('cargo', 'Cargo', ['#8a8f5a', '#3a0f24'], (g, t) => ({ cos: 340, len: 676, q: 6, j: 9, b: 7, barra: 'c1', ladoDet: '<g fill="' + escuro(t.c1, 0.1) + '" stroke="' + escuro(t.c1) + '" stroke-width="1.500"><rect x="' + rs(200 + g.P(490) - 17) + '" y="470" width="32" height="40" rx="3"/><rect x="' + rs(200 + g.P(490) - 18) + '" y="466" width="34" height="13" rx="3"/></g>' }), { cos: 340 }),
  baixa('jogger', 'Jogger', ['#8fa3b8', '#ffffff'], () => ({ cos: 340, len: 668, q: 6, j: 9, b: 2.5, elastico: true, barra: 'canelado', det: linha('M194 350v22M206 350v18', '#fff', 2.6) }), { cos: 340 }),
  baixa('abrigo', 'Agasalho', ['#1a4fd6', '#ffffff'], (g, t) => ({ cos: 338, len: 684, q: 5, j: 8, b: 9, elastico: true, ladoDet: linha(Array.from({ length: 28 }, (_, i) => (i ? 'L' : 'M') + xy(g.P(350 + i * 12) + 1 + Math.min(4, i / 4), 350 + i * 12)).join(''), t.c2, 7) }), { cos: 338 }),
  baixa('legging', 'Legging', ['#2a2a35', '#ff7fa5'], () => ({ cos: 328, len: 668, q: 0.8, j: 0.8, b: 0.8, elastico: false, semCos: true }), { cos: 328, justa: true }),
  baixa('couroc', 'Calça de couro', ['#26222b', '#d5d9e2'], (g, t) => ({ cos: 332, len: 666, q: 1.5, j: 2, b: 2, det: botao(337, t.c2), ladoDet: linha('M' + xy(g.ax - 2, 430) + 'V520M' + xy(g.ax - 2, 560) + 'V640', '#ffffff', 5, 0.28) }), { cos: 332, justa: true }),
  baixa('pantacourt', 'Pantacourt', ['#1f8a8c', '#ffffff'], (g, t) => ({ cos: 328, len: 604, q: 6, j: 12, b: 17, ladoDet: vinco(g, 600, escuro(t.c1)) }), { cos: 328 }),
  baixa('capri', 'Capri', ['#ff7fa5', '#ffffff', 'vichy'], () => ({ cos: 330, len: 600, q: 1.5, j: 2, b: 2.5, barra: 'c1' }), { cos: 330, justa: true }),
];

export const SHORTS: Item[] = [
  baixa('sjeans', 'Short jeans', ['#6b94c9', '#ffffff', 'jeans'], (_g) => ({ cos: 336, len: 446, q: 3, b: 6, barra: 'c1', det: botao(341, '#f2b35e') }), { cos: 336 }),
  baixa('sdesfiado', 'Desfiado', ['#a9c6e8', '#ffffff', 'jeans'], () => ({ cos: 330, len: 438, q: 2, b: 5, det: botao(335, '#f2b35e') + linha(Array.from({ length: 48 }, (_, i) => 'M' + (128 + i * 3) + ' 432v12').join(''), '#ffffff', 1.4) }), { cos: 330 }),
  baixa('salfaiataria', 'Alfaiataria', ['#fdf3e7', '#c99a66'], (g, t) => ({ cos: 324, len: 456, q: 6, b: 13, ladoDet: linha('M' + xy(g.ax - 6, 336) + 'L' + xy(g.ax + 2, 456), escuro(t.c1), 1.5, 0.5) }), { cos: 324 }),
  baixa('sciclista', 'Ciclista', ['#2a2a35', '#ffffff'], () => ({ cos: 328, len: 504, q: 0.8, b: 0.8, semCos: true }), { cos: 328, justa: true }),
  baixa('scorrida', 'Corrida', ['#f2542d', '#ffffff'], (g, t) => ({ cos: 342, len: 444, q: 6, b: 12, elastico: true, ladoDet: linha('M' + xy(g.P(360) + 3, 352) + 'L' + xy(g.P(440) + 9, 446), t.c2, 8) }), { cos: 342 }),
  baixa('sbermuda', 'Bermuda', ['#c99a66', '#ffffff'], () => ({ cos: 340, len: 520, q: 5, b: 10, barra: 'c1', det: botao(345, '#ffffff') }), { cos: 340 }),
  baixa('scargo', 'Bermuda cargo', ['#6f7a4a', '#ffffff'], (g, t) => ({ cos: 340, len: 526, q: 7, b: 12, ladoDet: '<g fill="' + escuro(t.c1, 0.1) + '" stroke="' + escuro(t.c1) + '" stroke-width="1.500"><rect x="' + rs(200 + g.P(470) - 16) + '" y="456" width="32" height="36" rx="3"/><rect x="' + rs(200 + g.P(470) - 17) + '" y="452" width="34" height="12" rx="3"/></g>' }), { cos: 340 }),
  baixa('sbasquete', 'Basquete', ['#7b1035', '#ffd84d'], (g, t) => ({ cos: 338, len: 536, q: 8, b: 19, elastico: true, barra: 'c2', ladoDet: linha('M' + xy(g.P(360) + 5, 352) + 'L' + xy(g.P(530) + 15, 536), t.c2, 9) }), { cos: 338 }),
  baixa('spijama', 'Soltinho', ['#c9a7eb', '#ffffff', 'coracoes'], () => ({ cos: 334, len: 440, q: 6, b: 14, elastico: true, det: linha('M200 344q-12 -8 -13 2q3 6 13 -2q12 -8 13 2q-3 6 -13 -2l-6 14M200 344l6 14', '#ffffff', 2) }), { cos: 334 }),
  baixa('scouro', 'Short de couro', ['#26222b', '#d5d9e2'], (_g, t) => ({ cos: 326, len: 440, q: 2, b: 7, barra: 'c1', det: botao(331, t.c2) + linha('M170 360V420M232 360V420', '#ffffff', 4, 0.25) }), { cos: 326 }),
];

// ───────────────────────────── saias ─────────────────────────────
interface Saia { cos: number; len: number; b: number; n?: number; amp?: number; pot?: number; det?: string; cinto?: boolean; camadas?: number }
function saia(g: Geo, k: Pincel, t: Tinta, s: Saia): string {
  const n = s.n ?? 5, amp = s.amp ?? 0, pot = s.pot ?? 0.85, wc = g.P(s.cos) + 1.5;
  const abre = (y: number) => wc + (s.b - wc) * ((y - s.cos) / (s.len - s.cos)) ** pot, quadril = Math.max(abre(Math.min(430, s.len)), g.P(430) + 2);
  const w = (y: number) => (y < 430 ? Math.max(abre(y), g.P(y) + 2) : Math.max(abre(y), quadril + (s.b - quadril) * ((y - 430) / Math.max(1, s.len - 430))));
  const lado: P[] = [];
  for (let y = s.cos; y < s.len; y += 7) lado.push([w(y), y]);
  const b = w(s.len), p: P[] = [...lado, [b, s.len]], N = n * 8, desce = Math.min(14, b * 0.1);
  for (let i = 1; i < N; i++) { const x = b * (1 - (2 * i) / N); p.push([x, s.len + desce * (1 - (x / b) ** 2) + amp * Math.sin((i / 8) * 2 * Math.PI)]); }
  p.push([-b, s.len], ...lado.slice().reverse().map(([x, y]) => [-x, y] as P));
  const esc = escuro(t.c1);
  let det = '';
  if (n > 1) for (let i = 1; i < n; i++) { const f = 1 - (2 * i) / n; det += linha('M' + xy(wc * f * 0.9, s.cos + 12) + 'Q' + xy((w((s.cos + s.len) / 2)) * f * 0.9, (s.cos + s.len) / 2) + ' ' + xy(b * f, s.len + 14), esc, 1.6, 0.42); }
  for (let i = 1; i < (s.camadas ?? 1); i++) { const y = s.cos + ((s.len - s.cos) * i) / s.camadas!; let q = 'M' + xy(-w(y), y - 4); for (let x = -8; x <= 8; x++) q += 'Q' + xy(((x - 0.5) * w(y)) / 8, y + 12) + ' ' + xy((x * w(y)) / 8, y + 2); det += linha(q, esc, 2, 0.65); }
  det += s.det ?? '';
  if (s.cinto !== false) det += forma('M80 ' + (s.cos - 4) + 'H320V' + (s.cos + 9) + 'H80Z', escuro(t.c1, 0.14)) + linha('M80 ' + (s.cos + 9) + 'H320', esc, 1.4, 0.7);
  return k.peca(caminho(p), t, det);
}
const sa = (id: string, nome: string, cor: Item['cor'], s: (g: Geo, t: Tinta) => Saia, cos = 328): Item => ({ id, nome, cor, cos, desenha: (g, k, t) => ({ baixo: saia(g, k, t, s(g, t)) }) });

export const SAIAS: Item[] = [
  sa('mini', 'Minissaia', ['#e5174f', '#ffffff'], (g) => ({ cos: 334, len: 436, b: g.c.hi + 6, n: 1 }), 334),
  sa('sajeans', 'Saia jeans', ['#5b84b8', '#f2b35e', 'jeans'], (g, t) => ({ cos: 334, len: 444, b: g.c.hi + 6, n: 1, det: linha('M200 344V460', t.c2, 1.6) + botoes(352, 432, 5, t.c2, 0) + espelho(linha('M' + xy(g.c.hi - 20, 346) + 'q0 22 26 22', t.c2, 1.5)) }), 334),
  sa('plissada', 'Plissada', ['#3a4a8c', '#ffffff', 'xadrez'], (g) => ({ cos: 326, len: 446, b: g.c.hi + 26, n: 11, amp: 2.5 }), 326),
  sa('rodada', 'Rodada', ['#ffd84d', '#ffffff', 'bolinhas'], (g) => ({ cos: 326, len: 486, b: g.c.hi + 50, n: 7, amp: 5 }), 326),
  sa('lapis', 'Lápis', ['#26222b', '#ffffff'], (g, t) => ({ cos: 324, len: 530, b: g.c.hi - 3, n: 1, det: linha('M' + xy(18, 534) + 'V490', escuro(t.c1), 2.4) }), 324),
  sa('mididesaia', 'Midi godê', ['#1f8a5b', '#ffffff', 'floral'], (g) => ({ cos: 326, len: 580, b: g.c.hi + 44, n: 6, amp: 5 }), 326),
  sa('longa', 'Longa', ['#f2542d', '#ffd84d'], (g) => ({ cos: 326, len: 680, b: g.c.hi + 40, n: 7, amp: 4 }), 326),
  sa('tule', 'Tule', ['#ffc2d4', '#ffffff', 'brilho'], (g) => ({ cos: 326, len: 540, b: g.c.hi + 66, n: 13, amp: 4, pot: 0.6, camadas: 2 }), 326),
  sa('babados', 'De babados', ['#c9a7eb', '#ffffff'], (g) => ({ cos: 328, len: 500, b: g.c.hi + 34, n: 8, amp: 5, camadas: 4 })),
  sa('envelope', 'Envelope', ['#c2502e', '#fdf3e7', 'onca'], (g, t) => ({ cos: 328, len: 500, b: g.c.hi + 14, n: 1, det: linha('M' + xy(-g.c.wa * 0.6, 336) + 'Q' + xy(20, 400) + ' ' + xy(28, 520), escuro(t.c1, 0.6), 2.2) })),
  sa('tutu', 'Tutu', ['#b8ecf2', '#ffffff', 'brilho'], (g) => ({ cos: 332, len: 402, b: g.c.hi + 72, n: 17, amp: 4, pot: 0.45, camadas: 2 }), 332),
];

// ───────────────────────────── vestidos ─────────────────────────────
const ves = (id: string, nome: string, cor: Item['cor'], corte: (g: Geo, k: Pincel, t: Tinta) => Corte, s?: (g: Geo, t: Tinta) => Saia, extra?: (g: Geo, k: Pincel, t: Tinta) => string): Item => ({
  id, nome, cor,
  desenha: (g, k, t) => {
    const r = blusa(g, k, t, corte(g, k, t));
    if (s) r.baixo = saia(g, k, t, { cinto: false, ...s(g, t) });
    if (extra) r.tronco += extra(g, k, t);
    return r;
  },
});
const cinto = (g: Geo, k: Pincel, t: Tinta, y = 328, h = 10) => k.peca(caminho([[-g.P(y) - 3, y], [g.P(y) + 3, y], [g.P(y + h) + 3, y + h], [-g.P(y + h) - 3, y + h]]), t, '', 0.06);
const laco = (k: Pincel, t: Tinta, x: number, y: number, s = 1) => '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' + k.peca('M-3 3L-12 26L-4 23L0 8L5 23L13 25L3 3Z', t, '', 0.06) + k.peca('M0 0C-8 -13 -22 -12 -21 0C-22 12 -8 12 0 0C8 12 22 12 21 0C22 -12 8 -13 0 0Z', t, '', 0.06) + k.peca('M-4 -5H4V5H-4Z', t, '', 0) + '</g>';

export const VESTIDOS: Item[] = [
  ves('tubinho', 'Tubinho', ['#26222b', '#ffffff'], (g) => ({ gola: 'canoa', hem: 500, e: 1.5, larg: (y) => (y < 400 ? g.P(y) + 1.5 : g.P(400) + 1.5 - (y - 400) * 0.05), cava: g.c.sh - 5 })),
  ves('rodadinho', 'Rodado', ['#e5174f', '#ffffff', 'bolinhas'], () => ({ gola: 'quadrada', hem: 334, e: 1.5, curva: 0, cava: 42 }), (g) => ({ cos: 330, len: 490, b: g.c.hi + 52, n: 7, amp: 5 }), (g, k, t) => cinto(g, k, sobe(t))),
  ves('slip', 'Slip dress', ['#f5c26b', '#ffffff'], (g, _k, t) => ({ gola: 'alcinha', hem: 580, larg: (y) => (y < 390 ? g.P(y) + 2.5 : g.P(390) + 2.5 + (y - 390) * 0.05), dentro: linha('M' + xy(-g.c.hi + 14, 390) + 'Q' + xy(-10, 470) + ' ' + xy(-20, 590) + 'M' + xy(g.c.hi - 14, 400) + 'Q' + xy(16, 480) + ' ' + xy(24, 590), '#ffffff', 4, 0.35) + linha('M200 258L188 274', escuro(t.c1), 1.4, 0.5) })),
  ves('verao', 'Verão', ['#ffffff', '#e5174f', 'floral'], () => ({ gola: 'alcinha', hem: 334, e: 1.5, curva: 0 }), (g) => ({ cos: 330, len: 470, b: g.c.hi + 32, n: 6, amp: 4, camadas: 2 })),
  ves('chemise', 'Chemise', ['#8fb8ea', '#ffffff', 'risca'], (_g, k, t) => ({ gola: 'v', hem: 480, e: 4, eh: 10, solto: 0.3, curva: 10, manga: { t: 0.5, e: 4, punho: 'c2' }, dentro: linha('M200 250V500', escuro(t.c1), 1.4, 0.6) + botoes(262, 462, 9, '#ffffff'), fora: colarinho(k, sobe(t)) }), undefined, (g, k) => cinto(g, k, lisa('#6b4a3a'), 326, 9)),
  ves('gala', 'Gala', ['#7b1035', '#f5c26b', 'brilho'], () => ({ gola: 'tomara', hem: 336, e: 1.5, curva: 6 }), (g) => ({ cos: 330, len: 700, b: g.c.hi + 66, n: 9, amp: 4, pot: 0.9 })),
  ves('princesa', 'Princesa', ['#8fb8f5', '#ffffff', 'brilho'], () => ({ gola: 'redonda', hem: 340, e: 1.5, curva: 12, manga: { t: 0.2, e: 3, bufa: 12, punho: 'c1' } }), (g) => ({ cos: 328, len: 698, b: g.c.hi + 92, n: 11, amp: 5, pot: 0.55, camadas: 3 }), (_g, k, t) => laco(k, sobe(t), 200, 346, 0.9)),
  ves('sereia', 'Sereia', ['#1f8a8c', '#b8ecf2', 'brilho'], (g, _k, t) => ({ gola: 'nuca', hem: 696, curva: 8, larg: passos([[238, g.c.sh], [264, g.c.ch + 1.5], [333, g.c.wa + 1.5], [390, g.c.hi + 2], [430, g.c.hi + 2.5], [560, g.c.hi - 5], [630, g.c.hi + 12], [696, g.c.hi + 56]]), dentro: linha('M200 580L170 710M200 580L216 710M' + xy(-g.c.hi + 12, 570) + 'L' + xy(-g.c.hi - 18, 700) + 'M' + xy(g.c.hi - 12, 570) + 'L' + xy(g.c.hi + 18, 700), escuro(t.c1), 1.8, 0.5) })),
  ves('envelopev', 'Envelope', ['#1f8a5b', '#ffd84d', 'floral'], (g, _k, t) => ({ gola: 'vfundo', hem: 336, e: 2, curva: 0, manga: { t: 0.6, e: 3, e1: 11 }, dentro: linha('M' + xy(20, 210) + 'L' + xy(-g.c.wa, 330), escuro(t.c1), 2) }), (g, t) => ({ cos: 330, len: 540, b: g.c.hi + 26, n: 4, amp: 4, det: linha('M' + xy(-8, 332) + 'Q' + xy(24, 440) + ' ' + xy(10, 560), escuro(t.c1), 2.4) }), (g, k, t) => cinto(g, k, lisa(escuro(t.c1, 0.2)))),
  ves('golatricot', 'Tricô gola alta', ['#c99a66', '#ffffff'], (_g, k, t) => ({ gola: 'careca', hem: 476, e: 4, eh: 5, solto: 0.3, barra: 'canelado', manga: { t: 0.98, e: 4, punho: 'canelado' }, fora: k.peca('M182 186Q200 196 218 186L222 214Q200 228 178 214Z', t, linha('M184 199Q200 209 217 199', escuro(t.c1), 1.4, 0.6)) })),
  ves('anos20', 'Melindrosa', ['#26222b', '#f5c26b', 'brilho'], (_g, _k, t) => ({ gola: 'vfundo', hem: 470, e: 4, eh: 5, solto: 1, cava: 36, curva: 0, dentro: [380, 414, 446].map((y) => linha('M110 ' + y + 'H290', t.c2, 2.4) + linha(Array.from({ length: 37 }, (_, i) => 'M' + (110 + i * 5) + ' ' + y + 'v25').join(''), t.c2, 1.3)).join('') })),
  { id: 'macacao', nome: 'Macacão', cor: ['#f2542d', '#ffffff'], desenha: (g, k, t) => { const r = blusa(g, k, t, { gola: 'vfundo', hem: 338, e: 2, curva: 0, manga: { t: 0.3, e: 3, e1: 6 } }); r.baixo = calca(g, k, t, { cos: 332, len: 694, q: 5, j: 10, b: 15 }); r.tronco += cinto(g, k, lisa(escuro(t.c1, 0.2))) + laco(k, lisa(escuro(t.c1, 0.2)), 200, 335, 0.6); return r; } },
  { id: 'macaquinho', nome: 'Macaquinho', cor: ['#ffffff', '#1a4fd6', 'listras'], desenha: (g, k, t) => { const r = blusa(g, k, t, { gola: 'alcinha', hem: 338, e: 2, curva: 0 }); r.baixo = calca(g, k, t, { cos: 332, len: 446, q: 5, b: 11 }); r.tronco += cinto(g, k, sobe(t)); return r; } },
  { id: 'jardineira', nome: 'Jardineira', cor: ['#5b84b8', '#f2b35e', 'jeans'], comBlusa: true, cos: 330, desenha: (g, k, t) => ({ baixo: calca(g, k, t, { cos: 328, len: 672, q: 5, j: 7, b: 7, barra: 'c1' }), tronco: peitilho(g, k, t) }) },
  { id: 'salopete', nome: 'Salopete', cor: ['#c2502e', '#fdf3e7'], comBlusa: true, cos: 330, desenha: (g, k, t) => ({ baixo: saia(g, k, t, { cos: 328, len: 466, b: g.c.hi + 24, n: 5, amp: 2 }), tronco: peitilho(g, k, t) }) },
];
function peitilho(g: Geo, k: Pincel, t: Tinta): string {
  const x = Math.min(30, g.c.ch - 8);
  const alca = 'M' + xy(x - 7, 274) + 'L' + xy(x - 4, g.ombro(x - 4) - 2) + 'L' + xy(x + 6, g.ombro(x + 6) - 2) + 'L' + xy(x + 1, 274) + 'Z';
  return espelho(k.peca(alca, t, '', 0.05)) + k.peca(caminho([[-x, 268], [x, 268], ...quad([x, 268], [x + 1, 310], [g.P(330) + 2, 334]), [-g.P(330) - 2, 334], ...quad([-g.P(330) - 2, 334], [-x - 1, 310], [-x, 268])]), t,
    '<rect x="184" y="284" width="32" height="26" rx="3" fill="none" stroke="' + t.c2 + '" stroke-width="1.600"/>') + espelho('<circle cx="' + rs(200 + x - 3) + '" cy="273" r="3.400" fill="' + t.c2 + '" stroke="#2a0a24" stroke-opacity=".4"/>');
}

// ───────────────────────────── calçados ─────────────────────────────
/** Desenha o par: a origem local é o tornozelo e os dedos apontam para fora. */
const par = (g: Geo, s: string) => espelho('<g transform="translate(' + rs(200 + g.ax) + ' 676)">' + s + '</g>');
/** Cano da bota (ou meia) subindo até a altura y, unido ao pé. */
function cano(g: Geo, y: number, e: number, pe: string, largo = 0): string {
  const f: P[] = [], d: P[] = [];
  for (let v = y; v < 672; v += 8) { const u = 1 - (v - y) / (676 - y); f.push([g.P(v) + e + largo * u, v]); d.push([Math.max(1, g.I(v) - e - largo * u), v]); }
  const l = (p: P[]) => p.map(([a, b]) => rs(a - g.ax) + ' ' + rs(b - 676)).join('L');
  return 'M' + l(d.slice(0, 1)) + 'L' + l(f) + 'L' + (9 + e) + ' -4' + pe + 'L' + l(d.slice().reverse()) + 'Z';
}
const FINO = 'M-12 13L0 30Q-4 42 -5 54L-9 54Q-9 34 -12 13Z', BLOCO = 'M-12 12L5 33L3 54H-13Z', TACA = 'M-12 13L2 31Q-4 38 1 54H-12Q-8 36 -12 13Z';
const sola = (c: string, y = 33, h = 6, x0 = -12, x1 = 46) => '<path d="M' + x0 + ' ' + (y - 2) + 'H' + x1 + 'Q' + (x1 + 3) + ' ' + (y + h) + ' ' + (x1 - 3) + ' ' + (y + h) + 'H' + (x0 + 1) + 'Q' + (x0 - 3) + ' ' + (y + h) + ' ' + x0 + ' ' + (y - 2) + 'Z" fill="' + c + '" stroke="' + escuro(c) + '" stroke-width="1.800"/>';
const cad = (c: string) => linha('M9 6l9 -3M13 11l10 -4M19 15l9 -4', c, 2.4);
const RASO = 'M-11 10Q0 16 13 9C24 13 32 16 37 19Q47 23 46 30L45 34H-9Q-13 32 -12 24Z';
const DECOTE = 'M-13 9Q-11 20 -4 26Q14 42 24 40Q30 38 33 33L42 41Q53 48 52 53Q50 55 45 55H30C18 53 5 40 -8 27Q-14 18 -13 9Z';
const pes = (id: string, nome: string, cor: Item['cor'], f: (g: Geo, k: Pincel, t: Tinta) => string, extra: Partial<Item> = {}): Item => ({ id, nome, cor, solo: 34, desenha: (g, k, t) => ({ pe: par(g, f(g, k, t)) }), ...extra });
const alto = (id: string, nome: string, cor: Item['cor'], f: (g: Geo, k: Pincel, t: Tinta) => string, solo = 54) => pes(id, nome, cor, f, { salto: true, solo });
const plat = (s: string) => '<path d="M27 52H53Q56 58 52 64H29Q25 58 27 52Z" ' + s + '/>';
const cs = (c: string) => 'fill="' + c + '" stroke="' + escuro(c) + '" stroke-width="1.800" stroke-linejoin="round"';

export const SAPATOS: Item[] = [
  pes('tenis', 'Tênis', ['#ffffff', '#e5174f'], (_g, k, t) => k.peca('M-11 4Q0 9 12 2C22 12 32 14 38 18Q47 22 46 30V34H-10Q-13 24 -11 4Z', t, linha('M0 30Q10 26 20 16', t.c2, 4)) + cad(t.c2) + sola('#ffffff'), { solo: 39 }),
  pes('canoalto', 'Cano alto', ['#e5174f', '#ffffff'], (g, k, t) => k.peca(cano(g, 648, 3, PE_RETO), t, '<circle cx="-2" cy="2" r="6" fill="' + t.c2 + '"/>') + cad('#ffffff') + linha('M6 -8l8 -2M7 0l8 -2', '#fff', 2.4) + forma('M32 18Q46 22 45 32H30Q30 22 32 18Z', '#ffffff') + sola('#ffffff'), { solo: 39 }),
  pes('corridat', 'Tênis de corrida', ['#1a4fd6', '#ffd84d'], (_g, k, t) => k.peca('M-12 0Q0 8 12 0C22 12 32 14 38 18Q47 22 46 30V34H-10Q-13 24 -12 0Z', t, linha('M-6 30L8 12M4 31L18 15M14 31L26 18', t.c2, 3.4)) + cad('#ffffff') + '<path d="M-14 30H47Q51 40 44 41H20L14 38L-10 42Q-17 40 -14 30Z" ' + cs(t.c2) + '/>', { solo: 41 }),
  pes('plataformat', 'Tênis plataforma', ['#ffc2d4', '#ffffff'], (_g, k, t) => k.peca('M-11 4Q0 9 12 2C22 12 32 14 38 18Q47 22 46 30V34H-10Q-13 24 -11 4Z', t) + cad('#ffffff') + sola('#ffffff', 33, 14) + linha('M-12 40H46', t.c1, 2.4), { solo: 47 }),
  pes('slipon', 'Slip-on', ['#26222b', '#ffffff', 'vichy'], (_g, k, t) => k.peca(RASO, t) + sola('#ffffff', 33, 5), { solo: 38 }),
  pes('sapatilha', 'Sapatilha', ['#ff7fa5', '#ffffff'], (_g, k, t) => k.peca('M-12 17Q4 30 22 23Q30 20 34 18Q47 22 46 30Q44 35 38 35H-7Q-13 33 -12 17Z', t) + '<g transform="translate(33 22) scale(.38)">' + laco(k, sobe(t), 0, 0) + '</g>', { solo: 35 }),
  pes('mocassim', 'Mocassim', ['#8a4e31', '#f5c26b'], (_g, k, t) => k.peca(RASO, t, linha('M12 18Q24 26 40 22', escuro(t.c1, 0.6), 2)) + linha('M14 14L28 20', t.c2, 4) + sola(escuro(t.c1, 0.5), 33, 4), { solo: 37 }),
  pes('oxford', 'Oxford', ['#6b4a3a', '#fdf3e7'], (_g, k, t) => k.peca('M-11 6Q0 12 13 5C24 12 32 15 37 18Q47 22 46 30V34H-10Q-13 24 -11 6Z', t, linha('M30 14Q26 24 30 36', t.c2, 1.8) + linha('M-2 10L6 34', t.c2, 1.6)) + cad(t.c2) + '<path d="M-13 32H46V38H8V41H-12Z" ' + cs(escuro(t.c1, 0.6)) + '/>', { solo: 41 }),
  pes('rasteirinha', 'Rasteirinha', ['#e5174f', '#ffd84d'], (_g, k, t) => linha('M9 2Q0 8 -10 3', t.c1, 4) + linha('M30 28Q28 18 12 6', t.c1, 4) + linha('M20 31Q24 20 36 20', t.c1, 5) + '<circle cx="24" cy="19" r="3.600" fill="' + t.c2 + '"/>' + k.peca('M-11 31H45Q48 37 43 37H-9Q-14 36 -11 31Z', t), { solo: 37 }),
  pes('chinelo', 'Chinelo', ['#1f8a8c', '#ffd84d'], (_g, k, t) => linha('M35 29Q27 14 6 26M35 29Q30 24 27 17', t.c2, 5) + k.peca('M-12 30H46Q49 38 43 38H-9Q-15 38 -12 30Z', t), { solo: 38 }),
  pes('papete', 'Papete', ['#26222b', '#ff7fa5'], (_g, k, t) => linha('M-10 4Q0 10 11 3', t.c1, 7) + linha('M8 30Q10 16 20 11M22 31Q26 20 38 19', t.c1, 8) + linha('M12 20L16 13', t.c2, 3) + k.peca('M-13 30H47Q50 40 43 41H-9Q-16 40 -13 30Z', t), { solo: 41 }),
  pes('chelsea', 'Bota chelsea', ['#6b4a3a', '#26222b'], (g, k, t) => k.peca(cano(g, 630, 3, PE_RETO), t, forma('M-6 -42L6 -42L3 4L-3 4Z', t.c2)) + '<path d="M-13 32H46V38H6V42H-12Z" ' + cs('#26222b') + '/>', { solo: 42 }),
  pes('coturno', 'Coturno', ['#26222b', '#f5c26b'], (g, k, t) => k.peca(cano(g, 606, 4, PE_RETO), t) + linha([-62, -50, -38, -26, -14, -2].map((y) => 'M1 ' + y + 'l10 5M11 ' + y + 'l-10 5').join(''), t.c2, 2) + cad(t.c2) + '<path d="M-14 31H48V43H42V39H36V43H30V39H24V43H16V39H8V44H-13Z" ' + cs(escuro(t.c1, 0.2)) + '/>', { solo: 44 }),
  pes('galocha', 'Galocha', ['#ffd84d', '#ffffff'], (g, k, t) => k.peca(cano(g, 586, 5, PE_RETO, 3), t, forma('M-40 -92H40V-80H-40Z', t.c2) + linha('M-6 -70V0', '#ffffff', 5, 0.55)) + sola(escuro(t.c1, 0.25), 32, 7), { solo: 39 }),
  pes('montaria', 'Bota de montaria', ['#8a4e31', '#f5c26b'], (g, k, t) => k.peca(cano(g, 556, 3, PE_RETO, 1), t, linha('M-30 -104H30', escuro(t.c1, 0.6), 3) + linha('M-20 4L20 -2', escuro(t.c1, 0.6), 4) + '<rect x="4" y="-4" width="8" height="8" fill="none" stroke="' + t.c2 + '" stroke-width="2"/>') + '<path d="M-13 32H46V37H6V42H-12Z" ' + cs(escuro(t.c1, 0.6)) + '/>', { solo: 42 }),
  pes('patins', 'Patins', ['#ffffff', '#ff7fa5'], (g, k, t) => k.peca(cano(g, 620, 4, PE_RETO), t, forma('M-30 -60H30V-48H-30Z', t.c2)) + linha([-40, -28, -16, -4].map((y) => 'M2 ' + y + 'l9 5M11 ' + y + 'l-9 5').join(''), t.c2, 2) + sola(t.c2, 33, 5) + [-3, 35].map((x) => '<circle cx="' + x + '" cy="46" r="8" ' + cs(t.c2) + '/><circle cx="' + x + '" cy="46" r="3" fill="#fff"/>').join(''), { solo: 54 }),
];

export const SALTOS: Item[] = [
  alto('scarpin', 'Scarpin', ['#e5174f', '#26222b'], (_g, k, t) => k.peca(FINO, t) + k.peca(DECOTE, t)),
  alto('stiletto', 'Stiletto solado vermelho', ['#26222b', '#e5174f'], (_g, k, t) => linha('M-8 27C5 40 18 54 30 56H46', t.c2, 4) + k.peca(FINO, t) + k.peca(DECOTE, t), 56),
  alto('tiras', 'Sandália de tiras', ['#f5c26b', '#ffffff'], (_g, k, t) => k.peca(FINO, t) + linha('M-9 22C5 38 18 54 30 54H47', t.c1, 5) + linha('M-10 2Q0 9 11 2M24 50Q26 38 38 38M31 52Q36 43 45 44', t.c1, 4) + '<circle cx="10" cy="3" r="2.600" fill="' + t.c2 + '"/>'),
  alto('gladiadora', 'Gladiadora', ['#f5c26b', '#ffffff'], (g, k, t) => k.peca(FINO, t) + linha('M-9 22C5 38 18 54 30 54H47', t.c1, 5) + linha('M24 50Q26 38 38 38', t.c1, 5) + linha([0, 1, 2, 3, 4].map((i) => { const y = 670 - i * 20, a = g.I(y) - g.ax, b = g.P(y) - g.ax, y2 = y - 20; return 'M' + rs(a) + ' ' + (y - 676) + 'Q' + rs((a + b) / 2) + ' ' + (y - 670) + ' ' + rs(g.P(y2) - g.ax) + ' ' + (y2 - 676) + 'M' + rs(b) + ' ' + (y - 676) + 'Q' + rs((a + b) / 2) + ' ' + (y - 670) + ' ' + rs(g.I(y2) - g.ax) + ' ' + (y2 - 676); }).join(''), t.c1, 3)),
  alto('meiapata', 'Meia-pata', ['#7b1035', '#f5c26b'], (_g, k, t) => k.peca('M-12 13L1 31Q-3 44 -4 64H-9Q-9 36 -12 13Z', t) + plat(cs(t.c2)) + k.peca(DECOTE, t), 64),
  alto('salloplat', 'Plataforma anos 70', ['#f2542d', '#ffd84d'], (_g, k, t) => k.peca('M-13 12L6 34L5 70H-15Z', t) + '<path d="M25 51H54Q58 60 53 70H27Q22 60 25 51Z" ' + cs(t.c2) + '/>' + k.peca(DECOTE, t) + linha('M-10 1Q0 8 11 1', t.c1, 4), 70),
  alto('bloco', 'Salto bloco', ['#1f8a8c', '#ffffff'], (_g, k, t) => k.peca(BLOCO, t) + k.peca(DECOTE, t) + linha('M-10 1Q0 8 11 1', t.c1, 4) + linha('M-11 2V14', t.c1, 4)),
  alto('maryjane', 'Mary Jane', ['#26222b', '#ffffff'], (_g, k, t) => k.peca(BLOCO, t) + k.peca(DECOTE, t) + linha('M-2 26Q8 22 19 18', t.c1, 5) + '<circle cx="16" cy="20" r="2.400" fill="' + t.c2 + '"/>'),
  alto('mule', 'Mule com pompom', ['#ffc2d4', '#ffffff'], (_g, k, t) => k.peca(TACA, t) + linha('M-10 24C5 38 18 54 30 54H46', t.c1, 5) + k.peca('M18 40Q24 28 32 31L44 42Q53 49 51 53Q48 55 32 54Q22 50 18 40Z', t) + [[28, 34], [34, 31], [38, 37], [32, 39]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="5.500" fill="' + t.c2 + '" stroke="' + escuro(t.c2, 0.2) + '"/>').join('')),
  alto('anabela', 'Anabela', ['#fdf3e7', '#c99a66'], (_g, k, t) => k.peca('M-13 12C2 32 16 46 30 50H51Q55 56 51 60H-13Z', lisa(t.c2), linha('M-14 26H50M-14 34H50M-14 42H50M-14 50H50', escuro(t.c2), 1.5, 0.5)) + linha('M22 47Q26 34 40 37', t.c1, 8) + linha('M-10 1Q0 8 11 1M9 4Q4 14 -9 18', t.c1, 4), 60),
  alto('anklesalto', 'Ankle boot', ['#26222b', '#d5d9e2'], (g, k, t) => k.peca(BLOCO, t) + k.peca(cano(g, 636, 2.5, PE_SALTO), t, linha('M-4 -44V18', t.c2, 2.2))),
  alto('botafina', 'Bota de salto fino', ['#7b1035', '#ffffff'], (g, k, t) => k.peca(FINO, t) + k.peca(cano(g, 566, 2, PE_SALTO, 1), t, linha('M-7 -90V-10', '#ffffff', 4, 0.3))),
  alto('overknee', 'Over the knee', ['#26222b', '#ffffff'], (g, k, t) => k.peca(TACA, t) + k.peca(cano(g, 492, 2, PE_SALTO, 1), t, linha('M-6 -120q8 6 14 0M-6 -126q8 6 14 0', '#ffffff', 1.6, 0.4) + linha('M-6 -90V-10', '#ffffff', 4, 0.22))),
  alto('cristal', 'Sapato de cristal', ['#c4ecf7', '#ffffff', 'brilho'], (_g, k, t) => '<g opacity=".88">' + k.peca(FINO, t) + k.peca(DECOTE, t) + '</g><g transform="translate(31 38) scale(.9)">' + forma(ESTRELA, '#ffffff') + '</g>'),
  alto('dancinha', 'Salto de dança', ['#c99a66', '#ffffff'], (_g, k, t) => k.peca(TACA, t) + k.peca(DECOTE, t) + linha('M-9 14Q6 24 10 2M12 32Q0 14 -9 2', t.c1, 4)),
];

// ───────────────────────────── meias ─────────────────────────────
const mei = (id: string, nome: string, cor: Item['cor'], y: number, dentro: (g: Geo, t: Tinta) => string = () => '', op = 1): Item => ({
  id, nome, cor,
  desenha: (g, k, t, o) => {
    const pe = o.salto ? PE_SALTO : PE_RETO;
    const s = k.peca(cano(g, y, 0.8, pe), t, dentro(g, t));
    return { pe: '<g' + (op < 1 ? ' opacity="' + op + '"' : '') + '>' + par(g, s) + '</g>' };
  },
});
const faixas = (y: number, c: string) => linha('M-50 ' + (y - 676 + 9) + 'H50M-50 ' + (y - 676 + 17) + 'H50', c, 4);
const cos2 = (y: number, c: string) => forma('M-60 ' + (y - 677) + 'H60V' + (y - 667) + 'H-60Z', c);
export const MEIAS: Item[] = [
  mei('soquete', 'Soquete', ['#ffffff', '#ff7fa5'], 644, (_g, t) => cos2(644, escuro(t.c1, 0.1))),
  mei('babadinho', 'Com faixa', ['#ffffff', '#ff7fa5'], 636, (_g, t) => cos2(636, t.c2)),
  mei('esportiva', 'Esportiva', ['#ffffff', '#1a4fd6'], 602, (_g, t) => faixas(602, t.c2)),
  mei('tresquartos', 'Três quartos', ['#26222b', '#ffffff'], 562, (_g, t) => cos2(562, escuro(t.c1, 0.2))),
  mei('setoitavos', 'Sete oitavos', ['#ffffff', '#ff7fa5', 'listras'], 484, (_g, t) => cos2(484, t.c2)),
  mei('meiacalca', 'Meia-calça', ['#26222b', '#ffffff'], 418, undefined, 0.78),
  mei('colorida', 'Meia-calça estampada', ['#ff7fa5', '#ffffff', 'coracoes'], 418),
];
{
  // Arrastão: só a trama, com a pele aparecendo.
  MEIAS.push({ id: 'arrastao', nome: 'Arrastão', cor: ['#26222b', '#ffffff'], desenha: (g, k, t, o) => {
    const id = k.id(); k.defs += '<pattern id="' + id + '" width="9" height="11" patternUnits="userSpaceOnUse"><path d="M0 0L9 11M9 0L0 11" stroke="' + t.c1 + '" stroke-width="1"/></pattern>';
    return { pe: par(g, forma(cano(g, 418, 0.4, o.salto ? PE_SALTO : PE_RETO), 'url(#' + id + ')')) };
  } });
  MEIAS.push({ id: 'polaina', nome: 'Polaina', cor: ['#c9a7eb', '#ffffff'], desenha: (g, k, t) => {
    const f: P[] = [], d: P[] = [];
    for (let y = 584; y <= 682; y += 7) { const b = 5 + 2.5 * Math.sin(y / 5) + (y > 650 ? (y - 650) / 7 : 0); f.push([g.P(y) + b, y]); d.push([Math.max(1, g.I(y) - b), y]); }
    return { pe: espelho(k.peca(caminho([...f, ...d.reverse()]), t, linha([600, 614, 628, 642, 656, 670].map((y) => 'M' + xy(g.ax - 26, y) + 'q26 8 52 0').join(''), escuro(t.c1), 1.6, 0.5))) };
  } });
}

/** Malha neutra sob a roupa: o personagem nunca fica sem nada. */
export function malha(g: Geo, k: Pincel, cima: boolean, baixo: boolean): string {
  const t = lisa('#f1e8ec');
  return (baixo ? calca(g, k, t, { cos: 350, len: 440, q: 0.6, b: 0.8, semCos: true, elastico: true }) : '') +
    (cima ? blusa(g, k, t, { gola: 'funda', hem: 316, e: 0.6, cava: 38, curva: 1 }).tronco! : '');
}
