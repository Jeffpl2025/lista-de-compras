// Guarda os arquivos do app para funcionar sem internet.
// Ao publicar uma versão nova, troque o número abaixo (v1 -> v2...).
const CACHE = "lista-compras-v25";
const ARQUIVOS = ["./", "index.html", "styles.css", "catalogo.js", "icones.js", "app.js", "ads.js", "scanner.js", "codigos.js", "recentes.js", "rolagem.js", "voltar.js", "vendor/zxing.min.js", "manifest.webmanifest", "icons/icon-192.png", "icons/icon-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  if (new URL(e.request.url).origin !== self.location.origin) return; // buscas de produto vão direto para a internet
  e.respondWith(
    fetch(e.request).then(r => {
      const copia = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copia));
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
