/** Cabelos: a parte de trás (comprimento) e a franja se combinam livremente. */
import { linha, espelho, escuro, forma, Pincel, Tinta } from './tinta';
import type { Traco } from './rosto';

interface Costas extends Traco { tras?: (f: F) => string; frente?: (f: F) => string; topo?: (f: F) => string; /** Sem franja nem volume no topo. */ rente?: number; alto?: number }
interface F { p: (d: string, fios?: string) => string; m: (d: string, w?: number) => string; bolas: (xs: number[][], r?: number) => string; t: Tinta }

const LISO = (y: number, a = 66, b = 70) => 'M200 46C250 44 ' + (200 + a) + ' 88 ' + (200 + a) + ' 140L' + (200 + b) + ' ' + y + 'Q' + (200 + b - 26) + ' ' + (y + 12) + ' 200 ' + (y + 8) + 'Q' + (200 - b + 26) + ' ' + (y + 12) + ' ' + (200 - b) + ' ' + y + 'L' + (200 - a) + ' 140C' + (200 - a) + ' 88 150 44 200 46Z';
const FIOS = (y: number) => [-52, -38, 38, 52].map((x) => 'M' + (200 + x) + ' 150L' + (200 + x * 1.06) + ' ' + y).join('');
const ondas = (y: number) => {
  const passo = 34, n = Math.round((y - 130) / passo);
  let d = 'M200 46C250 44 266 84 264 130', e = '';
  for (let i = 0; i < n; i++) d += 'q' + (i % 2 ? '-14 17 2 34' : '18 17 2 34');
  d += 'Q236 ' + (y + 22) + ' 200 ' + (y + 8) + 'Q164 ' + (y + 22) + ' ' + (136 - n * 2) + ' ' + (130 + n * passo);
  for (let i = n - 1; i >= 0; i--) e += 'q' + (i % 2 ? '14 -17 2 -34' : '-18 -17 2 -34');
  return d + e + 'C134 84 150 44 200 46Z';
};
const FIOSONDA = (y: number) => [-50, -34, 36, 52].map((x, j) => { let d = 'M' + (200 + x) + ' 150'; for (let v = 150, i = j; v < y - 30; v += 32, i++) d += 'q' + (i % 2 ? '-9 16 0 32' : '9 16 0 32'); return d; }).join('');
const mechaFrente = (y: number, w = 20) => 'M250 118C262 150 252 176 ' + (252 + w / 4) + ' 210C' + (256 + w / 3) + ' 240 254 ' + (y - 30) + ' 244 ' + y + 'C236 ' + (y - 24) + ' ' + (250 - w) + ' 236 ' + (252 - w * 0.6) + ' 206C246 176 246 150 244 124Z';
const tranca = (f: F, x: number, y0: number, n: number, dx = 0) => {
  let s = '';
  for (let i = 0; i < n; i++) { const y = y0 + i * 17, q = x + dx * i, w = 11 - i * 0.35; s += f.p('M' + q + ' ' + (y + 22) + 'Q' + (q - w * 1.7) + ' ' + (y + 12) + ' ' + (q - w) + ' ' + y + 'Q' + q + ' ' + (y + 2) + ' ' + q + ' ' + (y + 8) + 'Q' + q + ' ' + (y + 2) + ' ' + (q + w) + ' ' + y + 'Q' + (q + w * 1.7) + ' ' + (y + 12) + ' ' + q + ' ' + (y + 22) + 'Z', f.m('M' + (q - w * 0.7) + ' ' + (y + 7) + 'Q' + (q - 3) + ' ' + (y + 11) + ' ' + q + ' ' + (y + 18), 1.3)); }
  const y = y0 + n * 17 + 4, q = x + dx * n;
  return s + f.p('M' + (q - 5) + ' ' + y + 'Q' + (q - 10) + ' ' + (y + 16) + ' ' + q + ' ' + (y + 28) + 'Q' + (q + 10) + ' ' + (y + 16) + ' ' + (q + 5) + ' ' + y + 'Z') + '<rect x="' + (q - 6) + '" y="' + (y - 4) + '" width="12" height="7" rx="3" fill="#e5174f"/>';
};
const anel = (n: number, cx: number, cy: number, rx: number, ry: number, r: number, a0 = 0, a1 = 360) => Array.from({ length: n }, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a), r]; });
const coque = (f: F, x: number, y: number, r: number) => f.p('M' + (x - r) + ' ' + y + 'a' + r + ' ' + r * 0.92 + ' 0 1 1 ' + 2 * r + ' 0a' + r + ' ' + r * 0.92 + ' 0 1 1 ' + -2 * r + ' 0Z', f.m('M' + (x - r * 0.6) + ' ' + (y + r * 0.3) + 'Q' + x + ' ' + (y - r * 0.9) + ' ' + (x + r * 0.7) + ' ' + y + 'M' + (x - r * 0.3) + ' ' + (y + r * 0.6) + 'Q' + (x + r * 0.2) + ' ' + (y - r * 0.2) + ' ' + (x + r * 0.5) + ' ' + (y + r * 0.6)));
const cachosLongos = (y: number) => { const p: number[][] = anel(11, 200, 112, 62, 54, 20, 170, 370); for (let v = 140, i = 0; v < y; v += 21, i++) { const x = 62 + (i % 2) * 7 + Math.min(8, i * 1.5); p.push([200 - x, v, 18], [200 + x, v, 18], [200 - x + 26, v + 8, 18], [200 + x - 26, v + 8, 18], [200, v, 24]); } return p; };

export const CABELOS: Costas[] = [
  { id: 'careca', nome: 'Careca', rente: 0 },
  { id: 'raspado', nome: 'Raspado', rente: 0.55 },
  { id: 'curtinho', nome: 'Curtinho', tras: (f) => f.p('M200 46C248 44 262 84 259 130Q258 150 248 160L152 160Q142 150 141 130C138 84 152 44 200 46Z') },
  { id: 'pixie', nome: 'Pixie', tras: (f) => f.p('M200 44C252 42 266 86 262 134Q262 156 250 174L244 162L238 178L162 178L156 162L150 174Q138 156 138 134C134 86 148 42 200 44Z') },
  { id: 'chanel', nome: 'Chanel', tras: (f) => f.p(LISO(186, 66, 70), f.m(FIOS(180))), frente: (f) => espelho(f.p('M247 112C262 130 268 160 268 188Q256 194 246 186Q252 150 243 122Z', f.m('M254 130Q262 160 258 186'))) },
  { id: 'chanelbico', nome: 'Chanel de bico', tras: (f) => f.p('M200 46C250 44 266 88 264 140L256 168H144L136 140C134 88 150 44 200 46Z'), frente: (f) => espelho(f.p('M247 112C264 134 268 176 260 212Q250 196 244 184Q250 150 243 122Z', f.m('M254 130Q260 170 258 200'))) },
  { id: 'medio', nome: 'Médio', tras: (f) => f.p(LISO(236, 66, 68), f.m(FIOS(230))) },
  { id: 'medioondas', nome: 'Médio ondulado', tras: (f) => f.p(ondas(232), f.m(FIOSONDA(236))) },
  { id: 'liso', nome: 'Longo liso', tras: (f) => f.p(LISO(326, 66, 72), f.m(FIOS(320))), frente: (f) => espelho(f.p(mechaFrente(300), f.m('M250 140Q256 200 247 280'))) },
  { id: 'longoondas', nome: 'Longo ondulado', tras: (f) => f.p(ondas(334), f.m(FIOSONDA(340))), frente: (f) => espelho(f.p('M250 118C266 146 246 168 258 194C270 222 246 238 256 262C262 282 250 296 240 304C244 286 230 274 236 252C242 230 228 214 236 192C244 168 246 150 243 124Z', f.m('M251 140C258 160 240 180 249 204C256 226 238 240 247 276'))) },
  { id: 'sereia', nome: 'Longuíssimo', tras: (f) => f.p(ondas(440), f.m(FIOSONDA(446))), frente: (f) => espelho(f.p(mechaFrente(360, 26), f.m('M250 140Q258 220 246 330'))) },
  { id: 'camadas', nome: 'Em camadas', tras: (f) => f.p('M200 46C250 44 266 88 266 136L286 200L270 196L288 254L268 246L274 304L250 290L232 314H168L150 290L126 304L132 246L112 254L130 196L114 200L134 136C134 88 150 44 200 46Z', f.m(FIOS(290))) },
  { id: 'cachosmedio', nome: 'Cacheado médio', tras: (f) => f.bolas(cachosLongos(196)), alto: 1 },
  { id: 'cachoslongo', nome: 'Cacheado longo', tras: (f) => f.bolas(cachosLongos(310)), frente: (f) => espelho(f.bolas([[250, 176, 11], [256, 194, 12], [250, 212, 12], [256, 231, 12], [249, 249, 11], [253, 266, 9]])), alto: 1 },
  { id: 'black', nome: 'Black power', tras: (f) => f.bolas([[200, 108, 78], ...anel(18, 200, 106, 74, 70, 21)]), alto: 2 },
  { id: 'blackcurto', nome: 'Crespo curto', tras: (f) => f.bolas([[200, 104, 58], ...anel(16, 200, 104, 54, 52, 15, 150, 390)]), alto: 1 },
  { id: 'puffs', nome: 'Afro puffs', tras: (f) => f.p(LISO(140, 58, 54)) + espelho(f.bolas([[262, 62, 28], ...anel(9, 262, 62, 25, 24, 12)])) },
  { id: 'rabo', nome: 'Rabo de cavalo alto', tras: (f) => f.p('M200 40C236 14 292 34 292 96C292 160 306 210 282 268C280 220 262 190 262 140C262 90 240 62 206 60Z', f.m('M226 40C280 50 272 130 280 180C286 210 284 230 282 250M240 50C262 90 262 130 276 190')) + f.p('M200 46C248 44 262 84 259 130Q258 150 248 156H152Q142 150 141 130C138 84 152 44 200 46Z'), topo: () => '<rect x="190" y="38" width="26" height="11" rx="5" fill="#e5174f" transform="rotate(12 203 43)"/>' },
  { id: 'rabobaixo', nome: 'Rabo lateral', tras: (f) => f.p(LISO(164, 60, 48)), frente: (f) => f.p('M243 160C268 170 276 206 268 244C264 270 262 284 246 302C250 270 236 256 238 226C238 204 230 184 232 172Z', f.m('M248 172C262 200 250 240 252 284M240 176C250 200 244 230 250 262')) + '<rect x="230" y="162" width="20" height="10" rx="5" fill="#e5174f" transform="rotate(32 240 167)"/>' },
  { id: 'marias', nome: 'Maria-chiquinha', tras: (f) => f.p(LISO(150, 60, 54)) + espelho(f.p('M252 86C290 70 310 110 302 160C298 200 304 220 288 252C282 226 262 210 264 170C266 130 262 110 250 100Z', f.m('M262 92C292 100 284 150 288 190C290 210 290 226 288 240M258 98C274 120 272 160 278 200')) + '<circle cx="256" cy="93" r="8" fill="#e5174f" stroke="#7b1035" stroke-width="1.500"/>') },
  { id: 'coque', nome: 'Coque alto', tras: (f) => coque(f, 200, 34, 29) + f.p(LISO(150, 60, 52)) },
  { id: 'coquebaixo', nome: 'Coque baixo', tras: (f) => coque(f, 200, 182, 40) + f.p(LISO(154, 60, 52)) },
  { id: 'coques', nome: 'Coquinhos', tras: (f) => f.p(LISO(150, 60, 54)) + espelho(coque(f, 250, 52, 24)) },
  { id: 'coqueslongo', nome: 'Coquinhos com longo', tras: (f) => f.p(LISO(316, 66, 70), f.m(FIOS(310))) + espelho(coque(f, 248, 50, 21)), frente: (f) => espelho(f.p(mechaFrente(288), f.m('M250 140Q256 200 247 270'))) },
  { id: 'meiopreso', nome: 'Meio preso', tras: (f) => coque(f, 200, 36, 22) + f.p(ondas(300), f.m(FIOSONDA(306))) },
  { id: 'tranca', nome: 'Trança lateral', tras: (f) => f.p(LISO(168, 62, 50)), frente: (f) => tranca(f, 246, 168, 8, 0.4) },
  { id: 'trancas', nome: 'Duas tranças', tras: (f) => f.p(LISO(166, 62, 54)), frente: (f) => espelho(tranca(f, 250, 164, 7, 0.6)) },
  { id: 'boxbraids', nome: 'Box braids', tras: (f) => f.p(LISO(150, 62, 60)) + [-62, -50, -38, -26, 26, 38, 50, 62].map((x) => { const X = 200 + x; return f.p('M' + (X - 6) + ' 110H' + (X + 6) + 'L' + (X + 7) + ' 330Q' + X + ' 344 ' + (X - 7) + ' 330Z', f.m(Array.from({ length: 21 }, (_, i) => 'M' + (X - 7) + ' ' + (118 + i * 11) + 'l7 5l7 -5').join(''), 1.4)); }).join('') },
  { id: 'dreads', nome: 'Dreads', tras: (f) => f.p(LISO(150, 62, 60)) + [-70, -56, -42, -26, 26, 42, 56, 70].map((x, i) => { const X = 200 + x * 0.9, y = 236 + (i % 3) * 14; return f.p('M' + (X - 7) + ' 100C' + (X - 12) + ' 160 ' + (X - 3) + ' 190 ' + (X - 8) + ' ' + y + 'Q' + X + ' ' + (y + 13) + ' ' + (X + 8) + ' ' + y + 'C' + (X + 11) + ' 190 ' + (X + 4) + ' 160 ' + (X + 7) + ' 100Z', f.m([130, 150, 170, 190, 210, 230].map((v) => 'M' + (X - 8) + ' ' + v + 'q8 5 17 -1').join(''), 1.5)); }).join('') },
  { id: 'moicano', nome: 'Moicano', rente: 0.3, topo: (f) => f.p('M184 88C176 60 170 34 178 6L188 22L194 -6L203 16L214 -4L215 22L226 8C230 36 224 62 216 88Q200 80 184 88Z', f.m('M192 80L190 30M201 78L202 24M210 80L214 32')) },
  { id: 'undercut', nome: 'Undercut', rente: 0.3, topo: (f) => f.p('M150 100C146 60 176 34 214 38C250 40 262 66 256 104C250 88 236 80 220 80C196 84 172 76 150 100Z', f.m('M160 82Q190 52 236 58M170 78Q200 64 246 78')) },
];

interface Franja extends Traco { d: string; fios: string; bolas?: number[][] }
const TOPO = 'M145 134C136 84 156 45 200 45C244 45 264 84 255 134';
const fr = (id: string, nome: string, d: string, fios: string, bolas?: number[][]): Franja => ({ id, nome, d: TOPO + d + 'Z', fios, bolas });
export const FRANJAS: Franja[] = [
  fr('meio', 'Dividido ao meio', 'C252 104 232 88 200 74C168 88 148 104 145 134', 'M200 50V74M206 62Q236 72 248 104M194 62Q164 72 152 104'),
  fr('lado', 'Dividido de lado', 'C252 106 226 94 178 72C162 86 150 104 145 134', 'M178 50V72M186 62Q230 72 249 106M192 56Q236 62 252 96M172 64Q156 80 150 106'),
  fr('tras', 'Para trás', 'C250 104 240 82 220 78Q200 72 180 78C160 82 150 104 145 134', 'M182 76Q184 58 192 48M200 74V47M218 76Q216 58 208 48M234 84Q230 64 222 54M166 84Q170 64 178 54'),
  fr('reta', 'Franja reta', 'Q252 118 247 106L246 116Q200 124 154 116L153 106Q148 118 145 134', 'M172 116Q172 84 184 58M190 119Q190 84 194 56M210 119Q210 84 206 56M228 116Q228 84 216 58'),
  fr('cortina', 'Cortina', 'Q256 150 246 144C240 116 222 104 201 76C178 104 160 116 154 144Q144 150 145 134', 'M200 50V76M206 72Q236 92 249 136M194 72Q164 92 151 136'),
  fr('varrida', 'De lado', 'C253 104 240 84 232 80C214 112 180 122 152 124L147 134', 'M232 80C216 70 200 58 180 54M226 88C200 100 172 106 152 108M222 78C200 88 170 90 150 96'),
  fr('desfiada', 'Desfiada', 'L247 106L240 119L232 104L224 121L213 105L204 122L193 105L184 121L174 104L164 119L154 106L145 134', 'M232 104Q226 76 214 58M213 105Q212 80 206 56M193 105Q190 80 192 56M174 104Q174 78 184 58'),
  fr('topete', 'Topete', 'C250 108 244 88 238 84C214 90 184 88 164 82C152 96 148 112 145 134', ''),
  fr('mechas', 'Mechas soltas', 'C254 160 256 176 249 190C240 168 246 146 242 118C236 96 220 86 200 74C180 86 164 96 158 118C154 146 160 168 151 190C144 176 146 160 145 134', 'M200 50V74M206 66Q236 76 247 120Q250 150 249 176M194 66Q164 76 153 120Q150 150 151 176'),
  fr('cachos', 'Cachinhos', 'C250 104 240 82 220 78Q200 72 180 78C160 82 150 104 145 134', '', [[156, 92, 14], [172, 78, 15], [190, 70, 15], [210, 70, 15], [228, 78, 15], [244, 92, 14], [164, 104, 10], [182, 96, 12], [201, 91, 13], [220, 96, 12], [237, 104, 10]]),
  fr('coracaof', 'Emo', 'C253 100 246 84 238 78C224 120 190 146 150 150L145 134', 'M238 78C224 66 204 56 186 54M232 90C210 118 180 130 152 134M228 80C204 104 176 112 150 114'),
];

export interface Desenho { tras: string; franja: string; frente: string }
export function cabelo(id: string, franja: string, t: Tinta, k: Pincel, comChapeu: boolean): Desenho {
  const c = CABELOS.find((x) => x.id === id) ?? CABELOS[0], esc = escuro(t.c1), mecha = t.c2 !== t.c1;
  const f: F = {
    t,
    p: (d, fios = '') => k.peca(d, { c1: t.c1, c2: t.c1, pat: 'liso' }, fios, 0.1),
    m: (d, w = 1.7) => (mecha && w > 1.6 ? linha(d, t.c2, 6.5, 0.95) : '') + linha(d, esc, w, 0.45),
    bolas: (xs) => xs.map(([x, y, r]) => '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + r + '" fill="' + esc + '"/>').join('') +
      xs.map(([x, y, r], i) => '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (r - 1.8) + '" fill="' + (mecha && i % 4 === 1 && r < 40 ? t.c2 : t.c1) + '"/>').join('') +
      linha(xs.filter((q) => q[2] < 40).map(([x, y, r]) => 'M' + (x - r * 0.45).toFixed(1) + ' ' + (y + r * 0.1).toFixed(1) + 'a' + r * 0.45 + ' ' + r * 0.45 + ' 0 1 1 ' + r * 0.7 + ' ' + r * 0.35).join(''), esc, 1.4, 0.4),
  };
  if (c.rente !== undefined) {
    const base = c.rente ? forma('M147 122C143 82 164 58 200 58C236 58 257 82 253 122C250 104 240 84 220 80Q200 76 180 80C160 84 150 104 147 122Z', t.c1, 'opacity="' + c.rente + '"') : '';
    return { tras: '', franja: base + (comChapeu || !c.topo ? '' : c.topo(f)), frente: '' };
  }
  const q = FRANJAS.find((x) => x.id === franja) ?? FRANJAS[0];
  let topo = f.p(q.d, f.m(q.fios)) + (comChapeu ? '' : (c.topo?.(f) ?? ''));
  if (q.id === 'topete' && !comChapeu) topo += f.p('M160 88C146 60 164 28 208 28C246 28 262 56 246 88C234 72 212 92 160 88Z', f.m('M170 78C176 50 206 40 238 58M178 84C196 64 220 58 244 76'));
  if (q.bolas) topo += f.bolas(comChapeu ? q.bolas.filter((b) => b[1] > 88) : q.bolas);
  return { tras: c.tras?.(f) ?? '', franja: topo, frente: c.frente?.(f) ?? '' };
}
