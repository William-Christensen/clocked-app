// Lets Clocked open without internet. Online, it always gets the newest version.
const CACHE = 'clocked-9599e716d9', FILES = ['./', 'setup.html', 'manifest.json', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('clocked-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const saved = () => caches.match(e.request, { ignoreSearch: true });
  const fresh = fetch(e.request, { cache: 'no-cache' });
  // On a slow connection, don't wait more than 3 seconds.
  const slow = new Promise((_, no) => setTimeout(no, 3000));
  e.respondWith(Promise.race([fresh, slow]).catch(async () => (await saved()) || fresh));
});
