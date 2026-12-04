self.addEventListener('push', event => {
  if (!event.data) return;

  let payload;
  try {
    payload = event.data.json();
  } catch {
    payload = { title: 'Makenna Learning Lab', body: event.data.text() };
  }

  const title = typeof payload.title === 'string' ? payload.title : 'Makenna Learning Lab';
  const options = {
    body: typeof payload.body === 'string' ? payload.body : '',
    icon: '/icon-192x192.png',
    badge: '/icon-96x96.png',
    tag: typeof payload.tag === 'string' ? payload.tag : undefined,
    data: { url: typeof payload.url === 'string' ? payload.url : '/' },
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const requestedPath = event.notification.data?.url;
  let targetUrl = new URL('/', self.location.origin);
  if (typeof requestedPath === 'string' && requestedPath.startsWith('/') && !requestedPath.startsWith('//')) {
    targetUrl = new URL(requestedPath, self.location.origin);
  }

  event.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(clients => {
    const appClient = clients.find(client => new URL(client.url).origin === self.location.origin);
    if (appClient) {
      const navigation = 'navigate' in appClient
        ? appClient.navigate(targetUrl.href)
        : Promise.resolve(appClient);
      return navigation.then(client => (client || appClient).focus());
    }
    return self.clients.openWindow(targetUrl.href);
  }));
});
