// Sin esto, una versión nueva de este archivo espera a que se cierre la app.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  if (!event.data) return;
  let data = {};
  try {
    data = event.data.json();
  } catch {
    return;
  }
  const { title, body, url } = data;
  event.waitUntil(
    self.registration.showNotification(title || "LosMo Pay", {
      body: body || "",
      icon: "/icon.png",
      data: { url: url || "/inicio" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || "/inicio", self.location.origin).href;
  event.waitUntil(
    (async () => {
      const [client] = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      if (client) {
        try {
          await client.focus();
          if (client.url !== url) await client.navigate(url);
          return;
        } catch {
          // Algunos navegadores no dejan navegar una ventana ya abierta.
        }
      }
      await self.clients.openWindow(url);
    })(),
  );
});
