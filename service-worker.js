const CACHE_NAME = 'digital-clock-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/styles.css',
  '/app.js',
  '/manifest.json'
];

// Kurulum - dosyaları önbelleğe al
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => {
        console.log('Cache açıldı');
        return cache.addAll(urlsToCache);
      })
  );
  self.skipWaiting();
});

// Aktivasyon - eski önbellekleri temizle
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            console.log('Eski cache siliniyor:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch - önbellekten sun veya ağdan al
self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        // Önbellekte varsa sun
        if (response) {
          return response;
        }
        
        // Önbellekte yoksa ağdan al
        return fetch(event.request).then(response => {
          // Geçerli bir yanıt değilse direkt sun
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }
          
          // Yanıtı klonla (bir kez okunabilir olduğu için)
          const responseToCache = response.clone();
          
          // Önbelleğe ekle
          caches.open(CACHE_NAME)
            .then(cache => {
              cache.put(event.request, responseToCache);
            });
          
          return response;
        });
      })
      .catch(() => {
        // Ağ hatası durumunda varsayılan sayfa
        return caches.match('/index.html');
      })
  );
});

// Mesaj dinleme (güncelleme için)
self.addEventListener('message', event => {
  if (event.data.action === 'skipWaiting') {
    self.skipWaiting();
  }
});
