/* eslint-disable no-restricted-globals */
const CACHE_NAME = 'restroom-finder-v1';
const OFFLINE_API_CACHE = 'restroom-api-v1';
const SYNC_TAG = 'sync-offline-data';

const urlsToCache = [
  '/',
  '/index.html',
  '/static/js/main.chunk.js',
  '/static/js/0.chunk.js',
  '/static/js/bundle.js',
  '/static/css/main.chunk.css',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css',
];

// Install
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[SW] Caching app shell');
      return cache.addAll(urlsToCache).catch(() => {});
    })
  );
  self.skipWaiting();
});

// Activate
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((names) =>
      Promise.all(names.filter((n) => n !== CACHE_NAME && n !== OFFLINE_API_CACHE).map((n) => caches.delete(n)))
    )
  );
  self.clients.claim();
});

// Fetch
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Cache API responses for restrooms and hygiene kits (GET only)
  if (url.pathname.startsWith('/api/restrooms') || url.pathname.startsWith('/api/hygienekits')) {
    if (request.method === 'GET') {
      event.respondWith(
        fetch(request)
          .then((response) => {
            const clone = response.clone();
            caches.open(OFFLINE_API_CACHE).then((cache) => cache.put(request, clone));
            return response;
          })
          .catch(() => caches.match(request).then((cached) => cached || new Response(JSON.stringify({ success: false, data: [], offline: true }), { headers: { 'Content-Type': 'application/json' } })))
      );
      return;
    }

    // POST while offline → store in IndexedDB for sync
    if (request.method === 'POST' && !navigator.onLine) {
      event.respondWith(
        request.json().then((body) => {
          storeForSync(url.pathname, body);
          return new Response(JSON.stringify({ success: true, offline: true, message: 'Saved offline. Will sync when online.' }), {
            headers: { 'Content-Type': 'application/json' },
          });
        })
      );
      return;
    }
  }

  // App shell: cache first, network fallback
  event.respondWith(
    caches.match(request).then((cached) => cached || fetch(request).catch(() => caches.match('/index.html')))
  );
});

// Background Sync
self.addEventListener('sync', (event) => {
  if (event.tag === SYNC_TAG) {
    event.waitUntil(syncOfflineData());
  }
});

async function storeForSync(endpoint, data) {
  // Opens IDB and stores pending requests
  const db = await openDB();
  const tx = db.transaction('pending', 'readwrite');
  tx.objectStore('pending').add({ endpoint, data, timestamp: Date.now() });
}

async function syncOfflineData() {
  const db = await openDB();
  const tx = db.transaction('pending', 'readwrite');
  const store = tx.objectStore('pending');
  const all = await getAllFromStore(store);

  for (const item of all) {
    try {
      await fetch(item.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item.data),
      });
      store.delete(item.id);
    } catch (e) {
      console.log('[SW] Sync failed, will retry:', e);
    }
  }
}

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open('RestroomFinderOffline', 1);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains('pending')) {
        db.createObjectStore('pending', { keyPath: 'id', autoIncrement: true });
      }
    };
    req.onsuccess = (e) => resolve(e.target.result);
    req.onerror = reject;
  });
}

function getAllFromStore(store) {
  return new Promise((resolve, reject) => {
    const req = store.getAll();
    req.onsuccess = (e) => resolve(e.target.result);
    req.onerror = reject;
  });
}
