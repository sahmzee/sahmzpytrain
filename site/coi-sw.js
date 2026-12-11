// Service worker that makes the page "cross-origin isolated" on hosts that can't send the
// COOP/COEP headers themselves (e.g. GitHub Pages). Isolation enables SharedArrayBuffer,
// which the course uses for an instant Stop button and for input().
// serve.py already sends the headers, so there this worker is never registered.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (new URL(req.url).origin !== self.location.origin) return; // e.g. the GitHub API (CORS): leave alone
  if (req.cache === "only-if-cached" && req.mode !== "same-origin") return;
  event.respondWith(
    fetch(req).then((res) => {
      if (res.status === 0) return res; // opaque response: leave untouched
      const headers = new Headers(res.headers);
      headers.set("Cross-Origin-Embedder-Policy", "require-corp");
      headers.set("Cross-Origin-Opener-Policy", "same-origin");
      headers.set("Cross-Origin-Resource-Policy", "same-origin");
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
    })
  );
});
