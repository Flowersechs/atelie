/** O personagem salvo e como ele vira desenho. */
import { Acessorio, BOLSAS, BRINCOS, CHAPEUS, COLARES, COSTAS, OCULOS } from './acessorios';
import { cabelo, CABELOS, FRANJAS } from './cabelos';
import { CENARIOS } from './cenarios';
import { CORPOS, Geo, pele, PELES } from './corpo';
import { BLUSAS, CALCAS, Camadas, CASACOS, Item, malha, MEIAS, SAIAS, SALTOS, SAPATOS, SHORTS, VESTIDOS } from './roupas';
import { BARBAS, BOCAS, CILIOS, MARCAS, NARIZES, OLHOS, rosto, SOBRANCELHAS, Traco } from './rosto';
import { ESTAMPAS, Pincel, Tinta } from './tinta';

export type Vaga = 'blusa' | 'casaco' | 'baixo' | 'vestido' | 'pes' | 'meia' | 'oculos' | 'chapeu' | 'brinco' | 'colar' | 'bolsa' | 'costas';
export interface Peca extends Tinta { id: string }
export interface Visual {
  corpo: number; pele: string;
  olhos: string; corOlhos: string; cilios: string; sobrancelha: string; nariz: string; boca: string; batom: string; sombra: string; blush: string; marcas: string; barba: string;
  cabelo: string; franja: string; corCabelo: string; mechas: string;
  pecas: Partial<Record<Vaga, Peca>>; dentro: boolean; cenario: string;
}

export const ACERVO: Record<Vaga, (Item | Acessorio)[]> = {
  blusa: BLUSAS, casaco: CASACOS, baixo: [...CALCAS, ...SHORTS, ...SAIAS], vestido: VESTIDOS, pes: [...SAPATOS, ...SALTOS], meia: MEIAS,
  oculos: OCULOS, chapeu: CHAPEUS, brinco: BRINCOS, colar: COLARES, bolsa: BOLSAS, costas: COSTAS,
};
export const VAGAS = Object.keys(ACERVO) as Vaga[];
export const acha = (v: Vaga, id?: string) => ACERVO[v].find((i) => i.id === id);
export const vestir = (v: Vaga, id: string): Peca => { const [c1, c2, pat] = acha(v, id)!.cor; return { id, c1, c2, pat: pat ?? 'liso' }; };

export const inicial = (): Visual => ({
  corpo: 1, pele: PELES[3], olhos: 'amendoado', corOlhos: '#6b3f22', cilios: 'longos', sobrancelha: 'natural', nariz: 'botao', boca: 'sorriso', batom: '', sombra: '', blush: '#ff6f7d', marcas: 'nenhuma', barba: 'nenhuma',
  cabelo: 'longoondas', franja: 'cortina', corCabelo: '#4a2418', mechas: '',
  pecas: { blusa: { id: 'bufante', c1: '#ffd84d', c2: '#ffffff', pat: 'liso' }, baixo: { id: 'flare', c1: '#3f5f92', c2: '#f2b35e', pat: 'jeans' }, pes: { id: 'scarpin', c1: '#e5174f', c2: '#26222b', pat: 'liso' }, brinco: { id: 'argola', c1: '#f5c26b', c2: '#ffffff', pat: 'liso' } },
  dentro: true, cenario: 'estudio',
});

/** Aceita só valores conhecidos: um registro antigo ou estragado abre com o padrão no lugar. */
export function limpar(x: unknown): Visual {
  const o = (x && typeof x === 'object' ? x : {}) as Record<string, any>, p = inicial();
  const cor = (v: unknown, d: string, vazio = false) => (typeof v === 'string' && (/^#[0-9a-f]{6}$/i.test(v) || (vazio && v === '')) ? v : d);
  const um = (l: Traco[], v: unknown, d: string) => (l.some((i) => i.id === v) ? (v as string) : d);
  const pecas: Visual['pecas'] = {};
  for (const v of VAGAS) {
    const q = o.pecas?.[v];
    if (!q || !acha(v, q.id)) continue;
    const b = vestir(v, q.id);
    pecas[v] = { id: b.id, c1: cor(q.c1, b.c1), c2: cor(q.c2, b.c2), pat: ESTAMPAS.some((e) => e[0] === q.pat) ? q.pat : 'liso' };
  }
  return {
    corpo: Number.isInteger(o.corpo) && CORPOS[o.corpo] ? o.corpo : p.corpo, pele: cor(o.pele, p.pele),
    olhos: um(OLHOS, o.olhos, p.olhos), corOlhos: cor(o.corOlhos, p.corOlhos), cilios: um(CILIOS, o.cilios, p.cilios), sobrancelha: um(SOBRANCELHAS, o.sobrancelha, p.sobrancelha),
    nariz: um(NARIZES, o.nariz, p.nariz), boca: um(BOCAS, o.boca, p.boca), batom: cor(o.batom, '', true), sombra: cor(o.sombra, '', true), blush: cor(o.blush, '', true),
    marcas: um(MARCAS, o.marcas, 'nenhuma'), barba: um(BARBAS, o.barba, 'nenhuma'), cabelo: um(CABELOS, o.cabelo, p.cabelo), franja: um(FRANJAS, o.franja, p.franja),
    corCabelo: cor(o.corCabelo, p.corCabelo), mechas: cor(o.mechas, '', true), pecas, dentro: !!o.dentro, cenario: um(CENARIOS, o.cenario, p.cenario),
  };
}

/** Troca uma peça respeitando o que não se usa junto (vestido tira blusa e calça, e vice-versa). */
export function trocar(v: Visual, vaga: Vaga, peca: Peca | null): Visual {
  const pecas = { ...v.pecas };
  if (!peca) delete pecas[vaga];
  else {
    pecas[vaga] = peca;
    const solto = (id?: string) => !!(acha('vestido', id) as Item | undefined)?.comBlusa;
    if (vaga === 'vestido') { delete pecas.baixo; if (!solto(peca.id)) delete pecas.blusa; }
    if (vaga === 'baixo') delete pecas.vestido;
    if (vaga === 'blusa' && pecas.vestido && !solto(pecas.vestido.id)) delete pecas.vestido;
  }
  return { ...v, pecas };
}

export const QUADRO = '0 -40 400 780';

export function miolo(v: Visual): string {
  const g = new Geo(CORPOS[v.corpo]), k = new Pincel(), p = v.pecas;
  const item = (q: Vaga) => (p[q] ? (acha(q, p[q]!.id) as Item | undefined) : undefined);
  const calc = item('pes'), salto = !!calc?.salto, baixo = item('baixo'), vestido = item('vestido');
  const cos = vestido?.comBlusa ? vestido.cos : v.dentro ? baixo?.cos : undefined;
  const por = (q: Vaga, o = {}): Camadas => { const i = item(q); return i ? i.desenha(g, k, p[q]!, o) : {}; };
  const acs = (q: Vaga) => { const i = p[q] && (acha(q, p[q]!.id) as Acessorio | undefined); return i ? i.desenha(g, k, p[q]!) : {}; };
  const corpo = pele(g, v.pele, salto), blusa = por('blusa', { cos }), cas = por('casaco'), bx = por('baixo'), ves = por('vestido'), pe = por('pes').pe ?? '', meia = por('meia', { salto }).pe ?? '';
  const chapeu = p.chapeu && (acha('chapeu', p.chapeu.id) as Acessorio | undefined);
  const cab = cabelo(v.cabelo, v.franja, { c1: v.corCabelo, c2: v.mechas || v.corCabelo, pat: 'liso' }, k, !!chapeu?.cobre);
  const costas = acs('costas'), bolsa = acs('bolsa'), cha = acs('chapeu');
  const peDepois = !!baixo?.justa, semBlusa = !p.blusa && (!vestido || !!vestido.comBlusa), semBaixo = !p.baixo && !vestido;
  const quadril = [bx.baixo, ves.baixo].join('');
  const sobe = 34 - (calc?.solo ?? 34);
  const s = [
    costas.tras, bolsa.tras, cas.tras, cab.tras, corpo.corpo, malha(g, k, semBlusa, semBaixo), meia, peDepois ? '' : pe,
    cos ? blusa.tronco : '', quadril, quadril ? corpo.antebracos : '', peDepois ? pe : '', cos ? '' : blusa.tronco, blusa.manga, ves.tronco, ves.manga, costas.frente,
    acs('colar').frente, corpo.maos, cas.tronco, cas.manga, bolsa.frente,
    rosto(v, k), acs('oculos').frente, cab.franja, cab.frente, acs('brinco').frente, cha.frente,
  ].join('');
  return '<defs>' + k.defs + '</defs><ellipse cx="200" cy="712" rx="' + (g.ax + 62) + '" ry="10" fill="#2a0a24" opacity=".22"/><g transform="translate(0 ' + sobe + ')">' + s + '</g>';
}

const NS = 'xmlns="http://www.w3.org/2000/svg"';
export const desenho = (v: Visual, quadro = QUADRO) => '<svg ' + NS + ' viewBox="' + quadro + '" aria-hidden="true">' + miolo(v) + '</svg>';
export const fundo = (id: string, extra = '') => '<svg ' + NS + ' viewBox="0 0 600 800" ' + extra + ' aria-hidden="true">' + (CENARIOS.find((c) => c.id === id) ?? CENARIOS[0]).arte + '</svg>';
/** Retrato completo (fundo + personagem), usado na galeria e na imagem exportada. */
export const retrato = (v: Visual, tam = '') => '<svg ' + NS + ' viewBox="0 0 600 800" ' + tam + ' aria-hidden="true">' + (CENARIOS.find((c) => c.id === v.cenario) ?? CENARIOS[0]).arte + '<svg x="100" y="6" width="400" height="780" viewBox="' + QUADRO + '">' + miolo(v) + '</svg></svg>';
