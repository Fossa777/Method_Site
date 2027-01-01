/* VERSION is supplied by Hugo; article caches and IndexedDB survive worker updates. */
'use strict';
importScripts('/pwa/store.js');
const VERSION = 'f75e7f5abbd9174dbf567184088c168420db2c6cbf3cf7af90d20fa9597528ab';
const SHELL = `fm-shell-${VERSION}`;
const ARTICLE_PREFIX = 'fm-article-';
const CORE = ['/pwa/offline.html', '/pwa/start.html', '/pwa/app.js', '/pwa/store.js', '/pwa/app.css', '/site.webmanifest', '/favicon.ico', '/apple-touch-icon.png', '/web-app-manifest-192x192.png', '/web-app-manifest-512x512.png'];
const MB = 1024 * 1024;
const LIMIT = 150 * MB;
const eligible = value => {
  const u = new URL(value, self.location.origin);
  return /^https?:$/.test(u.protocol) && !/\/(dzi|videos|presentations|reader)\/|_files\/|\.(apk|mp4|webm|mov|pdf|pptx?|dzi|zip)(?:$|\?)/i.test(u.pathname);
};
const resourceType = value => /\.(css|js|mjs|png|jpe?g|webp|gif|svg|ico|avif|woff2?|ttf|otf)(?:$|\?)/i.test(new URL(value).pathname);
const timeoutFetch = async (url, options = {}) => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  try { return await fetch(url, { ...options, signal: controller.signal, cache: 'no-store' }); }
  finally { clearTimeout(timer); }
};
self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(SHELL);
  await cache.addAll(CORE);
  await self.skipWaiting();
})()));
self.addEventListener('activate', event => event.waitUntil((async () => {
  const articles = await FMPWAStore.all();
  const active = new Set(articles.filter(a => a.saved).map(a => a.cacheName));
  await Promise.all((await caches.keys()).filter(k =>
    (k.startsWith('fm-shell-') && k !== SHELL) || (k.startsWith(ARTICLE_PREFIX) && !active.has(k))
  ).map(k => caches.delete(k)));
  await self.clients.claim();
})()));
async function savedResponse(request, clientId) {
  const records = (await FMPWAStore.all()).filter(a => a.saved);
  let owner;
  if (clientId) {
    const client = await self.clients.get(clientId);
    owner = client && records.find(a => new URL(a.url).pathname === new URL(client.url).pathname);
  }
  const ordered = owner ? [owner, ...records.filter(a => a !== owner)] : records;
  for (const article of ordered) {
    const cache = await caches.open(article.cacheName);
    const hit = await cache.match(request, { ignoreSearch: request.mode === 'navigate' });
    if (hit) return hit;
  }
}
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET') return;
  if (request.mode === 'navigate' && url.origin === self.location.origin) {
    event.respondWith((async () => {
      try { return await fetch(request, { cache: 'no-store' }); }
      catch {
        return await savedResponse(request, event.clientId) ||
          await (await caches.open(SHELL)).match(request, { ignoreSearch: url.pathname === '/pwa/start.html' }) ||
          await (await caches.open(SHELL)).match('/pwa/offline.html');
      }
    })());
  } else if (eligible(request.url) && (resourceType(url.href) || CORE.includes(url.pathname))) {
    event.respondWith((async () => {
      try { return await fetch(request, { cache: 'no-cache' }); }
      catch {
        return await savedResponse(request, event.clientId) ||
          await (await caches.open(SHELL)).match(request) || Response.error();
      }
    })());
  }
});
async function saveArticle(data, port) {
  const url = new URL(data.url);
  if (url.origin !== self.location.origin || !/^\/(ru|en)\/(posts|f|fo)\/[^/]+\/$/.test(url.pathname)) throw new Error('UnsupportedArticle');
  url.search = ''; url.hash = '';
  const all = await FMPWAStore.all();
  const old = all.find(a => a.url === url.href);
  const saved = all.filter(a => a.saved && a.url !== url.href);
  if (saved.length >= 30) throw new Error('LibraryLimit');
  const cacheName = ARTICLE_PREFIX + Date.now() + '-' + Math.random().toString(36).slice(2);
  const cache = await caches.open(cacheName);
  const pending = [url.href, ...CORE.map(p => new URL(p, self.location.origin).href), ...data.resources];
  const seen = new Set();
  let size = 0;
  try {
    while (pending.length) {
      const current = new URL(pending.shift(), url).href.split('#')[0];
      if (seen.has(current)) continue;
      if (!eligible(current)) throw new Error('ExcludedResource');
      if (current !== url.href && !CORE.some(p => new URL(p, self.location.origin).href === current) && !resourceType(current)) throw new Error('UnsupportedResource');
      seen.add(current);
      if (seen.size > 400) throw new Error('ArticleLimit');
      const response = await timeoutFetch(current, { mode: 'cors', credentials: new URL(current).origin === self.location.origin ? 'same-origin' : 'omit' });
      if (!response.ok || response.type === 'opaque') throw new Error('ResourceFailed: ' + current);
      const contentType = response.headers.get('Content-Type') || '';
      if (current === url.href && (!contentType.includes('text/html') || response.url !== url.href)) throw new Error('ArticleChanged');
      if (current !== url.href && !current.endsWith('.html') && contentType.includes('text/html')) throw new Error('ResourceFailed: ' + current);
      const length = Number(response.headers.get('Content-Length') || 0);
      if (length > 8 * MB) throw new Error('ArticleLimit');
      const body = await response.arrayBuffer();
      size += body.byteLength;
      if (body.byteLength > 8 * MB || size > 25 * MB || size + saved.reduce((n, a) => n + (a.bytes || 0), 0) > LIMIT) throw new Error('ArticleLimit');
      if (/\.css(?:\?|$)/i.test(current)) {
        const css = new TextDecoder().decode(body);
        const pattern = /url\(\s*['"]?([^'"\)\s]+)['"]?\s*\)|@import\s+['"]([^'"]+)['"]/g;
        for (const match of css.matchAll(pattern)) {
          const value = match[1] || match[2];
          if (!/^(data:|#)/i.test(value)) pending.push(new URL(value, response.url || current).href);
        }
      }
      const headers = new Headers(response.headers);
      headers.delete('content-encoding'); headers.delete('content-length');
      await cache.put(current, new Response(body, { status: response.status, statusText: response.statusText, headers }));
      port.postMessage({ progress: seen.size });
    }
    // The dependency graph was parsed by the page. Refuse a mixed-version snapshot.
    const storedHTML = await (await cache.match(url.href)).text();
    if (storedHTML !== data.html) throw new Error('ArticleChanged');
    await FMPWAStore.patch(url.href, { ...data.meta, saved: true, cacheName, bytes: size, savedAt: Date.now(), resources: [...seen] });
    if (old?.cacheName) await caches.delete(old.cacheName);
    return { bytes: size };
  } catch (error) { await caches.delete(cacheName); throw error; }
}
let queue = Promise.resolve();
self.addEventListener('message', event => {
  const port = event.ports[0];
  if (!port || !event.source?.url || new URL(event.source.url).origin !== self.location.origin) return;
  const work = async () => {
    try {
      if (event.data.type === 'SAVE') await saveArticle(event.data, port);
      else if (event.data.type === 'REMOVE') {
        const old = await FMPWAStore.get(event.data.url);
        await FMPWAStore.patch(event.data.url, { saved: false, cacheName: null, resources: [], bytes: 0 });
        if (old?.cacheName) await caches.delete(old.cacheName);
      } else throw new Error('UnknownMessage');
      port.postMessage({ done: true });
    } catch (error) { port.postMessage({ error: error.name === 'QuotaExceededError' ? 'QuotaExceededError' : error.message }); }
  };
  queue = queue.then(work, work);
  event.waitUntil(queue);
});
