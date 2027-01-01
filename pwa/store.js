/* Shared by the page and service worker. Never store article bodies in IndexedDB. */
(() => {
  'use strict';
  let connection;
  const db = () => connection ||= new Promise((resolve, reject) => {
    const request = indexedDB.open('fossamethod-library', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('articles', { keyPath: 'url' });
    request.onsuccess = () => { request.result.onversionchange = () => { request.result.close(); connection = null; }; resolve(request.result); };
    request.onerror = () => { connection = null; reject(request.error); };
    request.onblocked = () => reject(new Error('StorageBlocked'));
  });
  async function run(mode, operation) {
    const database = await db();
    return new Promise((resolve, reject) => {
      const tx = database.transaction('articles', mode);
      let result;
      tx.oncomplete = () => resolve(result);
      tx.onerror = tx.onabort = () => reject(tx.error || new Error('StorageError'));
      operation(tx.objectStore('articles'), value => { result = value; });
    });
  }
  self.FMPWAStore = {
    all: () => run('readonly', (s, done) => { s.getAll().onsuccess = e => done(e.target.result); }),
    get: url => run('readonly', (s, done) => { s.get(url).onsuccess = e => done(e.target.result); }),
    patch: (url, patch) => run('readwrite', (s, done) => {
      s.get(url).onsuccess = e => {
        const record = Object.assign({ url }, e.target.result, patch);
        s.put(record); done(record);
      };
    }),
    prune: () => run('readwrite', s => {
      s.getAll().onsuccess = e => {
        const rows = e.target.result.sort((a, b) => (b.visited || 0) - (a.visited || 0));
        rows.forEach((r, i) => {
          if (i >= 200 && !r.saved && !r.bookmark) s.delete(r.url);
          else if (i >= 200 && r.visited) { delete r.visited; s.put(r); }
        });
      };
    })
  };
})();
