// Color Me! Paint: offline cache. Nothing here talks to any server except this website.
const CACHE = 'colorme-paint-v54';
const FILES = [
  './', 'index.html', 'manifest.webmanifest',
  'books/ocean/book.json', 'books/christmas/book.json', 'books/ocean/cover.jpg', 'books/soon/dinosaurs.webp', 'books/soon/farm.webp', 'books/soon/jungle.webp', 'img/mia-hi.webp', 'img/mia-paint.webp', 'img/mia-find.webp', 'img/mia-learn.webp', 'img/mia-watch.webp', 'books/christmas/cover_color.jpg', 'img/watch-color.webp', 'img/watch-stories.webp', 'img/intro.mp4', 'img/intro.webm', 'img/welcome.webp',
  'voice/say-hi.mp3', 'voice/say-good-job.mp3', 'voice/say-find-friends.mp3', 'voice/say-try-again.mp3', 'voice/say-found-all.mp3', 'voice/say-birthday.mp3', 'voice/say-find-me.mp3', 'voice/say-repeat.mp3', 'voice/say-done-find.mp3', 'voice/say-you-did-it.mp3', 'voice/say-good-job-next.mp3', 'voice/say-birthday-paint.mp3', 'voice/say-name.mp3', 'voice/say-where-is.mp3', 'voice/say-yay.mp3', 'voice/say-wow-super.mp3', 'voice/say-you-found-it.mp3', 'voice/say-lets-paint.mp3', 'voice/say-hi-home.mp3', 'voice/say-book-menu.mp3', 'voice/say-go-paint.mp3', 'voice/say-go-find.mp3', 'voice/say-go-learn.mp3', 'voice/say-go-watch.mp3', 'voice/say-lets-play.mp3', 'voice/say-play-ocean.mp3', 'voice/say-coming-soon.mp3',
  'books/ocean/art/ocean01.webp', 'books/ocean/art/ocean02.webp', 'books/ocean/art/ocean03.webp',
  'icons/logo-small.png', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  '../assets/img/icon.webp', '../assets/img/logo.webp', '../assets/img/icon-32.png',
  '../assets/fonts/fredoka-latin-600-normal.ttf', '../assets/fonts/fredoka-latin-700-normal.ttf'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  if (e.request.headers.has('range')) return; // videos stream straight from the network/app files
  // page: network first (so updates arrive), fall back to cache offline. Images and fonts: cache first.
  if (e.request.mode === 'navigate') {
    e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
    return;
  }
  // book.json: network first so new pictures show up; everything else: cache first, saved after the first use
  if (url.pathname.endsWith('book.json')) {
    e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; }).catch(() => caches.match(e.request)));
    return;
  }
  e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return res;
  })));
});
