// Shows HIVE_ notifications. No offline caching, so updates appear at once.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("push", e => {
  const d = e.data ? e.data.json() : {};
  e.waitUntil(self.registration.showNotification(d.title || "HIVE_", { body: d.body || "", icon: "/icon-192.png" }));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: "window" }).then(w => (w[0] ? w[0].focus() : clients.openWindow("/"))));
});
