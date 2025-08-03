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

// Fetch event - network first for API, cache first for assets with background sync
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Handle API requests with network-first strategy and background sync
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
            // If offline, return cached version and queue for sync
            console.log('[SW] Network failed, serving from cache:', request.url);
            
            // Queue for background sync if it's a write operation
            if (request.method === 'POST' || request.method === 'PUT' || request.method === 'PATCH') {
              queueForBackgroundSync(request);
            }
            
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
      }).catch(() => {
        // Return offline page or cached fallback
        return caches.match('/mobile-web-app.html');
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

// Enhanced background sync with periodic sync
self.addEventListener('periodicsync', (event) => {
  console.log('[SW] Periodic sync event:', event.tag);
  if (event.tag === 'time-entry-periodic-sync') {
    console.log('[SW] Periodic sync: time-entry-periodic-sync');
    event.waitUntil(
      syncTimeEntries().then(() => {
        console.log('[SW] Periodic sync completed successfully');
      }).catch((error) => {
        console.error('[SW] Periodic sync failed:', error);
      })
    );
  }
});

// Helper function to queue requests for background sync
async function queueForBackgroundSync(request) {
  try {
    const requestData = {
      url: request.url,
      method: request.method,
      headers: Object.fromEntries(request.headers.entries()),
      body: request.method !== 'GET' ? await request.text() : null,
      timestamp: Date.now()
    };
    
    // Store in IndexedDB or localStorage for background sync
    const offlineQueue = JSON.parse(localStorage.getItem('offline-queue') || '[]');
    offlineQueue.push(requestData);
    localStorage.setItem('offline-queue', JSON.stringify(offlineQueue));
    
    // Register for background sync
    if ('sync' in self.registration) {
      await self.registration.sync.register('time-entry-sync');
    }
    
    console.log('[SW] Queued request for background sync:', request.url);
  } catch (error) {
    console.error('[SW] Failed to queue request for background sync:', error);
  }
}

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
    // Get offline requests from localStorage
    const offlineQueue = JSON.parse(localStorage.getItem('offline-queue') || '[]');
    
    if (offlineQueue.length === 0) {
      console.log('[SW] No offline requests to sync');
      return;
    }
    
    for (let i = offlineQueue.length - 1; i >= 0; i--) {
      const queuedRequest = offlineQueue[i];
      
      try {
        const response = await fetch(queuedRequest.url, {
          method: queuedRequest.method,
          headers: queuedRequest.headers,
          body: queuedRequest.body
        });
        
        if (response.ok) {
          // Remove synced request from offline queue
          offlineQueue.splice(i, 1);
          console.log('[SW] Synced offline request:', queuedRequest.url);
        }
      } catch (error) {
        console.log('[SW] Failed to sync request:', queuedRequest.url, error);
      }
    }
    
    // Update localStorage with remaining queue
    localStorage.setItem('offline-queue', JSON.stringify(offlineQueue));
    
    if (offlineQueue.length === 0) {
      console.log('[SW] All offline requests synced successfully');
    }
  } catch (error) {
    console.log('[SW] Background sync failed:', error);
  }
}

// Helper functions for offline storage
async function getOfflineTimeEntries() {
  const offlineQueue = JSON.parse(localStorage.getItem('offline-queue') || '[]');
  return offlineQueue.filter(item => item.url.includes('/api/time-entries'));
}

async function removeOfflineTimeEntry(id) {
  const offlineQueue = JSON.parse(localStorage.getItem('offline-queue') || '[]');
  const filteredQueue = offlineQueue.filter(item => item.timestamp !== id);
  localStorage.setItem('offline-queue', JSON.stringify(filteredQueue));
  console.log('[SW] Removing offline entry:', id);
}