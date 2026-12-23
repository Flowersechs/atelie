/**
 * Onde os personagens ficam guardados. Só a "receita" (peças e cores) é salva, e o desenho é refeito na hora.
 * - No app do iPhone: Preferences (UserDefaults), que o iOS não apaga para liberar espaço.
 * - No navegador: localStorage.
 * - Publicado como artifact no Claude: banco privado de quem está usando.
 */
import { Capacitor } from '@capacitor/core';
import { Preferences } from '@capacitor/preferences';
import { limpar, Visual } from './personagem';

export interface Registro { id: string; nome: string; visual: Visual; criado: number; editado: number; favorito: boolean }
interface Deposito { listar(): Promise<Registro[]>; gravar(r: Registro): Promise<void>; apagar(id: string): Promise<void> }

const PREFIXO = 'atelie:p:';
export function lerRegistro(x: unknown): Registro | null {
  const o = x as Partial<Registro> | null;
  if (!o || typeof o.id !== 'string' || !/^[\w-]{1,60}$/.test(o.id)) return null;
  return { id: o.id, nome: String(o.nome ?? '').slice(0, 40) || 'Sem nome', visual: limpar(o.visual), criado: Number(o.criado) || 0, editado: Number(o.editado) || 0, favorito: !!o.favorito };
}
const abrir = (t: string | null): Registro | null => { try { return t ? lerRegistro(JSON.parse(t)) : null; } catch { return null; } };
const so = (l: (Registro | null)[]) => l.filter((r): r is Registro => !!r);

export const local: Deposito = {
  listar: async () => so(Object.keys(localStorage).filter((k) => k.startsWith(PREFIXO)).map((k) => abrir(localStorage.getItem(k)))),
  gravar: async (r) => localStorage.setItem(PREFIXO + r.id, JSON.stringify(r)),
  apagar: async (id) => localStorage.removeItem(PREFIXO + id),
};
const nativo: Deposito = {
  listar: async () => { const { keys } = await Preferences.keys(); return so(await Promise.all(keys.filter((k) => k.startsWith(PREFIXO)).map(async (key) => abrir((await Preferences.get({ key })).value)))); },
  gravar: (r) => Preferences.set({ key: PREFIXO + r.id, value: JSON.stringify(r) }),
  apagar: (id) => Preferences.remove({ key: PREFIXO + id }),
};
async function nuvem(): Promise<Deposito | null> {
  const c = (window as any).claude;
  if (!c?.use) return null;
  const [db, user] = await Promise.all([c.use('db'), c.use('user')]);
  const eu = db && user ? await user.id() : null;
  if (!eu) return null;
  const base = 'data/users/' + eu;
  return {
    listar: async () => so((await db.collection(base).get()).docs.map((d: any) => lerRegistro(d.data()))),
    gravar: (r) => db.doc(base + '/' + r.id).set(JSON.parse(JSON.stringify(r))),
    apagar: (id) => db.doc(base + '/' + id).delete(),
  };
}

export class Galeria {
  itens: Registro[] = [];
  carregando = true;
  private dep: Deposito = Capacitor.isNativePlatform() ? nativo : local;
  constructor(private mudou: () => void) {}

  async iniciar() {
    try { this.itens = await this.dep.listar(); } catch { /* sem armazenamento: começa vazia, e salvar avisa o erro */ }
    const claude = !!(window as any).claude?.use;
    this.carregando = claude;
    this.ordenar();
    if (!claude) return;
    const limite = setTimeout(() => { this.carregando = false; this.mudou(); }, 10000);
    try {
      const n = await nuvem();
      if (n) {
        const remotos = await n.listar(), daqui = this.itens;
        for (const r of daqui) { await n.gravar(r); await local.apagar(r.id).catch(() => {}); }
        this.dep = n;
        // Também mantém o que foi salvo enquanto o banco abria.
        const mapa = new Map(remotos.map((r) => [r.id, r]));
        for (const r of this.itens) { if (!daqui.includes(r)) { await n.gravar(r); await local.apagar(r.id).catch(() => {}); } mapa.set(r.id, r); }
        this.itens = [...mapa.values()];
      }
    } catch (e) { console.warn('Galeria só neste aparelho:', e); }
    clearTimeout(limite);
    this.carregando = false;
    this.ordenar();
  }
  private ordenar() { this.itens.sort((a, b) => b.criado - a.criado); this.mudou(); }
  acha(id: string | null) { return this.itens.find((r) => r.id === id); }
  async gravar(r: Registro) { await this.dep.gravar(r); this.itens = [r, ...this.itens.filter((x) => x.id !== r.id)]; this.ordenar(); }
  async apagar(id: string) { await this.dep.apagar(id); this.itens = this.itens.filter((x) => x.id !== id); this.ordenar(); }
}
export const novoId = () => Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
