import { describe, expect, it } from 'vitest';
import { ACERVO, inicial, limpar, miolo, trocar, VAGAS, vestir } from '../src/personagem';
import { CORPOS } from '../src/corpo';
import { CABELOS, FRANJAS } from '../src/cabelos';
import { BOCAS, BARBAS, MARCAS, OLHOS } from '../src/rosto';

const ruim = /NaN|undefined|Infinity|null/;
describe('desenho', () => {
  it('toda peça sai sem coordenada quebrada em todo corpo', () => {
    for (let corpo = 0; corpo < CORPOS.length; corpo++) for (const v of VAGAS) for (const i of ACERVO[v]) for (const dentro of [true, false])
      expect(miolo({ ...trocar(inicial(), v, vestir(v, i.id)), corpo, dentro }), v + ':' + i.id).not.toMatch(ruim);
  });
  it('cabelos, franjas e rostos', () => {
    for (const c of CABELOS) for (const f of FRANJAS) expect(miolo({ ...inicial(), cabelo: c.id, franja: f.id, mechas: '#ff0000' })).not.toMatch(ruim);
    for (const o of OLHOS) for (const b of BOCAS) expect(miolo({ ...inicial(), olhos: o.id, boca: b.id })).not.toMatch(ruim);
    for (const m of MARCAS) for (const b of BARBAS) expect(miolo({ ...inicial(), marcas: m.id, barba: b.id })).not.toMatch(ruim);
  });
  it('ids não se repetem dentro de cada acervo', () => {
    for (const v of VAGAS) expect(new Set(ACERVO[v].map((i) => i.id)).size).toBe(ACERVO[v].length);
  });
});
describe('regras', () => {
  it('vestido tira blusa e calça; jardineira mantém a blusa', () => {
    const a = trocar(inicial(), 'vestido', vestir('vestido', 'gala'));
    expect([a.pecas.blusa, a.pecas.baixo]).toEqual([undefined, undefined]);
    const b = trocar(inicial(), 'vestido', vestir('vestido', 'jardineira'));
    expect(b.pecas.blusa).toBeDefined();
    expect(trocar(a, 'baixo', vestir('baixo', 'mini')).pecas.vestido).toBeUndefined();
  });
  it('registro estragado não injeta nada no desenho', () => {
    const v = limpar({ pele: '"><script>', corpo: 99, cabelo: 'x', pecas: { blusa: { id: 'camiseta', c1: '"/><b>', c2: 3, pat: 'zzz' }, pes: { id: 'nada' } } });
    expect(miolo(v)).not.toMatch(/<script|<b>/);
    expect(v.pecas.pes).toBeUndefined();
  });
  it('limpar preserva um personagem válido', () => expect(limpar(JSON.parse(JSON.stringify(inicial())))).toEqual(inicial()));
});
