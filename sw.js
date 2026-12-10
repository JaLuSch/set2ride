// Set2Ride – Offline-Speicher (Service Worker).
// Vorlage: Beim Bauen setzt vite.config.ts (Plugin „offline“) VERSION und DATEIEN ein und legt sie als dist/sw.js ab.
// Prinzip: Alle App-Dateien werden beim Installieren gespeichert und danach zuerst aus dem Speicher geliefert.
// Eine neue Version wartet, bis die App sie per Knopf übernimmt (Nachricht „jetzt-aktualisieren“) oder neu gestartet wird.
// Karte und Ortssuche (fremde Server) laufen immer übers Netz und werden nicht gespeichert.

const VERSION = "5ea23d18cd2b";
const DATEIEN = [
  "assets/Karte-CXyvBnFa.css",
  "assets/Karte-CmW6pGAK.js",
  "assets/dolomiten-routen-B5Vxrex7.js",
  "assets/index-B88r9Fly.css",
  "assets/index-BlJlzESb.js",
  "assets/inter-Clf-tXEM.woff2",
  "assets/maplibre-gl-worker-BIfDCW5g.mjs",
  "assets/serif-DtIb18xH.woff2",
  "./",
  "manifest.webmanifest",
  "marke/app-icon-maskable.svg",
  "marke/app-icon.svg",
  "marke/apple-touch-icon.png",
  "marke/favicon-16.png",
  "marke/favicon-32.png",
  "marke/favicon-48.png",
  "marke/favicon.svg",
  "marke/icon-192.png",
  "marke/icon-512.png",
  "marke/icon-maskable-512.png",
  "marke/set2ride-logo-dark.svg",
  "marke/set2ride-logo-light.svg",
  "marke/set2ride-logo-stacked-dark.svg",
  "marke/set2ride-logo-stacked-light.svg",
  "marke/set2ride-symbol-dark.svg",
  "marke/set2ride-symbol-light.svg",
  "marke/set2ride-symbol-mono-black.svg",
  "marke/set2ride-symbol-mono-white.svg",
  "marke/set2ride-wordmark-dark.svg",
  "marke/set2ride-wordmark-light.svg"
];
const SPEICHER = `set2ride-${VERSION}`;

self.addEventListener('install', event => {
  event.waitUntil(caches.open(SPEICHER).then(cache => cache.addAll(DATEIEN)));
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(key => key.startsWith('set2ride-') && key !== SPEICHER).map(key => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', event => {
  if (event.data === 'jetzt-aktualisieren') self.skipWaiting();
});

self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    // Jede Seite der App ist dieselbe index.html (Reisen stehen hinter dem #)
    event.respondWith(caches.match('./', { cacheName: SPEICHER, ignoreSearch: true, ignoreVary: true }).then(hit => hit || fetch(request)));
    return;
  }
  event.respondWith(caches.match(request, { cacheName: SPEICHER, ignoreVary: true }).then(hit => hit || fetch(request)));
});
