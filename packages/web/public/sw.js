// Lightweight Service Worker scoped strictly to /remote/.
// Caches immutable hashed assets and PWA icons for instant mobile startup
// while never intercepting API, WebSocket, auth, or cross-origin requests.
const CACHE_NAME = "prx-remote-shell-v4";
const ASSET_PREFIX = "/remote/v4/assets/";
const SHELL_ICONS = [
  "/remote/v4/manifest.webmanifest",
  "/remote/v4/pwa-192x192.png",
  "/remote/v4/pwa-512x512.png",
  "/remote/v4/apple-touch-icon.png",
];

const OFFLINE_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <meta name="theme-color" content="#111113" />
    <title>PRX Code Remote - Offline</title>
    <style>
      body {
        margin: 0;
        min-height: 100dvh;
        display: flex;
        align-items: center;
        justify-content: center;
        background: #111113;
        color: #f4f1ea;
        font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
        padding: 24px;
        box-sizing: border-box;
      }
      .card {
        max-width: 360px;
        width: 100%;
        background: #18181b;
        border: 1px solid rgba(212, 168, 83, 0.28);
        border-radius: 18px;
        padding: 28px 24px;
        text-align: center;
        box-shadow: 0 24px 48px rgba(0, 0, 0, 0.45);
      }
      h1 { margin: 14px 0 8px; font-size: 18px; font-weight: 600; }
      p { margin: 0 0 20px; font-size: 13px; line-height: 1.55; color: #a1a1aa; }
      button {
        width: 100%;
        height: 42px;
        border: 0;
        border-radius: 11px;
        background: linear-gradient(135deg, #f3d285, #d4a853);
        color: #14120e;
        font-weight: 600;
        font-size: 14px;
        cursor: pointer;
      }
    </style>
  </head>
  <body>
    <main class="card">
      <svg width="44" height="44" viewBox="0 0 40 40" fill="none" aria-hidden="true">
        <g stroke="#d4a853" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M8 20h10.5l9.5-9.5" />
          <path d="M22.5 10.5H28V16" />
          <path d="M18.5 20L28 29.5" />
          <path d="M28 24v5.5h-5.5" />
        </g>
        <circle cx="8" cy="20" r="2.6" fill="#f3d285" />
      </svg>
      <h1>You are offline</h1>
      <p>PRX Code Remote could not reach the relay. Check your connection and try again.</p>
      <button type="button" onclick="location.reload()">Retry connection</button>
    </main>
    <script>window.addEventListener("online", () => location.reload());</script>
  </body>
</html>`;

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL_ICONS).catch(() => undefined)),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith("prx-remote-shell-") && key !== CACHE_NAME)
          .map((key) => caches.delete(key)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  let url;
  try {
    url = new URL(req.url);
  } catch {
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith("/remote")) return;
  if (
    url.pathname.startsWith("/api/") ||
    url.pathname.startsWith("/ws") ||
    url.pathname.endsWith("/sw.js")
  ) {
    return;
  }

  // Immutable hashed JS/CSS/WASM/font bundles -> cache-first.
  if (url.pathname.startsWith(ASSET_PREFIX)) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const hit = await cache.match(req);
        if (hit) return hit;
        const fresh = await fetch(req);
        if (fresh.ok && fresh.status === 200) {
          cache.put(req, fresh.clone()).catch(() => undefined);
        }
        return fresh;
      }),
    );
    return;
  }

  // SPA navigation HTML -> network-first with Obsidian Gold offline fallback.
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req).catch(
        () =>
          new Response(OFFLINE_HTML, {
            status: 503,
            headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
          }),
      ),
    );
    return;
  }

  // Manifest and PWA icons -> stale-while-revalidate.
  if (
    url.pathname.endsWith(".webmanifest") ||
    url.pathname.endsWith(".png") ||
    url.pathname.endsWith(".ico")
  ) {
    event.respondWith(
      caches.open(CACHE_NAME).then(async (cache) => {
        const hit = await cache.match(req);
        const networkPromise = fetch(req)
          .then((fresh) => {
            if (fresh.ok && fresh.status === 200) {
              cache.put(req, fresh.clone()).catch(() => undefined);
            }
            return fresh;
          })
          .catch(() => hit);
        return hit ?? (await networkPromise);
      }),
    );
  }
});
