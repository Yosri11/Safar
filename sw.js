const CACHE = "safar-static-v4";
const CORE = [
  "./", "./index.html", "./flights.html", "./packages.html", "./package.html",
  "./omra-hajj.html", "./destinations.html", "./destination.html", "./about.html",
  "./contact.html", "./404.html", "./legal/mentions-legales.html", "./legal/cgv.html",
  "./legal/privacy.html", "./css/tokens.css", "./css/base.css", "./css/layout.css",
  "./css/components.css", "./css/pages.css", "./css/rtl-overrides.css",
  "./js/main.js", "./js/config.js", "./js/i18n.js", "./js/ui/shell.js",
  "./js/ui/pages.js", "./js/utils/format.js", "./js/data/airports.js",
  "./js/data/content.js", "./js/data/generateFlights.js", "./js/services/flightService.js",
  "./data/airports.json", "./data/packages.json", "./data/destinations.json",
  "./data/i18n/fr.json", "./data/i18n/ar.json", "./data/i18n/en.json",
  "./manifest.json", "./assets/icons/favicon.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(CORE)));
  self.skipWaiting();
});
self.addEventListener("activate", (event) => {
  event.waitUntil(Promise.all([
    caches.keys().then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))),
    self.clients.claim()
  ]));
});
self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET" || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(caches.match(event.request).then((cached) => cached || fetch(event.request).then((response) => {
    if (response.ok) {
      const copy = response.clone();
      caches.open(CACHE).then((cache) => cache.put(event.request, copy));
    }
    return response;
  }).catch(() => event.request.mode === "navigate" ? caches.match("./404.html") : Response.error())));
});
