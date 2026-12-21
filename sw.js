var CACHE = "dbd-guide-v6";

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return cache.addAll([
        "index.html",
        "css/app.css",
        "css/tactics.css",
        "js/app.js",
        "js/data.js",
        "js/data-killers.js",
        "js/data-survivors.js",
        "js/data-perks.js",
        "js/data-synergy.js",
        "js/qte.js",
        "js/tactics.js",
        "js/qrcode.js",
        "manifest.webmanifest"
      ]);
    }).then(function () {
      return self.skipWaiting();
    })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (key) {
        return key.indexOf("dbd-guide-") === 0 && key !== CACHE;
      }).map(function (key) {
        return caches.delete(key);
      }));
    }).then(function () {
      return self.clients.claim();
    })
  );
});

function notify(done, total, failed, finished) {
  return self.clients.matchAll({ includeUncontrolled: true }).then(function (clients) {
    clients.forEach(function (client) {
      client.postMessage({
        type: finished ? "cache-done" : "cache-progress",
        done: done,
        total: total,
        failed: failed
      });
    });
  });
}

function cacheAll(urls) {
  return caches.open(CACHE).then(function (cache) {
    var cursor = 0;
    var done = 0;
    var failed = 0;
    var total = urls.length;
    function pump() {
      if (cursor >= urls.length) return Promise.resolve();
      var url = urls[cursor++];
      return cache.match(url).then(function (hit) {
        if (hit) return;
        return fetch(url).then(function (res) {
          if (!res || !res.ok) {
            failed++;
            return;
          }
          return cache.put(url, res);
        }).catch(function () {
          failed++;
        });
      }).then(function () {
        done++;
        if (done % 10 === 0 && done !== total) notify(done, total, failed, false);
      }).then(function () {
        return pump();
      });
    }
    var jobs = [];
    var workers = Math.min(4, urls.length || 1);
    for (var i = 0; i < workers; i++) jobs.push(pump());
    return Promise.all(jobs).then(function () {
      return notify(total, total, failed, true);
    });
  });
}

self.addEventListener("message", function (event) {
  if (!event.data || event.data.type !== "cache-all") return;
  var urls = event.data.urls || [];
  event.waitUntil(cacheAll(urls));
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf("/__lan") === 0) return;
  event.respondWith(
    fetch(req).then(function (res) {
      if (res && res.status === 200 && res.type === "basic") {
        var copy = res.clone();
        caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        if (hit) return hit;
        if (req.mode === "navigate") return caches.match("index.html");
        return new Response("", { status: 504, statusText: "offline" });
      });
    })
  );
});
