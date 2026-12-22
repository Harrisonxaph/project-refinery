import { readdirSync, writeFileSync } from "node:fs";
const assets = readdirSync("dist/assets").map((x) => "/assets/" + x);
writeFileSync(
  "dist/sw.js",
  `
const files = ${JSON.stringify(["/", ...assets])}
const key = 'refinery-v13-' + files.slice(1).join()
async function refresh(cache,path) {
  const response = await fetch(path,{cache:'reload'})
  if(!response.ok) throw Error('Asset unavailable')
  if(path==='/' && !(await response.clone().text()).includes(files.find(f=>f.startsWith('/assets/index-')&&f.endsWith('.js'))))
    throw Error('Home screen and worker versions differ')
  await cache.put(path,response)
}
async function install() {
  const cache = await caches.open(key)
  await refresh(cache,'/')
  await cache.addAll(files.slice(1).filter(f => !f.endsWith('.wasm')))
  // Keep the earlier lessons available even if the larger SQL binary cannot fit.
  for (const file of files.filter(f => f.endsWith('.wasm'))) {
    try { await cache.add(file) } catch { /* retry on demand */ }
  }
}
self.oninstall = e => e.waitUntil(install())
self.onactivate = e => e.waitUntil(caches.keys().then(keys => Promise.all(
  keys.filter(k => k.startsWith('refinery-') && k !== key).map(k => caches.delete(k))
)))
self.onmessage = event => {
  if(event.data?.type !== 'offline-check' || !event.ports[0]) return
  const reply = event.ports[0]
  event.waitUntil((async()=>{
    const cache = await caches.open(key)
    const present = new Set((await cache.keys()).map(r=>new URL(r.url).pathname))
    let count=0
    for(const path of files){
      if(present.has(path)) continue
      if(event.data.repair){
        try { await refresh(cache,path); continue } catch {}
      }
      count++
    }
    reply.postMessage(count)
  })().catch(()=>reply.postMessage(-1)))
}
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
