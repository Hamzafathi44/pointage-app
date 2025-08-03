// Service Worker for Pointage Time Tracking App
const CACHE_NAME = 'pointage-app-v2';
const DATA_CACHE_NAME = 'pointage-data-v1';

// Files to cache for offline functionality
const urlsToCache = [
  '/',
  '/mobile-web-app.html',
  '/manifest.json',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png'
];

// API endpoints to cache
const apiUrls = [
  '/api/centers',
  '/api/employees',
  '/api/time-entries'
];

// Install event - cache app shell
self.addEventListener('install', (event) => {
  console.log('[SW] Install Event');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[SW] Caching app shell');
        return cache.addAll(urlsToCache);
      })
      .then(() => {
        return self.skipWaiting();
      })
  );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
  console.log('[SW] Activate Event');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME && cacheName !== DATA_CACHE_NAME) {
            console.log('[SW] Removing old cache:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => {
      return self.clients.claim();
    })
  );
});

// Fetch event - network first for API, cache first for assets
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Handle API requests with network-first strategy
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      caches.open(DATA_CACHE_NAME).then((cache) => {
        return fetch(request)
          .then((response) => {
            // If online, update cache and return response
            if (response.status === 200) {
              cache.put(request.url, response.clone());
            }
            return response;
          })
          .catch(() => {
            // If offline, return cached version
            console.log('[SW] Network failed, serving from cache:', request.url);
            return cache.match(request);
          });
      })
    );
    return;
  }

  // Handle app shell with cache-first strategy
  event.respondWith(
    caches.match(request).then((response) => {
      if (response) {
        return response;
      }

      return fetch(request).then((response) => {
        // Don't cache non-successful responses
        if (!response || response.status !== 200 || response.type !== 'basic') {
          return response;
        }

        // Clone the response
        const responseToCache = response.clone();

        caches.open(CACHE_NAME).then((cache) => {
          cache.put(request, responseToCache);
        });

        return response;
      });
    })
  );
});

// Background sync for offline time entries
self.addEventListener('sync', (event) => {
  if (event.tag === 'time-entry-sync') {
    console.log('[SW] Background sync: time-entry-sync');
    event.waitUntil(syncTimeEntries());
  }
});

// Push notification handler
self.addEventListener('push', (event) => {
  if (event.data) {
    const data = event.data.json();
    const options = {
      body: data.body,
      icon: '/icons/icon-192x192.png',
      badge: '/icons/icon-72x72.png',
      vibrate: [200, 100, 200],
      data: {
        url: data.url || '/'
      }
    };

    event.waitUntil(
      self.registration.showNotification(data.title, options)
    );
  }
});

// Notification click handler
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  
  event.waitUntil(
    clients.openWindow(event.notification.data.url || '/')
  );
});

// Helper function to sync offline time entries
async function syncTimeEntries() {
  try {
    // Get offline time entries from IndexedDB or localStorage
    const offlineEntries = await getOfflineTimeEntries();
    
    for (const entry of offlineEntries) {
      try {
        const response = await fetch('/api/time-entries', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(entry.data)
        });
        
        if (response.ok) {
          // Remove synced entry from offline storage
          await removeOfflineTimeEntry(entry.id);
          console.log('[SW] Synced offline time entry:', entry.id);
        }
      } catch (error) {
        console.log('[SW] Failed to sync entry:', entry.id, error);
      }
    }
  } catch (error) {
    console.log('[SW] Background sync failed:', error);
  }
}

// Helper functions for offline storage
async function getOfflineTimeEntries() {
  // Implementation would depend on your offline storage strategy
  return [];
}

async function removeOfflineTimeEntry(id) {
  // Implementation would depend on your offline storage strategy
  console.log('[SW] Removing offline entry:', id);
}