// Shows reminders that arrive through Web Push.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) =>
  event.waitUntil(self.clients.claim())
);

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = { body: event.data ? event.data.text() : "" };
  }

  const title = data.title || "⏰ Task reminder";
  const options = {
    body: data.body || "You have a task due.",
    icon: "/icon-192.png",
    badge: "/icon-192.png",
    data: { date: data.date || null },
  };

  // Always show a notification. Safari removes push permission otherwise.
  event.waitUntil(self.registration.showNotification(title, options));
});

// Tapping the notification opens (or focuses) the app
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((windows) => {
        if (windows.length > 0) return windows[0].focus();
        return self.clients.openWindow("/");
      })
  );
});