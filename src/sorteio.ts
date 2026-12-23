/** Personagem surpresa: sorteia tudo, mas com cores que combinam. */
import { CABELOS, FRANJAS } from './cabelos';
import { CENARIOS } from './cenarios';
import { CORPOS, PELES } from './corpo';
import { ACERVO, inicial, trocar, Vaga, vestir, Visual } from './personagem';
import { CALCAS, SAIAS, SALTOS, SAPATOS, SHORTS } from './roupas';
import { BOCAS, CILIOS, NARIZES, OLHOS, SOBRANCELHAS } from './rosto';

const PALETAS = [
  ['#e5174f', '#ffc2d4', '#7b1035', '#ffffff'], ['#1f8a8c', '#ffd84d', '#fdf3e7', '#f2542d'], ['#26222b', '#ffffff', '#e5174f', '#d5d9e2'],
  ['#2d4bc9', '#ffffff', '#ffd84d', '#8fb8ea'], ['#c99a66', '#fdf3e7', '#6b4a3a', '#1f8a5b'], ['#c9a7eb', '#ffc2d4', '#3a4a8c', '#ffffff'],
  ['#f2542d', '#ffd84d', '#7b1035', '#ffc2d4'], ['#1f8a5b', '#fdf3e7', '#ff7fa5', '#26222b'], ['#5b84b8', '#ffffff', '#f2542d', '#2f3560'],
];
export const NOMES = ['Alex', 'Ariel', 'Bento', 'Cacau', 'Cris', 'Dandara', 'Duda', 'Elis', 'Flora', 'Gabi', 'Iara', 'Jade', 'Juca', 'Kai', 'Lia', 'Lua', 'Malu', 'Maya', 'Nina', 'Noah', 'Olívia', 'Pilar', 'Ravi', 'Rio', 'Sol', 'Téo', 'Uli', 'Valen', 'Yuri', 'Zoe'];
export const um = <T>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)];
const chance = (p: number) => Math.random() < p;

export function sortear(): Visual {
  const pal = um(PALETAS);
  let v: Visual = {
    ...inicial(), pecas: {}, corpo: Math.floor(Math.random() * CORPOS.length), pele: um(PELES.slice(0, 10)),
    olhos: um(OLHOS).id, corOlhos: um(['#6b3f22', '#3a2416', '#3f7a4f', '#3a6fb0', '#8a6a2a', '#5f6f80']), cilios: um(CILIOS).id, sobrancelha: um(SOBRANCELHAS).id, nariz: um(NARIZES).id, boca: um(BOCAS.slice(0, 7)).id,
    batom: chance(0.5) ? um(['#c2143f', '#e5174f', '#a63a4a', '#e0607a']) : '', sombra: chance(0.35) ? um([...pal]) : '',
    cabelo: um(CABELOS.slice(2)).id, franja: um(FRANJAS).id, corCabelo: chance(0.8) ? um(['#1d1518', '#4a2418', '#7a4526', '#d9a441', '#a63a1e', '#2e1c16']) : um(['#e88ab5', '#6f7be0', '#2fa39a', '#b46be0']),
    mechas: chance(0.2) ? um(['#ffe9b0', '#ff7fa5', '#8fd3f5']) : '', dentro: chance(0.6), cenario: um(CENARIOS).id,
  };
  const por = (vaga: Vaga, id: string, i: number) => {
    const p = vestir(vaga, id);
    if (p.pat !== 'jeans') { p.c1 = pal[i % 4]; p.c2 = pal[(i + 1) % 4]; if (p.pat === 'liso' && chance(0.2)) p.pat = um(['listras', 'bolinhas', 'floral', 'xadrez', 'vichy']); }
    v = trocar(v, vaga, p);
  };
  const extra = (vaga: Vaga, p: number, i: number) => { if (chance(p)) por(vaga, um(ACERVO[vaga]).id, i); };
  if (chance(0.3)) por('vestido', um(ACERVO.vestido).id, 0);
  if (!v.pecas.vestido) { por('blusa', um(ACERVO.blusa).id, 0); por('baixo', um(um([CALCAS, CALCAS, SHORTS, SAIAS])).id, 1); }
  else extra('blusa', ['jardineira', 'salopete'].includes(v.pecas.vestido.id) ? 1 : 0, 3);
  por('pes', um(chance(0.5) ? SALTOS : SAPATOS).id, 2);
  extra('casaco', 0.25, 2); extra('meia', 0.15, 3); extra('oculos', 0.2, 2); extra('chapeu', 0.25, 0); extra('brinco', 0.5, 3); extra('colar', 0.35, 3); extra('bolsa', 0.3, 2);
  return v;
}
