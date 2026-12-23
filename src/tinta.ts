/** Cores, estampas e o "pincel" que desenha cada peça com sombra e contorno. */
export interface Tinta { c1: string; c2: string; pat: string }

const num = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export function mistura(a: string, b: string, t: number): string {
  const x = num(a), y = num(b);
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
}
export const escuro = (c: string, t = 0.42) => mistura(c, '#2a0a24', t);
export const claro = (c: string, t = 0.35) => mistura(c, '#ffffff', t);
export const lisa = (c1: string, c2 = '#ffffff'): Tinta => ({ c1, c2, pat: 'liso' });

export const ESTAMPAS: [string, string][] = [
  ['liso', 'Liso'], ['listras', 'Listras'], ['risca', 'Risca'], ['bolinhas', 'Bolinhas'], ['xadrez', 'Xadrez'],
  ['vichy', 'Vichy'], ['floral', 'Floral'], ['coracoes', 'Corações'], ['estrelas', 'Estrelas'],
  ['onca', 'Oncinha'], ['jeans', 'Jeans'], ['brilho', 'Brilho'],
];

export const CORACAO = 'M0 4C-7 -1 -5 -7 -1.6 -6Q0 -5.4 0 -3.6Q0 -5.4 1.6 -6C5 -7 7 -1 0 4Z';
export const ESTRELA = 'M0 -6L1.8 -1.9L6 -1.8L2.8 1L4 5.4L0 3L-4 5.4L-2.8 1L-6 -1.8L-1.8 -1.9Z';

function azulejo(pat: string, c: string): [number, string] {
  const em = (d: string, x: number, y: number, s = 1) => '<path d="' + d + '" transform="translate(' + x + ' ' + y + ') scale(' + s + ')" fill="' + c + '"/>';
  switch (pat) {
    case 'listras': return [14, '<rect width="14" height="6" fill="' + c + '"/>'];
    case 'risca': return [10, '<rect width="1.8" height="10" fill="' + c + '"/>'];
    case 'bolinhas': return [16, '<circle cx="4" cy="4" r="2.8" fill="' + c + '"/><circle cx="12" cy="12" r="2.8" fill="' + c + '"/>'];
    case 'xadrez': return [26, '<g fill="' + c + '"><rect width="26" height="9" opacity=".45"/><rect width="9" height="26" opacity=".45"/><rect y="16" width="26" height="1.6"/><rect x="16" width="1.6" height="26"/></g>'];
    case 'vichy': return [14, '<g fill="' + c + '" opacity=".55"><rect width="14" height="7"/><rect width="7" height="14"/></g>'];
    case 'floral': {
      const flor = (x: number, y: number) => '<g transform="translate(' + x + ' ' + y + ')" fill="' + c + '">' + [0, 72, 144, 216, 288].map((a) => '<ellipse cy="-3.4" rx="2.2" ry="3.2" transform="rotate(' + a + ')"/>').join('') + '<circle r="1.7" fill="#ffd84d"/></g>';
      return [28, flor(8, 8) + flor(22, 22)];
    }
    case 'coracoes': return [22, em(CORACAO, 6, 7) + em(CORACAO, 17, 18)];
    case 'estrelas': return [22, em(ESTRELA, 6, 7, 0.8) + em(ESTRELA, 17, 18, 0.6)];
    case 'onca': return [24, '<g fill="none" stroke="' + c + '" stroke-width="2.6" stroke-linecap="round"><path d="M4 6q3 -4 6 -1M3 9q2 4 6 2M16 17q4 -3 6 1M15 20q3 3 6 1M17 4l2 1M6 19l1 2"/></g>'];
    case 'jeans': return [5, '<path d="M0 5L5 0" stroke="' + c + '" stroke-width=".7" opacity=".45"/>'];
    case 'brilho': return [20, '<g fill="' + c + '"><path d="M5 1L6 5L10 6L6 7L5 11L4 7L0 6L4 5Z"/><circle cx="15" cy="15" r="1.4"/><circle cx="16" cy="4" r=".9"/><circle cx="6" cy="16" r="1"/></g>'];
    default: return [0, ''];
  }
}

let serie = 0;
/** Um pincel por desenho: guarda as definições (recortes e estampas) com ids únicos na página. */
export class Pincel {
  defs = '';
  private n = 0;
  private uid = 'd' + (serie++).toString(36);
  id() { return this.uid + '_' + this.n++; }

  /** Peça completa: cor, estampa, sombra à direita, detalhes recortados dentro dela e contorno. */
  peca(d: string, t: Tinta, dentro = '', sombra = 0.13): string {
    const id = this.id();
    this.defs += '<clipPath id="' + id + '"><path d="' + d + '"/></clipPath>';
    let s = '<path d="' + d + '" fill="' + t.c1 + '"/>';
    const [lado, arte] = azulejo(t.pat, t.c2);
    if (lado) {
      const pid = this.id();
      this.defs += '<pattern id="' + pid + '" width="' + lado + '" height="' + lado + '" patternUnits="userSpaceOnUse">' + arte + '</pattern>';
      s += '<path d="' + d + '" fill="url(#' + pid + ')"/>';
    }
    return s + '<g clip-path="url(#' + id + ')"><path d="' + d + '" fill="none" stroke="#2a0a24" stroke-opacity="' + sombra +
      '" stroke-width="16" transform="translate(5 -3)"/>' + dentro + '</g><path d="' + d + '" fill="none" stroke="' + escuro(t.c1) +
      '" stroke-width="2" stroke-linejoin="round"/>';
  }
}

export const linha = (d: string, c: string, w = 1.6, op = 1) =>
  '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (op < 1 ? ' opacity="' + op + '"' : '') + '/>';
export const forma = (d: string, c: string, extra = '') => '<path d="' + d + '" fill="' + c + '" ' + extra + '/>';
/** Repete o desenho espelhado no outro lado do corpo. */
export const espelho = (s: string) => s + '<g transform="translate(400 0) scale(-1 1)">' + s + '</g>';
