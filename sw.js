// Minimal service worker — caches the app shell so the icon/UI loads instantly,
// while weather data always comes fresh from the network.
const CACHE_NAME = "skyline-shell-v1";
const SHELL_FILES = ["./index.html", "./manifest.json", "./icon.svg"];

self.addEventListener("install", function(event){
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache){
      return cache.addAll(SHELL_FILES);
    }).catch(function(){ /* best effort */ })
  );
  self.skipWaiting();
});

self.addEventListener("activate", function(event){
  event.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k !== CACHE_NAME; }).map(function(k){ return caches.delete(k); }));
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", function(event){
  const url = event.request.url;
  // Never cache live weather/geocoding API calls — always fetch fresh.
  if (url.indexOf("open-meteo.com") !== -1){
    return; // let it go to network normally
  }
  event.respondWith(
    caches.match(event.request).then(function(cached){
      return cached || fetch(event.request);
    })
  );
});