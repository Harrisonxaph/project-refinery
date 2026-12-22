import { readdirSync, writeFileSync } from "node:fs";
const assets = readdirSync("dist/assets").map((x) => "/assets/" + x);
writeFileSync(
  "dist/sw.js",
  `
const files=${JSON.stringify(["/", ...assets])},key='refinery-'+files.slice(1).join()
self.oninstall=e=>e.waitUntil(caches.open(key).then(c=>c.addAll(files)))
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('refinery-')&&k!==key).map(k=>caches.delete(k)))))
self.onfetch=e=>{if(files.includes(new URL(e.request.url).pathname)&&e.request.method==='GET'&&new URL(e.request.url).origin===location.origin)e.respondWith(caches.open(key).then(c=>c.match(e.request.url,{ignoreVary:true})).then(hit=>hit||fetch(e.request)))}
`,
);
