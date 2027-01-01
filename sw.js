// عامل خدمة دليل الدكتوراه: تحديث فوري مع بقاء العمل دون اتصال.
// غيّر رقم النسخة عند كل نشر حتى تُحذف الذاكرات القديمة.
const VERSION = "2027-01-01-pwa-update-1";
const CACHE = "dalil-dr-" + VERSION;
const CORE = [
  "/", "/index.html", "/style.css", "/manifest.webmanifest", "/icon.svg",
  "/icon-192.png", "/icon-512.png", "/icon-maskable-512.png",
  "/court-deck.html", "/benefits-deck.html",
  "/part-0.txt", "/part-1.txt", "/part-2.txt", "/part-3.txt",
  "/part-4.txt", "/part-5.txt", "/part-6.txt", "/part-7.txt",
  "/part-8.txt", "/part-9.txt", "/part-10.txt", "/part-11.txt"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(CORE.map((u) => new Request(u, { cache: "reload" }))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// زر «حدّث الآن» في الصفحة يطلب التفعيل الفوري صراحة.
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") self.skipWaiting();
});

function isFreshContent(url, request) {
  return request.mode === "navigate"
    || url.pathname === "/" || url.pathname.endsWith(".html")
    || /\/part-\d+\.txt$/.test(url.pathname)
    || url.pathname.endsWith(".webmanifest")
    || url.pathname.endsWith(".css");
}

async function networkFirst(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request, { cache: "no-cache" });
    if (response && response.ok) cache.put(request, response.clone());
    return response;
  } catch (err) {
    const hit = await cache.match(request, { ignoreSearch: true });
    if (hit) return hit;
    if (request.mode === "navigate") {
      const shell = await cache.match("/index.html");
      if (shell) return shell;
    }
    throw err;
  }
}

async function staleWhileRevalidate(request, event) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(request, { ignoreSearch: true });
  const network = fetch(request).then((response) => {
    if (response && response.ok) cache.put(request, response.clone());
    return response;
  }).catch(() => hit);
  if (hit) {
    event.waitUntil(network.catch(() => {}));
    return hit;
  }
  return network;
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  // لا نلمس طلبات الحساب والخدمات الخارجية: تمر كما هي دائما.
  if (url.origin !== self.location.origin) return;
  if (url.pathname === "/sw.js") return;
  event.respondWith(
    isFreshContent(url, request)
      ? networkFirst(request)
      : staleWhileRevalidate(request, event)
  );
});
