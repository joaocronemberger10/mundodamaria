// Rede primeiro (para receber atualizações). Sem internet, ou com ela muito lenta, usa a cópia guardada no aparelho.
const CACHE = 'mundo-v3', ESPERA = 3000;
const ARQ = ['./', 'index.html', 'estilo.css', 'manifest.webmanifest', 'fonte/fredoka.woff2', 'js/lib/three.module.min.js',
  ...['jogo', 'base', 'motor', 'efeitos', 'audio', 'salvo', 'boneco', 'cabelos', 'roupas', 'adornos', 'objetos', 'icones', 'letras', 'planeta', 'mundo', 'tela', 'editor'].map(n => `js/${n}.js`),
  ...['comum', 'casa', 'salao', 'feira', 'praia', 'palco'].map(n => `js/lugares/${n}.js`),
  'icone-180.png', 'icone-192.png', 'icone-512.png', 'icone-maskable-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQ))); self.skipWaiting() });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const guardado = () => caches.match(e.request, { ignoreSearch: true });
  const rede = fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, k))) } return r });
  const lenta = new Promise(ok => setTimeout(() => guardado().then(r => r && ok(r)), ESPERA));
  e.respondWith(Promise.race([rede, lenta]).catch(() => guardado().then(r => r || Response.error())));
});
