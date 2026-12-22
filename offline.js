import { readdirSync, writeFileSync } from "node:fs";
const assets = readdirSync("dist/assets").map((x) => "/assets/" + x);
writeFileSync(
  "dist/sw.js",
  `
const files = ${JSON.stringify(["/", ...assets])}
const key = 'refinery-' + files.slice(1).join()
async function install() {
  const cache = await caches.open(key)
  await cache.addAll(files.filter(f => !f.endsWith('.wasm')))
  // Keep the earlier lessons available even if the larger SQL binary cannot fit.
  for (const file of files.filter(f => f.endsWith('.wasm'))) {
    try { await cache.add(file) } catch { /* retry on demand */ }
  }
}
self.oninstall = e => e.waitUntil(install())
self.onactivate = e => e.waitUntil(caches.keys().then(keys => Promise.all(
  keys.filter(k => k.startsWith('refinery-') && k !== key).map(k => caches.delete(k))
)))
async function serve(request) {
  const cache = await caches.open(key)
  const hit = await cache.match(request.url, {ignoreVary: true})
  if (hit) return hit
  const response = await fetch(request)
  if (response.ok) {
    try { await cache.put(request, response.clone()) } catch { /* serve online */ }
  }
  return response
}
self.onfetch = e => {
  const url = new URL(e.request.url)
  if (url.origin === location.origin && files.includes(url.pathname) && e.request.method === 'GET') {
    e.respondWith(serve(e.request))
  }
}
`,
);
