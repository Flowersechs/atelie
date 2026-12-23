/** Medidas do corpo. Toda roupa é calculada a partir daqui, por isso serve em qualquer tipo de corpo. */
import { escuro, espelho, forma, linha, mistura } from './tinta';

export type P = [number, number];
export interface Medidas { nome: string; sh: number; ch: number; wa: number; hi: number; kn: number; ca: number; br: number }

export const CORPOS: Medidas[] = [
  { nome: 'Esguio', sh: 45, ch: 35, wa: 28, hi: 43, kn: 12, ca: 12.5, br: 0.88 },
  { nome: 'Ampulheta', sh: 48, ch: 40, wa: 29, hi: 52, kn: 14, ca: 14.5, br: 0.98 },
  { nome: 'Reto', sh: 50, ch: 41, wa: 38, hi: 46, kn: 13.5, ca: 14, br: 1 },
  { nome: 'Atlético', sh: 60, ch: 49, wa: 38, hi: 46, kn: 15, ca: 16, br: 1.24 },
  { nome: 'Curvilíneo', sh: 53, ch: 48, wa: 41, hi: 62, kn: 17, ca: 17, br: 1.2 },
  { nome: 'Grande', sh: 61, ch: 57, wa: 55, hi: 66, kn: 19, ca: 18.5, br: 1.4 },
];

export const PELES = ['#ffe3d3', '#fbd3bb', '#f3c19f', '#e6ab82', '#d6946a', '#bf7b52', '#a5633f', '#8a4e31', '#6e3b26', '#54291b', '#b9d8a8', '#b7c4f2'];

/** Interpolação cúbica monotônica: liga os pontos sem criar ondas. */
function curva(pts: P[]): (y: number) => number {
  const n = pts.length, s: number[] = [], m: number[] = [];
  for (let i = 0; i < n - 1; i++) s.push((pts[i + 1][1] - pts[i][1]) / (pts[i + 1][0] - pts[i][0]));
  m[0] = s[0]; m[n - 1] = s[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = s[i - 1] * s[i] <= 0 ? 0 : (2 * s[i - 1] * s[i]) / (s[i - 1] + s[i]);
  return (y) => {
    if (y <= pts[0][0]) return pts[0][1];
    if (y >= pts[n - 1][0]) return pts[n - 1][1];
    let i = 0;
    while (y > pts[i + 1][0]) i++;
    const h = pts[i + 1][0] - pts[i][0], t = (y - pts[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * pts[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * pts[i + 1][1] + (t3 - t2) * h * m[i + 1];
  };
}
export const passos = curva;

export const TORNOZELO = 676;
export const VIRILHA = 414;

export class Geo {
  P: (y: number) => number;
  I: (y: number) => number;
  larguraBraco: (t: number) => number;
  ax: number;
  constructor(public c: Medidas) {
    const kx = c.hi * 0.6, ax = (this.ax = Math.max(27, c.hi * 0.58));
    this.P = curva([[238, c.sh], [264, c.ch], [286, c.ch - 1], [333, c.wa], [390, c.hi], [425, c.hi + 1], [465, c.hi - 1.5], [545, kx + c.kn], [592, kx + c.ca + 1], [650, ax + 10], [676, ax + 9], [720, ax + 9]]);
    this.I = curva([[414, 1], [440, 2.5], [545, kx - c.kn], [592, kx - c.ca], [650, ax - 9.5], [676, ax - 9], [720, ax - 9]]);
    const b = c.br;
    this.larguraBraco = curva([[0, 13 * b], [0.2, 13 * b], [0.5, 10.2 * b], [0.62, 10.4 * b], [1, 7 * Math.sqrt(b)]]);
  }
  /** Altura da linha do ombro a uma distância x do centro. */
  ombro(x: number) { return 206 + ((x - 14) / (this.c.sh - 14)) * 19; }
  /** Linha central do braço: t=0 no ombro, t=1 no pulso. */
  braco(t: number): P {
    const s = this.c.sh, a: P = [s - 10, 225 + 13 * this.c.br], b: P = [s + 20, 322], c: P = [s + 33, 408], u = 1 - t;
    return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]];
  }
  /** Contorno de um trecho do braço com folga. */
  tubo(t0: number, t1: number, folga: (u: number) => number): P[] {
    const fora: P[] = [], dentro: P[] = [];
    const N = 22;
    for (let i = 0; i <= N; i++) {
      const u = i / N, t = t0 + (t1 - t0) * u, p = this.braco(t), q = this.braco(t + 0.01);
      const dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy), w = this.larguraBraco(t) + folga(u);
      fora.push([p[0] + (dy / l) * w, p[1] - (dx / l) * w]);
      dentro.push([p[0] - (dy / l) * w, p[1] + (dx / l) * w]);
    }
    const topo: P[] = [];
    if (t0 === 0) {
      const p = this.braco(0), w = this.larguraBraco(0) + folga(0), a0 = Math.atan2(dentro[0][1] - p[1], dentro[0][0] - p[0]);
      for (let i = 1; i < 10; i++) topo.push([p[0] + Math.cos(a0 + (Math.PI * i) / 10) * w, p[1] + Math.sin(a0 + (Math.PI * i) / 10) * w]);
    }
    return [...topo, ...fora, ...dentro.reverse()];
  }
}

const r = (n: number) => Math.round(n * 10) / 10;
export const caminho = (p: P[], fecha = true) => 'M' + p.map(([x, y]) => r(200 + x) + ' ' + r(y)).join('L') + (fecha ? 'Z' : '');
export const inteiro = (m: P[]) => caminho([...m, ...m.slice().reverse().map(([x, y]) => [-x, y] as P)]);
export function quad(a: P, c: P, b: P, n = 10): P[] {
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n, u = 1 - t;
    return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]] as P;
  });
}

/** Contornos do pé, do peito do pé até o calcanhar. Origem: centro do tornozelo; dedos para +x. */
export const PE_RETO = 'C11 7 22 12 33 17Q45 22 44 29Q43 33 38 33L-6 33Q-12 32 -11 24Q-11 12 -9 -4';
export const PE_SALTO = 'C15 13 27 29 38 39Q50 47 49 52Q48 54 44 54L30 54C19 52 5 39 -8 25Q-13 12 -9 -4';

/** A pele. O contorno vai todo por baixo, para braços e tronco se unirem sem emenda. */
export function pele(g: Geo, cor: string, salto: boolean): { corpo: string; antebracos: string; maos: string } {
  const s = g.c.sh;
  const m: P[] = [[0, 170], [13, 170], ...quad([13, 196], [14, 206], [s - 9, 222]), ...quad([s - 9, 222], [s, 226], [s, 240])];
  for (let y = 246; y <= TORNOZELO; y += 6) m.push([g.P(y), y]);
  for (let y = TORNOZELO; y >= VIRILHA; y -= 6) m.push([g.I(y), y]);
  const tronco = inteiro(m), braco = caminho(g.tubo(0, 1, () => 0));
  const pe = 'M-9 -6L9 -6' + (salto ? PE_SALTO : PE_RETO) + 'Z', noPe = 'transform="translate(' + (200 + g.ax) + ' 676)"';
  const [wx, wy] = g.braco(1), noPulso = 'transform="translate(' + (200 + wx) + ' ' + wy + ') rotate(-5) scale(' + (0.92 + g.c.br * 0.1) + ')"';
  const mao = 'M-7 -4C-9 6 -9 14 -8 22Q-7 34 -2 38Q4 40 7 32Q10 20 8 8L7 -4Z', dedao = 'M-6 3Q-14 9 -14 20Q-13 25 -10 23Q-7 18 -5 15Z';
  const t = 'stroke="' + escuro(cor, 0.45) + '" stroke-width="4" stroke-linejoin="round" ';
  const sombra = mistura(cor, '#8a2048', 0.2);
  const lados = (e: string) => espelho(forma(braco, cor, e) + forma(pe, cor, e + noPe));
  const corpo = forma(tronco, cor, t) + lados(t) + forma(tronco, cor) + lados('') +
    forma('M187 190Q200 204 213 190L214 200Q200 216 186 200Z', sombra) +
    espelho(linha('M206 226Q216 221 ' + (190 + s * 0.8) + ' 226', sombra, 2) + linha('M' + (200 + g.ax - 5) + ' 548q6 5 12 0', sombra, 2) +
      (salto ? '' : '<g ' + noPe + '>' + linha('M30 32v-5M35 32v-5M39.500 31v-4', sombra, 1.3) + '</g>'));
  const maos = espelho('<g ' + noPulso + '>' + forma(dedao, cor, t) + linha(mao.slice(0, -1), escuro(cor, 0.45), 4) + forma(mao + dedao, cor) + linha('M-3 37V25M2 38V25M-6 14Q-8 18 -10 22', sombra, 1.4) + '</g>');
  // Repetido por cima das saias largas, que senão cobririam o braço.
  const ab = g.tubo(0.42, 1, () => 0), n = ab.length / 2, trac = escuro(cor, 0.45);
  const antebracos = espelho(linha(caminho(ab.slice(0, n), false), trac, 4) + linha(caminho(ab.slice(n), false), trac, 4) + forma(caminho(ab), cor)).replaceAll('stroke-linecap="round"', 'stroke-linecap="butt"');
  return { corpo, antebracos, maos };
}
