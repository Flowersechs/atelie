import '@fontsource-variable/gabarito';
import './style.css';
import { App } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { CABELOS, FRANJAS } from './cabelos';
import { CENARIOS } from './cenarios';
import { CORPOS, PELES } from './corpo';
import { Galeria, novoId, Registro } from './galeria';
import { exportar } from './imagem';
import { ACERVO, desenho, fundo, inicial, limpar, miolo, Peca, QUADRO, retrato, trocar, Vaga, vestir, Visual } from './personagem';
import { BLUSAS, CALCAS, CASACOS, MEIAS, SAIAS, SALTOS, SAPATOS, SHORTS, VESTIDOS } from './roupas';
import { BARBAS, BOCAS, CILIOS, MARCAS, NARIZES, OLHOS, SOBRANCELHAS, Traco } from './rosto';
import { NOMES, sortear, um } from './sorteio';
import { ESTAMPAS, Pincel } from './tinta';

const $ = <T extends HTMLElement = HTMLElement>(s: string) => document.querySelector<T>(s)!;
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const ic = (d: string, cheio = false) => '<svg viewBox="0 0 24 24" class="ic" aria-hidden="true"' + (cheio ? ' style="fill:currentColor"' : '') + '><path d="' + d + '"/></svg>';
const IC = {
  volta: 'M9 7L4 12l5 5M4 12h11a5 5 0 0 1 0 10h-2', vai: 'M15 7l5 5l-5 5M20 12H9a5 5 0 0 0 0 10h2', dado: 'M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1ZM8.500 8.500v.01M15.500 8.500v.01M12 12v.01M8.500 15.500v.01M15.500 15.500v.01',
  grade: 'M4 4h7v7H4ZM13 4h7v7h-7ZM4 13h7v7H4ZM13 13h7v7h-7Z', coracao: 'M12 20C2 13 3 5 8 5q3 0 4 3q1-3 4-3c5 0 6 8-4 15Z', fecha: 'M6 6l12 12M18 6L6 18', nada: 'M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18ZM5.700 5.700l12.600 12.600', mais: 'M12 5v14M5 12h14',
};

// ───────── estado ─────────
interface Rascunho { visual: Visual; id: string | null; nome: string }
const RASCUNHO = 'atelie:rascunho';
let atual: Rascunho = { visual: inicial(), id: null, nome: '' };
/** Texto comparável: a mesma ordem de campos sempre, venha do sorteio, da galeria ou do rascunho. */
const texto = (v: Visual) => JSON.stringify(limpar(v));
let salvo = texto(atual.visual);
try {
  const r = JSON.parse(localStorage.getItem(RASCUNHO) ?? 'null');
  if (r) { atual = { visual: limpar(r.visual), id: typeof r.id === 'string' ? r.id : null, nome: String(r.nome ?? '') }; salvo = typeof r.salvo === 'string' ? r.salvo : ''; }
} catch { /* sem rascunho */ }
let antes: Visual[] = [], depois: Visual[] = [];
const minhasCores: Partial<Record<Vaga, Pick<Peca, 'c1' | 'c2' | 'pat'>>> = {};
const pendente = () => texto(atual.visual) !== salvo;
const guardarRascunho = () => { try { localStorage.setItem(RASCUNHO, JSON.stringify({ ...atual, salvo })); } catch { /* segue sem rascunho */ } };

// ───────── categorias ─────────
type CorDe = 'pele' | 'corOlhos' | 'batom' | 'sombra' | 'blush' | 'corCabelo' | 'mechas';
interface Controle { nome: string; de: CorDe | 'c1' | 'c2' | 'pat'; cores?: string[]; vazio?: string }
interface Secao { nome: string; quadro: string; vaga?: Vaga; lista: Traco[]; campo?: 'corpo' | 'olhos' | 'cilios' | 'sobrancelha' | 'nariz' | 'boca' | 'marcas' | 'barba' | 'cabelo' | 'franja' | 'cenario'; tintas?: Controle[]; dentro?: boolean }
interface Aba { nome: string; zoom?: 'rosto' | 'cabelo' | 'pes'; secoes: Secao[] }

const TONS = ['#ffffff', '#fdf3e7', '#d5d9e2', '#8fa3b8', '#55596b', '#26222b', '#6b4a3a', '#8a4e31', '#c99a66', '#f5c26b', '#ffd84d', '#f2842d', '#f2542d', '#e5174f', '#7b1035', '#ff7fa5', '#ffc2d4', '#c9a7eb', '#8a5ad0', '#3a4a8c', '#2d4bc9', '#5b84b8', '#8fb8ea', '#b8ecf2', '#1f8a8c', '#1f8a5b', '#8fd08a', '#8a8f5a'];
const CABELO_CORES = ['#1d1518', '#2e1c16', '#4a2418', '#7a4526', '#a0633a', '#c98a4a', '#d9a441', '#f0d08a', '#f4efe6', '#9a9aa4', '#a63a1e', '#d9532c', '#e5174f', '#e88ab5', '#b46be0', '#6f7be0', '#3a9bd9', '#2fa39a', '#5fb56e'];
const cabeloT: Controle[] = [{ nome: 'Cor', de: 'corCabelo', cores: CABELO_CORES }, { nome: 'Mechas', de: 'mechas', cores: [...CABELO_CORES].reverse(), vazio: 'Sem mechas' }];
const ROSTO = '140 58 120 142';
const roupa = (nome: string, vaga: Vaga, lista: Traco[], quadro: string, extra: Partial<Secao> = {}): Secao => ({ nome, vaga, lista, quadro, tintas: [{ nome: 'Cor', de: 'c1' }, { nome: 'Detalhe', de: 'c2' }, { nome: 'Estampa', de: 'pat' }], ...extra });

const ABAS: Aba[] = [
  { nome: 'Corpo', secoes: [{ nome: 'Corpo', campo: 'corpo', lista: CORPOS.map((c, i) => ({ id: String(i), nome: c.nome })), quadro: '40 30 320 700', tintas: [{ nome: 'Pele', de: 'pele', cores: PELES }] }] },
  { nome: 'Rosto', zoom: 'rosto', secoes: [
    { nome: 'Olhos', campo: 'olhos', lista: OLHOS, quadro: ROSTO, tintas: [{ nome: 'Cor dos olhos', de: 'corOlhos', cores: ['#3a2416', '#6b3f22', '#8a6a2a', '#c08a2a', '#3f7a4f', '#6fae5a', '#2fa39a', '#3a6fb0', '#7fb2e0', '#5f6f80', '#8a5ad0', '#c2143f'] }] },
    { nome: 'Cílios', campo: 'cilios', lista: CILIOS, quadro: ROSTO, tintas: [{ nome: 'Sombra', de: 'sombra', vazio: 'Sem sombra' }] },
    { nome: 'Sobrancelhas', campo: 'sobrancelha', lista: SOBRANCELHAS, quadro: ROSTO },
    { nome: 'Nariz', campo: 'nariz', lista: NARIZES, quadro: ROSTO },
    { nome: 'Boca', campo: 'boca', lista: BOCAS, quadro: ROSTO, tintas: [{ nome: 'Batom', de: 'batom', vazio: 'Natural', cores: ['#c2143f', '#e5174f', '#e0607a', '#ff7fa5', '#f2542d', '#a63a4a', '#8a3a30', '#c98068', '#7b1035', '#4a1430', '#8a5ad0', '#26222b'] }] },
    { nome: 'Marcas', campo: 'marcas', lista: MARCAS, quadro: ROSTO, tintas: [{ nome: 'Blush', de: 'blush', vazio: 'Sem blush', cores: ['#ff6f7d', '#ff8f6b', '#e5174f', '#ff7fa5', '#c2506a', '#c9a7eb'] }] },
    { nome: 'Barba', campo: 'barba', lista: BARBAS, quadro: ROSTO },
  ] },
  { nome: 'Cabelo', zoom: 'cabelo', secoes: [{ nome: 'Corte', campo: 'cabelo', lista: CABELOS, quadro: '65 -15 270 345', tintas: cabeloT }, { nome: 'Franja', campo: 'franja', lista: FRANJAS, quadro: '115 20 170 180', tintas: cabeloT }] },
  { nome: 'Blusas', secoes: [roupa('Blusas', 'blusa', BLUSAS, '92 178 216 256', { dentro: true })] },
  { nome: 'Calças', secoes: [roupa('Calças', 'baixo', CALCAS, '70 312 260 412')] },
  { nome: 'Shorts', secoes: [roupa('Shorts', 'baixo', SHORTS, '100 312 200 240')] },
  { nome: 'Saias', secoes: [roupa('Saias', 'baixo', SAIAS, '50 312 300 412')] },
  { nome: 'Vestidos', secoes: [roupa('Vestidos', 'vestido', VESTIDOS, '30 185 340 545')] },
  { nome: 'Sapatos', zoom: 'pes', secoes: [roupa('Sapatos', 'pes', SAPATOS, '92 545 216 185')] },
  { nome: 'Salto alto', zoom: 'pes', secoes: [roupa('Salto alto', 'pes', SALTOS, '92 545 216 185')] },
  { nome: 'Meias', zoom: 'pes', secoes: [roupa('Meias', 'meia', MEIAS, '92 440 216 290')] },
  { nome: 'Casacos', secoes: [roupa('Casacos', 'casaco', CASACOS, '78 180 244 390')] },
  { nome: 'Acessórios', secoes: [
    roupa('Chapéus', 'chapeu', ACERVO.chapeu, '80 -20 240 235'), roupa('Óculos', 'oculos', ACERVO.oculos, '130 55 140 145'), roupa('Brincos', 'brinco', ACERVO.brinco, '130 55 140 145'),
    roupa('Colares', 'colar', ACERVO.colar, '120 150 160 185'), roupa('Bolsas', 'bolsa', ACERVO.bolsa, '110 190 250 350'), roupa('Asas e capas', 'costas', ACERVO.costas, '10 40 380 690'),
  ] },
  { nome: 'Cenário', secoes: [{ nome: 'Cenário', campo: 'cenario', lista: CENARIOS, quadro: '' }] },
];
let iAba = 3, iSec = 0, iTinta = 0;
const secao = () => ABAS[iAba].secoes[iSec];

// ───────── desenho da tela ─────────
const fundoEl = $('#fundo'), boneco = $('#boneco'), itensEl = $('#itens');
let cenarioNaTela = '';
function pintarPalco(pulo = false) {
  const v = atual.visual;
  if (v.cenario !== cenarioNaTela) { fundoEl.innerHTML = fundo(v.cenario, 'preserveAspectRatio="xMidYMax slice"'); cenarioNaTela = v.cenario; }
  boneco.innerHTML = '<svg viewBox="' + QUADRO + '" preserveAspectRatio="xMidYMax meet" aria-hidden="true">' + miolo(v) + '</svg>';
  boneco.dataset.zoom = ABAS[iAba].zoom ?? '';
  if (pulo) { boneco.classList.remove('pulo'); void boneco.offsetWidth; boneco.classList.add('pulo'); }
  $<HTMLButtonElement>('#desfazer').disabled = !antes.length;
  $<HTMLButtonElement>('#refazer').disabled = !depois.length;
}
function muda(v: Visual, pulo = true) {
  antes.push(atual.visual); if (antes.length > 80) antes.shift();
  depois = [];
  atual.visual = v;
  guardarRascunho(); pintarPalco(pulo); marcar(); pintarTintas();
}
function miniatura(s: Secao, id: string): string {
  const v = atual.visual;
  if (s.campo === 'cenario') return fundo(id);
  const liso: Visual = { ...v, pecas: {}, cabelo: 'coque', franja: 'tras' };
  if (s.vaga) {
    const p = v.pecas[s.vaga]?.id === id ? v.pecas[s.vaga]! : corDaVaga(s.vaga, id);
    const base: Visual = s.vaga === 'chapeu' ? { ...liso, cabelo: v.cabelo, franja: v.franja } : liso;
    return desenho({ ...base, pecas: { [s.vaga]: p } }, s.quadro);
  }
  if (s.campo === 'corpo') return desenho({ ...liso, corpo: +id }, s.quadro);
  const base = s.campo === 'cabelo' || s.campo === 'franja' ? { ...v, pecas: {} } : liso;
  // Franja precisa de cabelo para aparecer na miniatura.
  if (s.campo === 'franja' && CABELOS.find((c) => c.id === v.cabelo)?.rente !== undefined) base.cabelo = 'medio';
  return desenho({ ...base, [s.campo!]: id }, s.quadro);
}
const corDaVaga = (vaga: Vaga, id: string): Peca => ({ ...vestir(vaga, id), ...minhasCores[vaga] });
const escolhido = (s: Secao, id: string) => (s.vaga ? (atual.visual.pecas[s.vaga]?.id ?? '') === id : String(atual.visual[s.campo!]) === id);

function pintarAbas() {
  $('#abas').innerHTML = ABAS.map((a, i) => '<button data-aba="' + i + '" aria-pressed="' + (i === iAba) + '">' + a.nome + '</button>').join('');
  const sec = ABAS[iAba].secoes;
  $('#secoes').hidden = sec.length < 2;
  $('#secoes').innerHTML = sec.length < 2 ? '' : sec.map((s, i) => '<button data-secao="' + i + '" aria-pressed="' + (i === iSec) + '">' + s.nome + '</button>').join('');
}
function pintarItens() {
  const s = secao();
  itensEl.dataset.formato = s.campo === 'cenario' || s.campo === 'corpo' ? 'alto' : s.campo && s.campo !== 'cabelo' ? 'quadrado' : '';
  itensEl.innerHTML =
    (s.vaga ? '<button class="item" data-id="" aria-pressed="false"><span class="mini vazio">' + ic(IC.nada) + '</span><span>Sem nada</span></button>' : '') +
    s.lista.map((i) => '<button class="item" data-id="' + i.id + '" aria-pressed="false"><span class="mini">' + miniatura(s, i.id) + '</span><span>' + i.nome + '</span></button>').join('');
  itensEl.scrollTop = 0;
  marcar();
  itensEl.querySelector('.item[aria-pressed=true]')?.scrollIntoView({ block: 'nearest' });
}
function marcar() {
  const s = secao();
  itensEl.querySelectorAll<HTMLElement>('.item').forEach((b) => b.setAttribute('aria-pressed', String(escolhido(s, b.dataset.id!))));
}
function amostra(pat: string, p: Peca): string {
  const k = new Pincel(), s = k.peca('M0 0H40V40H0Z', { ...p, pat }, '', 0);
  return '<svg viewBox="2 2 36 36" aria-hidden="true"><defs>' + k.defs + '</defs>' + s + '</svg>';
}
const valor = (c: Controle): string | undefined => { const v = atual.visual, vg = secao().vaga; return c.de === 'c1' || c.de === 'c2' || c.de === 'pat' ? (vg ? v.pecas[vg]?.[c.de] : undefined) : v[c.de]; };
function pintarTintas(manter = true) {
  const s = secao(), el = $('#tintas'), rolou = manter ? (el.querySelector('.cores')?.scrollLeft ?? 0) : 0;
  const cs = s.vaga && !atual.visual.pecas[s.vaga] ? [] : (s.tintas ?? []);
  el.hidden = !cs.length && !s.dentro;
  if (iTinta >= cs.length) iTinta = 0;
  const c = cs[iTinta];
  let h = '<div class="fila seletor">' + cs.map((x, i) => '<button data-tinta="' + i + '" aria-pressed="' + (i === iTinta) + '">' + (x.de === 'pat' ? '' : '<i style="background:' + (valor(x) || 'transparent') + '"></i>') + x.nome + '</button>').join('') +
    (s.dentro ? '<label class="chave"><input type="checkbox" id="dentro"' + (atual.visual.dentro ? ' checked' : '') + '><span></span>Por dentro</label>' : '') + '</div>';
  if (c) {
    const v = valor(c);
    h += '<div class="fila cores">';
    if (c.de === 'pat') h += ESTAMPAS.map(([id, nome]) => '<button class="cor estampa" data-cor="' + id + '" aria-label="' + nome + '" title="' + nome + '" aria-pressed="' + (v === id) + '">' + amostra(id, atual.visual.pecas[s.vaga!]!) + '</button>').join('');
    else {
      const cores = c.cores ?? TONS;
      h += (c.vazio ? '<button class="cor semcor" data-cor="" aria-label="' + c.vazio + '" title="' + c.vazio + '" aria-pressed="' + !v + '">' + ic(IC.nada) + '</button>' : '') +
        '<label class="cor livre" title="Outra cor"' + (v && !cores.includes(v) ? ' data-usa' : '') + '><input type="color" id="corLivre" aria-label="Escolher outra cor" value="' + (v || '#e5174f') + '"></label>' +
        cores.map((x) => '<button class="cor" data-cor="' + x + '" aria-label="Cor ' + x + '" aria-pressed="' + (x === v) + '" style="background:' + x + '"></button>').join('');
    }
    h += '</div>';
  }
  el.innerHTML = h;
  const f = el.querySelector('.cores'); if (f) f.scrollLeft = rolou;
}
function comCor(cor: string): Visual | null {
  const s = secao(), c = (s.tintas ?? [])[iTinta], v = atual.visual;
  if (!c) return null;
  if (c.de === 'c1' || c.de === 'c2' || c.de === 'pat') {
    const p = s.vaga && v.pecas[s.vaga]; if (!p) return null;
    const n = { ...p, [c.de]: cor };
    minhasCores[s.vaga!] = { c1: n.c1, c2: n.c2, pat: n.pat };
    return { ...v, pecas: { ...v.pecas, [s.vaga!]: n } };
  }
  return { ...v, [c.de]: cor };
}
const refazMini = () => { const s = secao(), b = itensEl.querySelector<HTMLElement>('.item[aria-pressed=true]'); if (b?.dataset.id && s.campo !== 'cenario') b.querySelector('.mini')!.innerHTML = miniatura(s, b.dataset.id); };
function pintarTudo() { pintarAbas(); pintarPalco(); pintarItens(); pintarTintas(false); }

// ───────── avisos e janelas ─────────
let sumir = 0;
function avisar(t: string, acao?: [string, () => void]) {
  const a = $('#aviso');
  a.innerHTML = '<span>' + esc(t) + '</span>' + (acao ? '<button>' + acao[0] + '</button>' : '');
  // Vai para a camada do topo: precisa aparecer também sobre uma janela aberta.
  a.hidePopover?.(); a.showPopover?.(); void a.offsetWidth;
  a.classList.add('on');
  a.querySelector('button')?.addEventListener('click', () => { a.classList.remove('on'); acao![1](); });
  clearTimeout(sumir); sumir = window.setTimeout(() => a.classList.remove('on'), 4200);
}
const janela = $<HTMLDialogElement>('#janela');
janela.addEventListener('click', (e) => { if (e.target === janela) janela.close(); });
function abrir(html: string, classe = '') { janela.className = classe; janela.innerHTML = html; if (!janela.open) janela.showModal(); }
const ao = (id: string, f: () => void) => janela.querySelector('#' + id)?.addEventListener('click', f);
function confirmar(titulo: string, texto: string, botao: string, f: () => void, volta?: () => void) {
  abrir('<h2>' + esc(titulo) + '</h2><p>' + esc(texto) + '</p><div class="linha"><button id="nao" class="claro">Cancelar</button><button id="sim" class="forte">' + botao + '</button></div>');
  ao('nao', () => (volta ? volta() : janela.close())); ao('sim', () => { janela.close(); f(); });
}
const semPerder = (f: () => void) => (pendente() ? confirmar('Trocar de personagem?', 'As mudanças que você ainda não salvou neste personagem serão perdidas.', 'Trocar', f) : f());
function carregar(r: Rascunho) {
  atual = r; antes = []; depois = [];
  salvo = texto(r.visual); // um começo novo também não conta como mudança perdida
  for (const k of Object.keys(minhasCores)) delete minhasCores[k as Vaga];
  guardarRascunho(); mostrarGaleria(false); pintarTudo();
}

// ───────── salvar ─────────
function janelaSalvar() {
  const velho = galeria.acha(atual.id), nome = atual.nome || um(NOMES);
  abrir('<form method="dialog"><div class="foto">' + retrato(atual.visual) + '</div><h2>' + (velho ? 'Salvar personagem' : 'Dê um nome') + '</h2>' +
    '<label class="campo">Nome<input id="nome" maxlength="40" autocomplete="off" enterkeyhint="done" value="' + esc(nome) + '"></label>' +
    '<button id="ok" class="forte" type="submit" autofocus>' + (velho ? 'Salvar mudanças' : 'Guardar na galeria') + '</button>' +
    (velho ? '<button id="copia" class="claro" type="button">Salvar como novo personagem</button>' : '') + '<button id="nao" class="nu" type="button">Cancelar</button></form>', 'salvar');
  const campo = janela.querySelector<HTMLInputElement>('#nome')!;
  if (matchMedia('(pointer: fine)').matches) campo.select();
  const gravar = async (novo: boolean) => {
    const agora = Date.now(), base = novo ? undefined : velho;
    const r: Registro = { id: base?.id ?? novoId(), nome: campo.value.trim() || 'Sem nome', visual: atual.visual, criado: base?.criado ?? agora, editado: agora, favorito: base?.favorito ?? false };
    try { await galeria.gravar(r); } catch { return avisar('Não foi possível salvar. Verifique se há espaço livre e tente de novo.'); }
    atual.id = r.id; atual.nome = r.nome; salvo = texto(r.visual); guardarRascunho();
    janela.close();
    avisar(r.nome + (base ? ' foi atualizado na galeria' : ' entrou na galeria'), ['Ver', () => mostrarGaleria(true)]);
  };
  janela.querySelector('form')!.addEventListener('submit', (e) => { e.preventDefault(); void gravar(!velho); });
  ao('copia', () => void gravar(true)); ao('nao', () => janela.close());
}

// ───────── galeria ─────────
let busca = '', soFavoritos = false;
const galEl = $('#galeria');
function mostrarGaleria(sim: boolean) {
  if (sim) { pintarGaleria(); galEl.scrollTop = 0; }
  galEl.hidden = !sim; $('#app').inert = sim;
  (sim ? galEl.querySelector<HTMLElement>('#fecharGaleria') : $('#abrirGaleria'))?.focus({ preventScroll: true });
}
function pintarGaleria() {
  const n = galeria.itens.length;
  galEl.innerHTML = '<header><div><h2>Galeria</h2><p>' + (n ? n + (n === 1 ? ' personagem' : ' personagens') : '') + '</p></div><button id="fecharGaleria" class="redondo" aria-label="Voltar ao ateliê">' + ic(IC.fecha) + '</button></header>' +
    (n > 1 ? '<div class="filtros"><input id="busca" type="search" placeholder="Buscar por nome" aria-label="Buscar por nome" value="' + esc(busca) + '"><button id="favs" class="claro" aria-pressed="' + soFavoritos + '">' + ic(IC.coracao) + 'Favoritos</button></div>' : '') + '<div id="cartoes"></div>';
  pintarCartoes();
}
function pintarCartoes() {
  const el = galEl.querySelector('#cartoes'); if (!el) return;
  const chave = (s: string) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const muitos = galeria.itens.length > 1, l = galeria.itens.filter((r) => !muitos || ((!soFavoritos || r.favorito) && chave(r.nome).includes(chave(busca))));
  if (!galeria.itens.length) {
    el.className = 'nenhum';
    el.innerHTML = galeria.carregando ? '<p>Carregando sua galeria…</p>' : '<div class="molduras">' + ['sereia', 'moletom', 'gala'].map(() => '<span></span>').join('') + '</div><h3>Sua galeria começa aqui</h3><p>Monte um personagem, toque em Salvar e ele aparece nesta parede. Guarde quantos quiser.</p><button data-novo class="forte">Criar personagem</button>';
    return;
  }
  el.className = '';
  el.innerHTML = '<button class="cartao novo" data-novo>' + ic(IC.mais) + '<span>Novo personagem</span></button>' +
    l.map((r) => '<button class="cartao" data-abrir="' + r.id + '"><span class="quadro">' + retrato(r.visual) + '</span><span class="nome">' + esc(r.nome) + (r.favorito ? ic(IC.coracao, true) : '') + '</span></button>').join('') + (l.length ? '' : '<p class="semresultado">Nenhum personagem encontrado com esse filtro.</p>');
}
function verPersonagem(id: string) {
  const r = galeria.acha(id); if (!r) return;
  abrir('<div class="foto grande">' + retrato(r.visual) + '</div><h2>' + esc(r.nome) + '</h2><p>Criado em ' + new Date(r.criado).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' }) + '</p>' +
    '<button id="editar" class="forte">Editar</button><div class="linha"><button id="fav" class="claro" aria-pressed="' + r.favorito + '">' + ic(IC.coracao, r.favorito) + (r.favorito ? 'Favorito' : 'Favoritar') + '</button><button id="duplicar" class="claro">Duplicar</button></div>' +
    '<div class="linha"><button id="imagem" class="claro">Salvar imagem</button><button id="excluir" class="claro perigo">Excluir</button></div><button id="nao" class="nu">Fechar</button>', 'ver');
  const falhou = () => avisar('Não foi possível salvar. Tente de novo.');
  ao('nao', () => janela.close());
  ao('editar', () => { janela.close(); if (atual.id === r.id && pendente()) return mostrarGaleria(false); semPerder(() => carregar({ visual: r.visual, id: r.id, nome: r.nome })); });
  ao('fav', () => galeria.gravar({ ...r, favorito: !r.favorito }).then(() => verPersonagem(id), falhou));
  ao('duplicar', () => galeria.gravar({ ...r, id: novoId(), nome: (r.nome + ' (cópia)').slice(0, 40), criado: Date.now(), editado: Date.now(), favorito: false }).then(() => { janela.close(); avisar('Cópia criada'); }, falhou));
  ao('imagem', () => exportar(r.visual, r.nome).then((ok) => ok && avisar('Imagem pronta'), () => avisar('Não foi possível gerar a imagem aqui.')));
  ao('excluir', () => confirmar('Excluir ' + r.nome + '?', 'Este personagem sai da galeria e não dá para recuperar.', 'Excluir', () => galeria.apagar(id).then(() => { if (atual.id === id) { atual.id = null; salvo = ''; guardarRascunho(); } avisar(r.nome + ' saiu da galeria'); }, () => avisar('Não foi possível excluir. Tente de novo.')), () => verPersonagem(id)));
}
const galeria = new Galeria(() => {
  $('#abrirGaleria').innerHTML = ic(IC.grade) + 'Galeria' + (galeria.itens.length ? '<b>' + galeria.itens.length + '</b>' : '');
  if (!galEl.hidden) { const foco = document.activeElement?.id === 'busca'; if (foco) pintarCartoes(); else pintarGaleria(); }
});
galEl.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('button'); if (!b) return;
  if (b.id === 'fecharGaleria') mostrarGaleria(false);
  else if (b.id === 'favs') { soFavoritos = !soFavoritos; b.setAttribute('aria-pressed', String(soFavoritos)); pintarCartoes(); }
  else if (b.dataset.abrir) verPersonagem(b.dataset.abrir);
  else if ('novo' in b.dataset) { if (!galeria.itens.length) mostrarGaleria(false); else semPerder(() => carregar({ visual: { ...inicial(), cenario: um(CENARIOS).id }, id: null, nome: '' })); }
});
galEl.addEventListener('input', (e) => { const t = e.target as HTMLInputElement; if (t.id === 'busca') { busca = t.value; pintarCartoes(); } });

// ───────── toques ─────────
$('#desfazer').innerHTML = ic(IC.volta); $('#refazer').innerHTML = ic(IC.vai); $('#surpresa').innerHTML = ic(IC.dado); $('#salvar').textContent = 'Salvar';
const passo = (de: Visual[], para: Visual[]) => { const v = de.pop(); if (!v) return; para.push(atual.visual); atual.visual = v; guardarRascunho(); pintarPalco(); pintarItens(); pintarTintas(); };
$('#desfazer').onclick = () => passo(antes, depois);
$('#refazer').onclick = () => passo(depois, antes);
// Surpresa é outro personagem: salvar depois dela não substitui o que já está na galeria.
$('#surpresa').onclick = () => { atual.id = null; atual.nome = ''; muda(sortear()); pintarItens(); };
$('#salvar').onclick = janelaSalvar;
$('#abrirGaleria').onclick = () => mostrarGaleria(true);
const centralizar = (b: Element | null) => b?.scrollIntoView({ inline: 'center', block: 'nearest' });
$('#abas').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-aba]'); if (!b) return;
  iAba = +b.dataset.aba!; iSec = 0; iTinta = 0;
  const x = $('#abas').scrollLeft; pintarTudo(); $('#abas').scrollLeft = x; centralizar($('#abas').querySelector('[aria-pressed=true]'));
});
$('#secoes').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('[data-secao]'); if (!b) return;
  iSec = +b.dataset.secao!; iTinta = 0;
  const x = $('#secoes').scrollLeft; pintarAbas(); $('#secoes').scrollLeft = x; centralizar($('#secoes').querySelector('[aria-pressed=true]')); pintarItens(); pintarTintas(false);
});
itensEl.addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('.item'); if (!b) return;
  const s = secao(), id = b.dataset.id!, v = atual.visual;
  if (s.vaga) {
    if (!id && !v.pecas[s.vaga]) return;
    const tirar = !id || v.pecas[s.vaga]?.id === id; // tocar de novo na peça tira
    muda(trocar(v, s.vaga, tirar ? null : corDaVaga(s.vaga, id)));
  } else if (!escolhido(s, id)) muda({ ...v, [s.campo!]: s.campo === 'corpo' ? +id : id });
});
$('#tintas').addEventListener('click', (e) => {
  const b = (e.target as HTMLElement).closest<HTMLElement>('button'); if (!b) return;
  if (b.dataset.tinta) { iTinta = +b.dataset.tinta; pintarTintas(false); }
  else if (b.dataset.cor !== undefined) { const v = comCor(b.dataset.cor); if (v) { muda(v, false); if (secao().vaga) refazMini(); else pintarItens(); } }
});
// A cor livre muda enquanto a pessoa arrasta, mas vira um passo só no desfazer.
let antesDaCor: Visual | null = null;
$('#tintas').addEventListener('input', (e) => {
  const t = e.target as HTMLInputElement; if (t.id !== 'corLivre') return;
  antesDaCor ??= atual.visual;
  const v = comCor(t.value); if (v) { atual.visual = v; pintarPalco(); }
});
$('#tintas').addEventListener('change', (e) => {
  const t = e.target as HTMLInputElement;
  if (t.id === 'dentro') muda({ ...atual.visual, dentro: t.checked }, false);
  if (t.id === 'corLivre') { const v = comCor(t.value); if (antesDaCor) atual.visual = antesDaCor; antesDaCor = null; if (v) { muda(v, false); refazMini(); } }
});
addEventListener('keydown', (e) => {
  if (janela.open) return;
  if (e.key === 'Escape' && !galEl.hidden) mostrarGaleria(false);
  if (galEl.hidden && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); $(e.shiftKey ? '#refazer' : '#desfazer').click(); }
});

// Botão voltar do Android: fecha a janela, depois a galeria, e só então sai para a tela inicial.
if (Capacitor.getPlatform() === 'android') void App.addListener('backButton', () => {
  if (janela.open) janela.close(); else if (!galEl.hidden) mostrarGaleria(false); else void App.minimizeApp();
});

pintarTudo();
centralizar($('#abas').querySelector('[aria-pressed=true]'));
void galeria.iniciar();
// Só no site: o app do iPhone já traz tudo dentro, e o artifact do Claude não aceita service worker.
if (import.meta.env.PROD && 'serviceWorker' in navigator && !(window as any).claude && !Capacitor.isNativePlatform()) navigator.serviceWorker.register('./sw.js').catch(() => {});
