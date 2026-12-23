/** Rosto: olhos, sobrancelhas, nariz, boca, maquiagem, marcas e barba. */
import { CORACAO, escuro, espelho, forma, linha, mistura, Pincel } from './tinta';

export interface Traco { id: string; nome: string }
const lista = (o: Record<string, string>): Traco[] => Object.entries(o).map(([id, nome]) => ({ id, nome }));

export const OLHOS = lista({ amendoado: 'Amendoado', redondo: 'Redondo', gatinho: 'Gatinho', puxado: 'Puxado', caido: 'Doce', sonolento: 'Sonolento', sorrindo: 'Sorrindo', piscando: 'Piscando' });
export const CILIOS = lista({ curtos: 'Curtos', longos: 'Longos', dramaticos: 'Dramáticos', delineado: 'Delineado' });
export const SOBRANCELHAS = lista({ natural: 'Natural', reta: 'Reta', arqueada: 'Arqueada', fina: 'Fina', grossa: 'Grossa', marcante: 'Marcante' });
export const NARIZES = lista({ botao: 'Botão', reto: 'Reto', delicado: 'Delicado', largo: 'Largo', longo: 'Longo' });
export const BOCAS = lista({ sorriso: 'Sorriso', carnuda: 'Carnuda', aberta: 'Risada', dentes: 'Dentes', neutra: 'Neutra', biquinho: 'Biquinho', travessa: 'Travessa', surpresa: 'Surpresa', lingua: 'Língua' });
export const MARCAS = lista({ nenhuma: 'Nenhuma', sardas: 'Sardas', pinta: 'Pinta', coracoes: 'Corações', brilhos: 'Brilhos', cicatriz: 'Cicatriz', vitiligo: 'Vitiligo' });
export const BARBAS = lista({ nenhuma: 'Nenhuma', rala: 'Por fazer', bigode: 'Bigode', cavanhaque: 'Cavanhaque', cheia: 'Cheia' });

export const CABECA = 'M147 114C147 80 170 62 200 62C230 62 253 80 253 114C253 146 238 170 215 185Q200 194 185 185C162 170 147 146 147 114Z';

const FORMAS: Record<string, [string, string]> = { // [contorno do olho, pálpebra]; olho da direita, centro em 0,0
  amendoado: ['M-13 3Q-9 -10 1 -10Q11 -10 14 -1Q9 9 0 9Q-9 9 -13 3Z', 'M-13 3Q-9 -10 1 -10Q11 -10 15 -2'],
  redondo: ['M-13 1Q-10 -13 0 -13Q11 -13 13 0Q9 11 0 11Q-10 11 -13 1Z', 'M-13 1Q-10 -13 0 -13Q11 -13 14 -1'],
  gatinho: ['M-13 5Q-8 -8 2 -10Q11 -11 16 -7Q12 8 1 9Q-8 9 -13 5Z', 'M-13 5Q-8 -8 2 -10Q11 -11 18 -9'],
  puxado: ['M-13 4Q-6 -6 3 -7Q11 -7 15 -3Q9 7 0 7Q-8 7 -13 4Z', 'M-13 4Q-6 -6 3 -7Q11 -7 16 -4'],
  caido: ['M-13 0Q-8 -11 1 -11Q11 -9 14 4Q8 10 0 10Q-9 9 -13 0Z', 'M-13 0Q-8 -11 1 -11Q11 -9 15 4'],
  sonolento: ['M-13 0Q0 -5 14 -1Q10 9 0 9Q-9 9 -13 0Z', 'M-13 0Q0 -6 15 -1'],
};

export interface Rosto { pele: string; olhos: string; corOlhos: string; cilios: string; sobrancelha: string; nariz: string; boca: string; batom: string; sombra: string; blush: string; marcas: string; barba: string; corCabelo: string }

export function rosto(r: Rosto, k: Pincel): string {
  const { pele } = r, traco = escuro(pele, 0.62), sombra = mistura(pele, '#8a2048', 0.22), t = '#2a1420';
  const orelha = 'M250 122Q264 116 263 132Q261 148 249 148Z';
  let s = espelho(forma(orelha, pele, 'stroke="' + escuro(pele, 0.45) + '" stroke-width="2"') + linha('M254 128Q259 128 256 140', sombra, 1.8));
  const rec = k.id();
  k.defs += '<clipPath id="' + rec + '"><path d="' + CABECA + '"/></clipPath>';
  s += forma(CABECA, pele) + '<g clip-path="url(#' + rec + ')">' + linha(CABECA.replace('Z', ''), sombra, 14, 0.4).replace('<path', '<path transform="translate(5 -2)"');
  if (r.marcas === 'vitiligo') s += '<g fill="' + mistura(pele, '#fff4ec', 0.6) + '"><path d="M147 128Q168 120 172 138Q176 158 160 166L147 160Z"/><path d="M226 84Q246 88 254 108L250 122Q232 116 226 84Z"/><path d="M192 172Q206 166 214 178L204 194H190Z"/></g>';
  if (r.blush) s += espelho('<ellipse cx="236" cy="156" rx="13" ry="8" fill="' + r.blush + '" opacity=".42"/>');
  s += '</g>' + linha(CABECA, escuro(pele, 0.45), 2);
  if (r.marcas === 'sardas') s += '<g fill="' + mistura(pele, '#8a3a18', 0.55) + '">' + [[172, 152], [179, 156], [166, 157], [174, 160], [184, 150], [216, 150], [222, 156], [229, 152], [234, 157], [226, 161], [200, 148]].map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="1.300"/>').join('') + '</g>';

  // olhos
  const [ctn, palpebra] = FORMAS[r.olhos] ?? FORMAS.amendoado;
  const cilio = r.cilios === 'dramaticos' ? 'M12 -5L21 -12M8 -9L14 -18M14 -1L22 -5M1 -11L3 -19' : r.cilios === 'longos' ? 'M12 -5L19 -10M8 -9L12 -15M14 -1L20 -3' : r.cilios === 'delineado' ? 'M8 -8L22 -11L14 0' : 'M13 -4L17 -7';
  const aberto = () => {
    const id = k.id();
    k.defs += '<clipPath id="' + id + '"><path d="' + ctn + '"/></clipPath>';
    return (r.sombra ? forma('M-15 3Q-12 -18 2 -19Q17 -18 19 -6L14 0Q8 -9 0 -9Q-9 -8 -13 4Z', r.sombra, 'opacity=".7"') : '') + forma(ctn, '#ffffff') +
      '<g clip-path="url(#' + id + ')"><circle cx="0" cy="0" r="9" fill="' + r.corOlhos + '" stroke="' + escuro(r.corOlhos, 0.6) + '" stroke-width="1.600"/><circle cy="4" r="5" fill="#fff" opacity=".2"/><circle cx="0" cy="0" r="4.300" fill="#1a0d16"/><path d="' + palpebra + '" fill="none" stroke="#2a0a24" stroke-opacity=".22" stroke-width="7"/></g>' +
      linha(palpebra, t, r.cilios === 'delineado' ? 4 : 3) + (r.cilios === 'delineado' ? forma(cilio + 'Z', t) : linha(cilio, t, 2.1)) + linha('M-6 9.500Q2 11 9 6', traco, 1.2, 0.5);
  };
  const fechado = () => (r.sombra ? forma('M-14 4Q-8 -14 2 -14Q14 -13 16 3Q0 -10 -14 4Z', r.sombra, 'opacity=".7"') : '') + linha('M-13 4Q0 -10 14 3', t, 3.2) + linha(r.cilios === 'curtos' ? 'M13 1L18 -2' : 'M13 1L19 -3M9 -3L14 -9M3 -5L5 -11', t, 2);
  const brilho = (x: number) => '<circle cx="' + (x + 3) + '" cy="131" r="2.700" fill="#fff"/><circle cx="' + (x - 3) + '" cy="139" r="1.300" fill="#fff"/>';
  const olho = (lado: number, miolo: string) => '<g transform="translate(' + (200 + 23 * lado) + ' 135) scale(' + lado + ' 1)">' + miolo + '</g>';
  if (r.olhos === 'sorrindo') s += olho(1, fechado()) + olho(-1, fechado());
  else if (r.olhos === 'piscando') s += olho(1, fechado()) + olho(-1, aberto()) + brilho(177);
  else s += olho(1, aberto()) + olho(-1, aberto()) + brilho(177) + brilho(223);

  // sobrancelhas
  const sob: Record<string, string> = {
    natural: 'M211 115Q222 107 238 113Q224 111 212 119Z', reta: 'M210 112L238 111L236 115L211 117Z', arqueada: 'M211 117Q226 101 240 114Q226 107 213 120Z',
    fina: 'M211 115Q225 106 239 114Q225 109 212 117Z', grossa: 'M209 113Q224 104 240 113Q226 112 211 121Z', marcante: 'M209 119Q222 108 241 107Q228 112 212 124Z',
  };
  s += espelho(forma(sob[r.sobrancelha] ?? sob.natural, escuro(r.corCabelo, 0.45), 'stroke="' + escuro(r.corCabelo, 0.45) + '" stroke-width="1" stroke-linejoin="round"'));

  // nariz
  const nar: Record<string, string> = { botao: 'M195 155Q200 160 205 155', reto: 'M202 138L206 153Q203 158 196 156', delicado: 'M198 156Q201 158 204 155', largo: 'M190 153Q190 159 195 157Q200 161 205 157Q210 159 210 153', longo: 'M203 128Q204 144 208 154Q203 160 194 156' };
  s += linha(nar[r.nariz] ?? nar.botao, traco, 2, 0.75);

  // boca
  const b = r.batom || mistura(pele, '#c23a55', 0.5), be = escuro(b, 0.5);
  const bocas: Record<string, () => string> = {
    sorriso: () => forma('M188 169Q194 166 200 168.500Q206 166 212 169Q206 178 200 178Q194 178 188 169Z', b) + linha('M186 168Q200 175 214 168', be, 1.9),
    carnuda: () => forma('M187 171Q193 163 200 167Q207 163 213 171Q208 181 200 181Q192 181 187 171Z', b) + linha('M188 171Q200 175 212 171', be, 1.7) + linha('M196 177.500H203', '#ffffff', 1.8, 0.55),
    aberta: () => forma('M185 165Q200 169 215 165Q213 183 200 183Q187 183 185 165Z', '#6b1230', 'stroke="' + b + '" stroke-width="2.600" stroke-linejoin="round"') + forma('M188 167.500Q200 170.500 212 167.500L211 171.500Q200 174 189 171.500Z', '#fff') + forma('M192 180Q200 174 208 180Q200 184 192 180Z', '#ff7d92'),
    dentes: () => forma('M185 166Q200 171 215 166Q210 179 200 179Q190 179 185 166Z', '#fff', 'stroke="' + b + '" stroke-width="2.800" stroke-linejoin="round"'),
    neutra: () => forma('M190 171Q195 167 200 169Q205 167 210 171Q205 176 200 176Q195 176 190 171Z', b) + linha('M189 171H211', be, 1.7),
    biquinho: () => forma('M193 170Q196 165 200 167.500Q204 165 207 170Q205 178 200 178Q195 178 193 170Z', b) + linha('M195 171Q200 173 205 171', be, 1.6),
    travessa: () => forma('M189 172Q196 169 201 170Q208 169 213 165Q210 177 200 178Q193 177 189 172Z', b) + linha('M187 172Q203 174 215 164', be, 2),
    surpresa: () => '<ellipse cx="200" cy="173" rx="6.500" ry="8" fill="#6b1230" stroke="' + b + '" stroke-width="3"/>',
    lingua: () => forma('M186 166Q200 171 214 166Q212 178 200 178Q188 178 186 166Z', '#6b1230', 'stroke="' + b + '" stroke-width="2.400"') + forma('M194 174Q200 171 208 174L207 183Q201 189 195 183Z', '#ff7d92', 'stroke="#c23a55" stroke-width="1.300"'),
  };
  const barbaCor = escuro(r.corCabelo, 0.12), be2 = escuro(r.corCabelo);
  const bigode = forma('M200 162Q190 158 180 168Q191 170 200 166Q209 170 220 168Q210 158 200 162Z', barbaCor, 'stroke="' + be2 + '" stroke-width="1.300"');
  const cheia = 'M147 124Q153 152 172 160Q188 156 200 161Q212 156 228 160Q247 152 253 124C254 156 238 178 218 192Q200 204 182 192C162 178 146 156 147 124Z';
  let barba = '';
  if (r.barba === 'rala') barba = '<g clip-path="url(#' + rec + ')">' + forma(cheia, r.corCabelo, 'opacity=".28"') + '</g>';
  if (r.barba === 'cavanhaque') barba = bigode + forma('M186 180Q200 184 214 180Q214 198 200 201Q186 198 186 180Z', barbaCor, 'stroke="' + be2 + '" stroke-width="1.300"');
  if (r.barba === 'cheia') barba = k.peca(cheia, { c1: barbaCor, c2: be2, pat: 'liso' }, linha('M166 168q4 10 12 16M234 168q-4 10 -12 16M192 188l2 8M208 188l-2 8', be2, 1.4, 0.5));
  s += barba + (bocas[r.boca] ?? bocas.sorriso)() + (r.barba === 'bigode' || r.barba === 'cheia' ? bigode : '');

  if (r.marcas === 'pinta') s += '<circle cx="219" cy="163" r="1.900" fill="#3a1a14"/>';
  if (r.marcas === 'coracoes') s += espelho('<g transform="translate(237 155) scale(1.100)">' + forma(CORACAO, '#e5174f') + '</g>');
  if (r.marcas === 'brilhos') s += espelho('<g fill="#ffd84d">' + [[236, 152, 2.6], [243, 145, 1.8], [230, 158, 1.6], [245, 136, 1.4]].map(([x, y, q]) => '<path d="M' + x + ' ' + (y - q * 1.6) + 'l' + q + ' ' + q * 1.6 + 'l-' + q + ' ' + q * 1.6 + 'l-' + q + ' -' + q * 1.6 + 'Z"/>').join('') + '</g>');
  if (r.marcas === 'cicatriz') s += linha('M233 106L240 124M241 146L243 153', mistura(pele, '#a8344a', 0.45), 2.4);
  return s;
}
