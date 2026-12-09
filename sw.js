/* Service worker: deixa o HolyCrew instalável e abre rápido (e sem internet) depois da primeira visita.
   Ao publicar mudanças no site, aumente o número da versão para os celulares baixarem os arquivos novos. */
const VERSION = 'holycrew-v9';
const CORE = [
  './',
  'index.html',
  'css/style.css',
  'js/data.js',
  'js/app.js',
  'manifest.webmanifest',
  'assets/favicon.svg',
  'assets/img/logo.png',
  'assets/img/avatar-192.webp',
  'assets/img/avatar-384.webp',
  'media/criacao-capa-poster.webp',
  'assets/img/criacao-capa-400.webp',
  'assets/icons/icon-192.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // vídeos usam requisições parciais (Range): deixa o navegador cuidar
  if (req.headers.has('range')) return;

  const url = new URL(req.url);
  const sameOrigin = url.origin === location.origin;

  // build da Unity (unity/...): sempre da rede, para nunca misturar arquivos de builds diferentes
  if (sameOrigin && url.pathname.includes('/unity/')) return;

  // scripts de dados/app do site: tenta a rede primeiro para refletir novas builds imediatamente
  if (sameOrigin && (url.pathname.endsWith('/js/data.js') || url.pathname.endsWith('/js/app.js'))) {
    e.respondWith(
      fetch(req)
        .then(res => { if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); } return res; })
        .catch(() => caches.match(req))
    );
    return;
  }

  // páginas: tenta a rede primeiro, cai no cache sem internet
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then(res => { const copy = res.clone(); caches.open(VERSION).then(c => c.put('index.html', copy)); return res; })
        .catch(() => caches.match('index.html'))
    );
    return;
  }

  // arquivos do site e fontes do Google: cache primeiro, atualiza em segundo plano
  if (sameOrigin || url.hostname.endsWith('gstatic.com') || url.hostname.endsWith('googleapis.com')) {
    e.respondWith(
      caches.match(req).then(hit => {
        const net = fetch(req).then(res => {
          if (res.ok && !url.pathname.endsWith('.mp4')) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
          return res;
        }).catch(() => hit);
        return hit || net;
      })
    );
  }
});
