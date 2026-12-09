self.addEventListener('message', function (event) {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting()
  }
})

/** Push notifications — requires VAPID keys configured in Workbox / hosting dashboard */
self.addEventListener('push', function (event) {
  let data = { title: 'Praani', body: 'Your wellness studio is ready.' }
  try {
    if (event.data) {
      data = event.data.json()
    }
  } catch {
    /* use defaults */
  }
  event.waitUntil(
    self.registration.showNotification(data.title || 'Praani', {
      body: data.body || '',
      icon: '/icons/icon-192.png?v=f794fbdb76',
      badge: '/icons/icon-192.png?v=f794fbdb76',
      tag: data.tag || 'praani',
      data: data.url ? { url: data.url } : undefined,
    })
  )
})

self.addEventListener('notificationclick', function (event) {
  event.notification.close()
  const url = event.notification.data?.url || '/'
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (clientList) {
      for (const client of clientList) {
        if ('focus' in client) {
          client.navigate(url)
          return client.focus()
        }
      }
      if (clients.openWindow) {
        return clients.openWindow(url)
      }
    })
  )
})
