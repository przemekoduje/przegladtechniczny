/* Service Worker dla przeglady-domu.com (iOS 16.4+ PWA + Desktop Web Push dla Admina) */
const SW_VERSION = "2026-12-26-v2";

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      // Usuń ewentualne stare cache'e i natychmiast przejmij kontrolę nad oknami PWA
      if ("caches" in self) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      await self.clients.claim();
    })()
  );
});

// Dla żądań nawigacji HTML (otwarcie PWA /m/, /admin, /) zawsze pobieraj świeży HTML z sieci,
// aby iOS PWA nigdy nie serwowała przestarzałego index.html z cache HTTP.
self.addEventListener("fetch", (event) => {
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request, { cache: "no-store" }).catch(() => fetch(event.request))
    );
  }
});

self.addEventListener("push", (event) => {
  let payload = {
    title: "Przeglądy Domu – Nowe powiadomienie",
    body: "Pojawiła się nowa aktywność w panelu administratora.",
    url: "/admin",
    tag: "pd-admin-push",
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      payload = { ...payload, ...parsed };
    } catch {
      payload.body = event.data.text() || payload.body;
    }
  }

  const options = {
    body: payload.body,
    icon: "/icons/icon-192.png",
    badge: "/icons/icon-192.png",
    tag: payload.tag || "pd-admin-push",
    renotify: true,
    vibrate: [200, 100, 200],
    data: {
      url: payload.url || "/admin",
    },
  };

  event.waitUntil(self.registration.showNotification(payload.title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl =
    (event.notification && event.notification.data && event.notification.data.url) ||
    "/admin";

  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          if ("focus" in client) {
            client.focus();
            if ("navigate" in client) {
              return client.navigate(targetUrl);
            }
            return client;
          }
        }
        if (self.clients.openWindow) {
          return self.clients.openWindow(targetUrl);
        }
        return null;
      })
  );
});
