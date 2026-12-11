// Режимы ИВЛ — service worker. Версия меняется при каждой сборке.
const VER = 'ivl-9cf77d8931';
const CORE = ["./", "./index.html", "./data.js", "./ge.js", "./more.js", "./ge2.js", "./medtronic.js", "./hamilton.js", "./draeger.js", "./mindray.js", "./maquet.js", "./transport.js", "./neo.js", "./neo2.js", "./alarms.js", "./checks.js", "./tiers.js", "./tools.js", "./sim.js", "./manifest.webmanifest", "./apple-touch-icon.png", "./icon-192.png", "./icon-512.png", "./icon-maskable-512.png"];
self.addEventListener('install', e => {
  // ?v= обходит кэш CDN GitHub Pages (до 10 мин); страница должна быть той же сборки, иначе установка откладывается
  e.waitUntil(caches.open(VER).then(c => Promise.all(CORE.map(async u => {
    const res = await fetch(new Request(u + (u.includes('?') ? '&' : '?') + 'v=' + VER, {cache: 'reload'}));
    if (!res.ok) throw new Error(u + ' ' + res.status);
    if (u === './' || u === './index.html') { const t = await res.clone().text(); if (!t.includes("'" + VER + "'")) throw new Error('stale ' + u); }
    await c.put(u, res);
  }))).catch(err => { caches.delete(VER); throw err; }).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('ivl-') && k !== VER && k !== 'ivl-fonts').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'ver' && e.source) e.source.postMessage({ver: VER}); });
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  // шрифты Google: из кэша, в фоне обновляем
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open('ivl-fonts').then(async c => {
      const hit = await c.match(r);
      const net = fetch(r).then(res => { if (res && (res.ok || res.type === 'opaque')) c.put(r, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    }));
    return;
  }
  if (u.origin !== location.origin) return;
  // приложение: сначала кэш, без сети — тоже работает
  e.respondWith(caches.open(VER).then(async c => {
    const hit = await c.match(r, {ignoreSearch: true}) || (r.mode === 'navigate' ? await c.match('./index.html') : null);
    if (hit) return hit;
    try { const res = await fetch(r); if (res.ok) c.put(r, res.clone()); return res; }
    catch (err) { return r.mode === 'navigate' ? c.match('./index.html') : Response.error(); }
  }));
});
