// Deixa o jogo abrir sem internet. Com rede, busca sempre a versão nova; sem rede, usa a guardada.
const CACHE = 'atelie-1';

async function guardarTudo() {
  const cache = await caches.open(CACHE);
  const pagina = await fetch('./', { cache: 'no-cache' });
  if (!pagina.ok) throw new Error('página indisponível');
  const html = await pagina.clone().text();
  const locais = [...html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g)].map((m) => m[1]);
  for (const css of locais.filter((u) => u.endsWith('.css'))) {
    const base = new URL(css, self.registration.scope);
    const texto = await (await fetch(base)).text();
    for (const m of texto.matchAll(/url\(["']?([^"')]+\.woff2)/g)) locais.push(new URL(m[1], base).href);
  }
  await cache.addAll([...new Set(locais)]);
  await cache.put('./', pagina);
}

self.addEventListener('install', (e) => e.waitUntil(guardarTudo().then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys()
  .then((ks) => Promise.all(ks.filter((k) => k.startsWith('atelie-') && k !== CACHE).map((k) => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const r = await fetch(request);
      if (r.ok) await cache.put(request, r.clone());
      return r;
    } catch (erro) {
      const guardado = (await cache.match(request, { ignoreVary: true })) ?? (request.mode === 'navigate' ? await cache.match('./', { ignoreVary: true }) : undefined);
      if (guardado) return guardado;
      throw erro;
    }
  })());
});
