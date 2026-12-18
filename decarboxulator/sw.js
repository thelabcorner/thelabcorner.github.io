// Retirement worker for https://thelabcorner.github.io/decarboxulator/ only.
// Keep this script at the original URL as a direct, same-origin 200 response.
// No fetch handler: future requests go to the network and see the normal redirect.
// Do not delete caches, IndexedDB or localStorage, or navigate open pages.
self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});
