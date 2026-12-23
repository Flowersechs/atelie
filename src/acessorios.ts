/** Óculos, chapéus, brincos, colares, bolsas e asas. */
import { Geo } from './corpo';
import { CORACAO, escuro, espelho, ESTRELA, forma, linha, lisa, Pincel, Tinta, claro } from './tinta';
import type { Item } from './roupas';

export interface Acessorio extends Omit<Item, 'desenha'> { desenha: (g: Geo, k: Pincel, t: Tinta) => { tras?: string; frente?: string }; /** Cobre o topo do cabelo. */ cobre?: boolean }
const ac = (id: string, nome: string, cor: Item['cor'], f: (g: Geo, k: Pincel, t: Tinta) => string, tras?: (g: Geo, k: Pincel, t: Tinta) => string): Acessorio =>
  ({ id, nome, cor, desenha: (g, k, t) => ({ frente: f(g, k, t), tras: tras?.(g, k, t) }) });
const lente = (d: string, t: Tinta, op: number) => forma(d, t.c2, 'fill-opacity="' + op + '" stroke="' + t.c1 + '" stroke-width="3.400" stroke-linejoin="round"') + linha('M215 129l7 -6', '#ffffff', 2.4, 0.8);
const oc = (id: string, nome: string, cor: Item['cor'], d: string, op = 0.22) => ac(id, nome, cor, (_g, _k, t) => espelho(lente(d, t, op) + linha('M241 130L255 127', t.c1, 3)) + linha('M205 133Q200 128 195 133', t.c1, 3));

export const OCULOS = [
  oc('redondo', 'Redondo', ['#26222b', '#ffffff'], 'M206 135a18 18 0 1 1 36 0a18 18 0 1 1 -36 0Z'),
  oc('quadrado', 'Quadrado', ['#7b1035', '#ffffff'], 'M206 123Q224 120 243 123L241 146Q224 152 208 146Z'),
  oc('gatinho', 'Gatinho', ['#e5174f', '#ffffff'], 'M205 128Q224 122 251 116Q246 150 226 150Q207 150 205 128Z'),
  oc('meialua', 'Fininho', ['#f5c26b', '#ffffff'], 'M208 134Q224 130 241 134Q239 148 224 148Q210 148 208 134Z'),
  oc('escuro', 'De sol', ['#26222b', '#26222b'], 'M204 123Q224 118 247 121Q246 152 226 152Q206 151 204 123Z', 0.9),
  oc('aviador', 'Aviador', ['#f5c26b', '#8a4e31'], 'M205 124Q226 120 245 125Q244 154 226 155Q208 152 205 124Z', 0.7),
  oc('coracaoo', 'Coração', ['#e5174f', '#ff7fa5'], 'M225 154C200 140 200 119 214 119Q223 119 225 127Q227 119 236 119C250 119 250 140 225 154Z', 0.75),
  oc('estrelao', 'Estrela', ['#ffd84d', '#f2542d'], 'M224 114L230 127L245 128L234 138L238 153L224 145L210 153L214 138L203 128L218 127Z', 0.7),
  ac('visor', 'Futurista', ['#1f8a8c', '#b8ecf2'], (_g, _k, t) => forma('M150 122Q200 114 250 122L247 144Q220 152 200 140Q180 152 153 144Z', t.c2, 'fill-opacity=".72" stroke="' + t.c1 + '" stroke-width="3.400"') + linha('M162 138L176 124M172 142L190 122', '#fff', 3, 0.7)),
];

const cobre = (a: Acessorio): Acessorio => ({ ...a, cobre: true });
export const CHAPEUS = [
  cobre(ac('bone', 'Boné', ['#e5174f', '#ffffff'], (_g, k, t) => k.peca('M141 100C138 54 162 34 200 34C238 34 262 54 259 100Q200 84 141 100Z', t, linha('M200 34V90M170 40Q160 64 162 94M230 40Q240 64 238 94', escuro(t.c1), 1.5, 0.5) + '<g transform="translate(200 66) scale(2)">' + forma(ESTRELA, t.c2) + '</g>') + k.peca('M141 98Q200 78 259 98Q268 112 256 114Q200 96 144 114Q132 112 141 98Z', { c1: escuro(t.c1, 0.14), c2: t.c2, pat: 'liso' }) + '<circle cx="200" cy="34" r="4" fill="' + escuro(t.c1, 0.2) + '"/>')),
  cobre(ac('boina', 'Boina', ['#7b1035', '#ffffff'], (_g, k, t) => k.peca('M146 96C104 84 128 34 190 30C250 24 284 56 258 92Q200 72 146 96Z', t, linha('M150 70Q190 42 240 56', claro(t.c1), 4, 0.35)) + linha('M196 30Q198 22 204 20', escuro(t.c1), 5) + linha('M147 96Q200 74 257 92', escuro(t.c1, 0.3), 6))),
  cobre(ac('gorro', 'Gorro', ['#ffd84d', '#ffffff'], (_g, k, t) => '<circle cx="200" cy="22" r="17" fill="' + t.c2 + '" stroke="' + escuro(t.c2, 0.3) + '" stroke-width="2"/>' + k.peca('M143 96C138 50 164 32 200 32C236 32 262 50 257 96Z', t, linha('M170 40Q160 60 162 90M185 34Q180 60 181 90M215 34Q220 60 219 90M230 40Q240 60 238 90', escuro(t.c1), 1.6, 0.45)) + k.peca('M139 88Q200 72 261 88L262 110Q200 94 138 110Z', { c1: escuro(t.c1, 0.1), c2: t.c2, pat: 'liso' }, linha(Array.from({ length: 14 }, (_, i) => 'M' + (146 + i * 8.5) + ' 78V112').join(''), escuro(t.c1), 1.4, 0.4)))),
  cobre(ac('palha', 'Chapéu de palha', ['#f2d08a', '#e5174f'], (_g, k, t) => k.peca('M92 98Q200 58 308 98Q318 112 300 112Q200 82 100 112Q82 112 92 98Z', t, linha('M96 106Q200 70 304 106', escuro(t.c1), 1.4, 0.5)) + k.peca('M148 88C146 44 168 28 200 28C232 28 254 44 252 88Q200 72 148 88Z', t, forma('M140 84Q200 64 260 84V70Q200 50 140 70Z', t.c2) + linha('M158 50Q200 34 242 50M166 38Q200 26 234 38', escuro(t.c1), 1.3, 0.4)))),
  cobre(ac('cowboy', 'Cowboy', ['#a5633f', '#f5c26b'], (_g, k, t) => k.peca('M84 70Q96 104 150 98Q200 88 250 98Q304 104 316 70Q322 108 270 114Q200 100 130 114Q78 108 84 70Z', t) + k.peca('M150 98C146 56 158 24 180 28Q200 40 220 28C242 24 254 56 250 98Q200 86 150 98Z', t, forma('M140 94Q200 78 260 94V84Q200 68 140 84Z', t.c2) + linha('M200 38V62', escuro(t.c1), 2, 0.5)))),
  cobre(ac('bucket', 'Bucket', ['#1f8a8c', '#ffffff', 'floral'], (_g, k, t) => k.peca('M152 84L160 42Q200 28 240 42L248 84Z', t) + k.peca('M150 78Q200 66 250 78L272 114Q200 90 128 114Z', t, linha('M142 98Q200 78 258 98', escuro(t.c1), 1.4, 0.5)))),
  cobre(ac('cartola', 'Cartola', ['#26222b', '#e5174f'], (_g, k, t) => k.peca('M152 82L146 2Q200 -10 254 2L248 82Z', t, forma('M140 64Q200 54 260 64V90H140Z', t.c2)) + k.peca('M124 82Q200 64 276 82Q286 98 268 98Q200 78 132 98Q114 98 124 82Z', t))),
  ac('tiara', 'Tiara', ['#e5174f', '#ffffff'], (_g, _k, t) => linha('M146 104C142 64 166 47 200 47C234 47 258 64 254 104', escuro(t.c1), 11) + linha('M146 104C142 64 166 47 200 47C234 47 258 64 254 104', t.c1, 8)),
  ac('coroa', 'Coroa', ['#ffd84d', '#e5174f'], (_g, k, t) => k.peca('M154 74L144 18L172 44L186 6L200 38L214 6L228 44L256 18L246 74Q200 58 154 74Z', t) + [[200, 54], [174, 58], [226, 58]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="5" fill="' + t.c2 + '" stroke="' + escuro(t.c2) + '" stroke-width="1.300"/>').join('')),
  ac('tiaraprincesa', 'Diadema', ['#d5d9e2', '#8fb8f5'], (_g, k, t) => k.peca('M150 82Q160 58 178 60Q190 34 200 22Q210 34 222 60Q240 58 250 82Q200 60 150 82Z', t, '') + '<path d="M200 34l7 11l-7 13l-7 -13Z" ' + 'fill="' + t.c2 + '" stroke="' + escuro(t.c2) + '" stroke-width="1.400"/>' + [[176, 67], [224, 67]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="3.600" fill="' + t.c2 + '"/>').join('')),
  ac('laco', 'Laço', ['#ff7fa5', '#ffffff'], (_g, k, t) => '<g transform="translate(200 44)">' + k.peca('M0 0C-16 -26 -46 -24 -44 2C-46 26 -16 22 0 2C16 22 46 26 44 2C46 -24 16 -26 0 0Z', t, linha('M-12 0Q-24 -8 -32 -6M12 0Q24 -8 32 -6', escuro(t.c1), 1.8, 0.6)) + k.peca('M-8 -9Q0 -13 8 -9V11Q0 15 -8 11Z', t) + '</g>'),
  ac('flores', 'Coroa de flores', ['#ff7fa5', '#ffd84d'], (_g, _k, t) => linha('M148 92Q160 56 200 54Q240 56 252 92', '#1f8a5b', 5) + [[150, 88], [163, 69], [181, 58], [200, 54], [219, 58], [237, 69], [250, 88]].map(([x, y], i) => '<g transform="translate(' + x + ' ' + y + ') scale(' + (i % 2 ? 0.85 : 1.1) + ')">' + [0, 72, 144, 216, 288].map((a) => '<ellipse cy="-7" rx="5.500" ry="7" transform="rotate(' + a + ')" fill="' + (i % 2 ? claro(t.c1, 0.5) : t.c1) + '" stroke="' + escuro(t.c1) + '" stroke-width="1.200"/>').join('') + '<circle r="4" fill="' + t.c2 + '"/></g>').join('')),
  ac('fone', 'Fone', ['#26222b', '#e5174f'], (_g, k, t) => linha('M142 130C134 60 162 38 200 38C238 38 266 60 258 130', escuro(t.c1, 0.6), 12) + linha('M142 130C134 60 162 38 200 38C238 38 266 60 258 130', t.c1, 8) + espelho(k.peca('M250 112Q270 110 272 134Q270 158 250 156Q244 134 250 112Z', lisa(t.c2)))),
  ac('gato', 'Orelhas de gato', ['#26222b', '#ff7fa5'], (_g, k, t) => espelho(k.peca('M210 50Q232 14 252 6Q264 34 256 74Q238 52 210 50Z', t) + forma('M226 46Q238 28 247 22Q253 40 250 58Q240 48 226 46Z', t.c2))),
  ac('bandana', 'Bandana', ['#e5174f', '#ffffff', 'bolinhas'], (_g, k, t) => k.peca('M143 106Q146 82 160 72Q200 56 240 72Q254 82 257 106Q250 94 236 90Q200 76 164 90Q150 94 143 106Z', t)),
];

const br = (id: string, nome: string, cor: Item['cor'], f: (t: Tinta) => string) => ac(id, nome, cor, (_g, _k, t) => espelho(f(t)));
export const BRINCOS = [
  br('argola', 'Argola', ['#f5c26b', '#ffffff'], (t) => '<circle cx="257" cy="161" r="12" fill="none" stroke="' + escuro(t.c1) + '" stroke-width="4.600"/><circle cx="257" cy="161" r="12" fill="none" stroke="' + t.c1 + '" stroke-width="2.800"/>'),
  br('perola', 'Pérola', ['#ffffff', '#ffffff'], (t) => '<circle cx="256" cy="150" r="5.500" fill="' + t.c1 + '" stroke="' + escuro(t.c1, 0.35) + '" stroke-width="1.500"/><circle cx="254.500" cy="148" r="1.600" fill="#fff"/>'),
  br('gota', 'Gota', ['#1f8a8c', '#f5c26b'], (t) => linha('M256 149V158', t.c2, 2.4) + forma('M256 156Q266 172 256 178Q246 172 256 156Z', t.c1, 'stroke="' + escuro(t.c1) + '" stroke-width="1.500"')),
  br('estrela', 'Estrela', ['#ffd84d', '#ffffff'], (t) => linha('M256 149V158', escuro(t.c1), 1.6) + '<g transform="translate(256 165) scale(1.500)">' + forma(ESTRELA, t.c1, 'stroke="' + escuro(t.c1) + '"') + '</g>'),
  br('coracao', 'Coração', ['#e5174f', '#ffffff'], (t) => linha('M256 149V158', escuro(t.c1), 1.6) + '<g transform="translate(256 166) scale(1.700)">' + forma(CORACAO, t.c1, 'stroke="' + escuro(t.c1) + '" stroke-width=".9"') + '</g>'),
  br('franja', 'Franja', ['#f2542d', '#f5c26b'], (t) => '<circle cx="256" cy="150" r="4" fill="' + t.c2 + '"/>' + linha('M251 155V182M254.500 155V186M258 155V186M261.500 155V182', t.c1, 2.4)),
  br('lustre', 'Lustre', ['#f5c26b', '#8fb8f5'], (t) => linha('M256 149V156M248 160L246 172M256 160V178M264 160L266 172', t.c1, 2) + forma('M246 162Q256 148 266 162Z', t.c1) + [[246, 174], [256, 181], [266, 174]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="3.600" fill="' + t.c2 + '"/>').join('')),
];

const cordao = (y: number) => 'M181 206Q184 ' + y + ' 200 ' + y + 'Q216 ' + y + ' 219 206';
export const COLARES = [
  ac('corrente', 'Correntinha', ['#f5c26b', '#e5174f'], (_g, _k, t) => linha(cordao(238), escuro(t.c1), 2.8) + linha(cordao(238), t.c1, 1.6) + '<g transform="translate(200 244) scale(1.300)">' + forma(CORACAO, t.c2) + '</g>'),
  ac('perolas', 'Pérolas', ['#ffffff', '#ffffff'], (_g, _k, t) => Array.from({ length: 13 }, (_, i) => { const u = i / 12, x = 181 + 38 * u, y = 207 + 26 * Math.sin(Math.PI * u); return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3.700" fill="' + t.c1 + '" stroke="' + escuro(t.c1, 0.35) + '" stroke-width="1.100"/>'; }).join('')),
  ac('gargantilha', 'Gargantilha', ['#26222b', '#f5c26b'], (_g, _k, t) => forma('M186 196Q200 206 214 196L214 203Q200 213 186 203Z', t.c1) + '<circle cx="200" cy="210" r="3.600" fill="' + t.c2 + '" stroke="' + escuro(t.c2) + '"/>'),
  ac('camadasc', 'Em camadas', ['#f5c26b', '#1f8a8c'], (_g, _k, t) => linha(cordao(226) + cordao(246) + cordao(272), escuro(t.c1, 0.2), 2) + '<circle cx="200" cy="246" r="4" fill="' + t.c2 + '"/><path d="M200 268l6 9l-6 11l-6 -11Z" fill="' + t.c2 + '"/>'),
  ac('lencinho', 'Lencinho', ['#e5174f', '#ffffff', 'bolinhas'], (_g, k, t) => k.peca('M202 206L226 238L212 240L196 212Z', t) + k.peca('M183 194Q200 208 217 194L219 205Q200 222 181 205Z', t) + k.peca('M194 205H209V218H194Z', t)),
  ac('cachecol', 'Cachecol', ['#f2542d', '#ffffff', 'listras'], (_g, k, t) => k.peca('M206 212L234 214L238 320H210Z', t, linha('M214 306V324M221 306V324M228 306V324', escuro(t.c1), 1.6)) + k.peca('M172 194Q200 212 228 194Q240 214 224 226Q200 240 176 226Q160 214 172 194Z', t, linha('M172 206Q200 226 230 206', escuro(t.c1), 1.6, 0.6))),
  ac('gravata', 'Gravata', ['#7b1035', '#f5c26b', 'risca'], (_g, k, t) => k.peca('M195 224H206L212 306L200 322L189 306Z', t) + k.peca('M191 212H210L206 227H195Z', t)),
  ac('borboleta', 'Gravata-borboleta', ['#26222b', '#ffffff'], (_g, k, t) => k.peca('M200 214L178 204V230L200 219L222 230V204Z', t) + k.peca('M195 211H206V223H195Z', t)),
];

/** A bolsa de mão acompanha a posição da mão em cada corpo. */
const naMao = (f: (k: Pincel, t: Tinta) => string) => (g: Geo, k: Pincel, t: Tinta) => { const [x, y] = g.braco(1); return '<g transform="translate(' + (200 + x + 1) + ' ' + (y + 30) + ')">' + f(k, t) + '</g>'; };
const fivela = (t: Tinta, x: number, y: number) => '<rect x="' + (x - 5) + '" y="' + (y - 4) + '" width="10" height="8" rx="2" fill="' + t.c2 + '" stroke="' + escuro(t.c2) + '" stroke-width="1.300"/>';
export const BOLSAS = [
  ac('mao', 'Bolsa de mão', ['#7b1035', '#f5c26b'], naMao((k, t) => linha('M-16 34Q-14 -2 0 -2Q14 -2 16 34', escuro(t.c1), 6) + linha('M-16 34Q-14 -2 0 -2Q14 -2 16 34', t.c1, 3.4) + k.peca('M-26 32H26L32 78Q0 84 -32 78Z', t, linha('M-28 46Q0 60 28 46', escuro(t.c1), 1.8)) + fivela(t, 0, 54))),
  ac('ecobag', 'Ecobag', ['#fdf3e7', '#e5174f'], naMao((k, t) => linha('M-14 44Q-12 -2 0 -2Q12 -2 14 44', escuro(t.c1), 5) + k.peca('M-26 40H26L28 108H-28Z', t, '<g transform="translate(0 76) scale(2.600)">' + forma(CORACAO, t.c2) + '</g>'))),
  ac('compras', 'Sacolas', ['#e5174f', '#ffd84d'], naMao((k, t) => linha('M-20 42Q-16 0 -2 0Q10 0 10 42', escuro(t.c1), 1.8) + k.peca('M-4 44H34V96H-4Z', lisa(t.c2)) + k.peca('M-32 40H14V104H-32Z', t, forma('M-32 58H14V64H-32Z', '#ffffff', 'opacity=".6"')))),
  ac('carteira', 'Clutch', ['#f5c26b', '#ffffff', 'brilho'], naMao((k, t) => k.peca('M-26 -4H28V28H-26Z', t, linha('M-26 -4L1 16L28 -4', escuro(t.c1), 1.8)) + fivela(t, 1, 14))),
  ac('transversal', 'Transversal', ['#8a4e31', '#f5c26b'], (g, k, t) => { const y = g.ombro(26), x = 200 + g.P(370) - 6; return linha('M174 ' + y + 'L' + x + ' 352', escuro(t.c1), 6) + linha('M174 ' + y + 'L' + x + ' 352', t.c1, 3.6) + '<g transform="translate(' + (x - 4) + ' 350)">' + k.peca('M-20 0H20Q24 34 14 38H-14Q-24 34 -20 0Z', t, linha('M-22 14Q0 28 22 14', escuro(t.c1), 1.8)) + fivela(t, 0, 21) + '</g>'; }),
  ac('mochila', 'Mochila', ['#1f8a8c', '#ffd84d'], (g, k, t) => espelho(k.peca('M' + (200 + g.c.sh - 22) + ' ' + (g.ombro(g.c.sh - 22) - 3) + 'h11Q' + (200 + g.c.sh) + ' 270 ' + (200 + g.c.ch) + ' 306h-11Q' + (190 + g.c.sh - 5) + ' 264 ' + (200 + g.c.sh - 22) + ' ' + (g.ombro(g.c.sh - 22) - 3) + 'Z', t, '', 0.05)), (g, k, t) => k.peca('M' + (190 - g.c.sh) + ' 236Q200 176 ' + (210 + g.c.sh) + ' 236L' + (214 + g.c.sh) + ' 346Q200 366 ' + (186 - g.c.sh) + ' 346Z', t)),
  ac('buque', 'Buquê', ['#ff7fa5', '#ffd84d'], naMao((k, t) => linha('M-4 30L-10 -18M2 30L4 -22M6 30L18 -14', '#1f8a5b', 3) + [[-14, -24], [4, -34], [22, -20], [-2, -14], [12, -8]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="12" fill="' + t.c1 + '" stroke="' + escuro(t.c1) + '" stroke-width="1.500"/><circle cx="' + x + '" cy="' + y + '" r="5" fill="' + t.c2 + '"/>').join('') + k.peca('M-20 -4Q4 10 26 -2L10 34H-6Z', lisa('#fdf3e7')))),
];

const nada = () => '';
export const COSTAS = [
  ac('fada', 'Asas de fada', ['#b8ecf2', '#ff7fa5', 'brilho'], nada, (_g, k, t) => '<g opacity=".88">' + espelho(k.peca('M206 290C230 330 300 380 330 340C346 310 290 290 206 290Z', t) + k.peca('M206 284C230 190 320 130 366 168C396 210 320 300 206 284Z', t, linha('M212 278Q290 230 350 184M212 280Q300 260 356 220', t.c2, 2, 0.8))) + '</g>'),
  ac('anjo', 'Asas de anjo', ['#ffffff', '#ffd84d'], nada, (_g, k, t) => espelho(k.peca('M206 270C220 200 300 140 362 156C376 170 366 186 354 192C370 200 360 224 342 226C352 240 340 258 320 258C326 274 308 288 290 284C290 304 250 314 206 296Z', t, linha('M354 192Q310 192 270 226M342 226Q306 224 268 250M320 258Q290 254 258 272', escuro(t.c1, 0.25), 2)))),
  ac('borboletaa', 'Asas de borboleta', ['#f2542d', '#26222b'], nada, (_g, k, t) => espelho(k.peca('M206 300C240 310 300 330 306 380C300 420 240 390 206 310Z', t, linha('M210 306Q260 330 300 390', t.c2, 5)) + k.peca('M206 290C220 200 300 120 370 140C384 200 330 300 206 296Z', t, linha('M210 288Q280 230 366 146M212 290Q300 270 360 220', t.c2, 5) + '<circle cx="350" cy="166" r="6" fill="#fff"/><circle cx="352" cy="196" r="5" fill="#fff"/><circle cx="338" cy="224" r="4" fill="#fff"/>'))),
  ac('capa', 'Capa', ['#7b1035', '#f5c26b'], (g, _k, t) => linha('M' + (204 - g.c.sh + 10) + ' 222Q200 252 ' + (196 + g.c.sh - 10) + ' 222', t.c2, 3.4), (g, k, t) => k.peca('M' + (204 - g.c.sh) + ' 216Q200 200 ' + (196 + g.c.sh) + ' 216C' + (260 + g.c.sh) + ' 360 ' + (260 + g.c.sh) + ' 520 ' + (276 + g.c.sh) + ' 660Q200 690 ' + (124 - g.c.sh) + ' 660C' + (140 - g.c.sh) + ' 520 ' + (140 - g.c.sh) + ' 360 ' + (204 - g.c.sh) + ' 216Z', t, linha('M150 300Q130 480 120 670M250 300Q270 480 280 670M200 460V680', escuro(t.c1), 2, 0.5))),
];
