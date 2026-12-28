/* Guarda la app entera en el celular y la sirve desde ahí. preparar.js completa VERSION y ARCHIVOS.
   Una versión nueva se baja completa en segundo plano y se usa la próxima vez que se abre. */
var VERSION = "270e9cce40", ARCHIVOS = ["./","datos.js","motor.js","guardado.js","app.js","instalar.js","app.webmanifest","icono-192.png","icono-512.png","icono-mascara.png","icono-apple.png"];
var APP = "rutina-" + VERSION, LETRA = "rutina-letra-1";

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(APP).then(function (c) {
    return c.addAll(ARCHIVOS.map(function (a) { return new Request(a, { cache:"reload" }); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return /^rutina-/.test(k) && k !== APP && k !== LETRA; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET") return;
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.open(LETRA).then(function (c) {
      return c.match(e.request.url).then(function (r) { return r || fetch(e.request).then(function (n) { if (n.ok || n.type === "opaque") c.put(e.request.url, n.clone()); return n; }); });
    }));
    return;
  }
  if (u.origin !== location.origin) return;
  e.respondWith(caches.open(APP).then(function (c) {
    return c.match(e.request.mode === "navigate" ? "./" : e.request, { ignoreSearch:true }).then(function (r) { return r || fetch(e.request); });
  }));
});
