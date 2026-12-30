import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

// Simulate installation under the Pages subdirectory and a cold offline launch.
const scope = "https://example.org/Loopshift/";
const listeners = {}, files = new Map(), removed = [];
let claimed = false, activated = false;
const self = {
  registration: {scope}, clients: {claim: () => claimed = true},
  addEventListener: (type, f) => listeners[type] = f,
  skipWaiting: () => activated = true,
};
const cache = {
  addAll: requests => {
    for (const req of requests) {
      assert(req.url.startsWith(scope));
      assert.equal(req.cache,"reload");
      const file = req.url.slice(scope.length);
      files.set(req.url, readFileSync(new URL(file,import.meta.url)));
    }
  },
  match: url => files.get(url),
};
const caches = {
  open: () => Promise.resolve(cache),
  keys: () => ["loopshift-shell-previous","other-game"],
  delete: name => removed.push(name),
};
vm.runInNewContext(readFileSync(new URL("sw.js",import.meta.url),"utf8"), {self,caches,URL,Request});
async function fire(event, extra) {
  let promise;
  const set = value => promise = value;
  listeners[event]({waitUntil:set, respondWith:set, ...extra});
  return promise;
}
await fire("install");
assert(!activated);
await fire("message", {data:"APPLY"});
assert(activated);
await fire("activate");
assert(claimed);
assert.deepEqual(removed, ["loopshift-shell-previous"]);
const load = path => fire("fetch",{request:new Request(new URL(path,scope))});
assert.equal(await load("./?guest"),files.get(scope+"index.html"));
assert.equal(await load("../other-game/"),undefined);
const manifest = JSON.parse(await load("manifest.webmanifest"));
assert.equal(new URL(manifest.start_url,scope).href,scope);
for (const {src,sizes} of manifest.icons) {
  const png = await load(src);
  assert.equal(png.readUInt32BE(16)+"x"+png.readUInt32BE(20),sizes);
}
for (const [url, bytes] of files) {
  if (!/\.(html|js)$/.test(url)) continue;
  for (const [,path] of bytes.toString().matchAll(/(?:src=|href=|from |decode\()"([^."]*\.?[^"]+?)"/g)) {
    if (!/\.(js|css|mp3|png|svg|webp|webmanifest)(\?|$)/.test(path)) continue;
    assert.ok(await load(path), path);
  }
}
for (const file of ["soundtrack.js","title.mp3","lab.mp3","actions.mp3","arithmetic.mp3","logic.mp3","sorting.mp3","memory.mp3","advanced.mp3"])
  assert.ok(await load(file), file);
console.log(files.size + " cached files, offline routes, icons and worker activation passed.");
