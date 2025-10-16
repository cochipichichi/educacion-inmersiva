
const CACHE = 'ex-libres-v1';
const ASSETS = [
  '/', '/index.html',
  '/assets/css/styles.css',
  '/assets/js/app.js',
  '/students/index.html',
  '/parents/index.html',
  '/admin/index.html',
  '/plans/index.html',
  '/modules/cadenas-troficas/index.html',
  '/modules/craneos-conectados/index.html',
  '/modules/solarsat/index.html'
];
self.addEventListener('install', e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)));
});
self.addEventListener('fetch', e=>{
  e.respondWith(caches.match(e.request).then(res=> res || fetch(e.request)));
});
