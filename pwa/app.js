(() => {
  'use strict';
  const standaloneQuery = matchMedia('(display-mode: standalone)');
  const standalone = () => standaloneQuery.matches || navigator.standalone === true;
  const getLocal = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const putLocal = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
  const fallbackLanguage = document.body.dataset.pwaFallback && (getLocal('fm-pwa-language') || new URLSearchParams(location.search).get('lang'));
  const lang = fallbackLanguage ? (fallbackLanguage === 'en' ? 'en' : 'ru') : document.documentElement.lang.startsWith('en') ? 'en' : 'ru';
  const en = lang === 'en';
  const t = en ? {
    library:'Library', save:'Save offline', update:'Update copy', remove:'Remove offline copy', bookmark:'Bookmark', unbookmark:'Remove bookmark',
    saved:'Available offline', missing:'Offline copy is missing. Save it again.', saving:'Saving resources:', busy:'Checking saved copy…', online:'Online only',
    savedTab:'Saved', bookmarks:'Bookmarks', history:'History', close:'Close', empty:'No articles yet.', delete:'Remove', resume:'Resume reading',
    note:'Stored on this device only. Your browser or operating system may clear this data. Videos, presentations and microscope slides need an internet connection.',
    error:'Could not save. Check the connection and access to article images. The previous copy, if any, is kept.',
    quota:'Not enough storage. Remove some saved articles and try again.', limit:'Storage limit: 30 articles, 150 MB total, 25 MB per article, 8 MB per resource.',
    changed:'The article changed during saving. Try again.', storage:'Local storage is unavailable. Check your browser settings.',
    install:'Install FossaMethod', pitch:'Read offline, keep bookmarks and return to articles.',
    steps:['Tap Share in your browser.','Choose Add to Home Screen.','If offered, enable Open as Web App.'],
    network:'An internet connection is required for this content.', deleted:'Removed.', refreshing:'Updating offline copy…',
    refreshFailed:'The offline copy could not be updated. The previous copy is kept.', restore:'Reading position saved', clearPosition:'Forget position'
  } : {
    library:'Библиотека', save:'Сохранить офлайн', update:'Обновить копию', remove:'Удалить офлайн-копию', bookmark:'В закладки', unbookmark:'Убрать закладку',
    saved:'Доступно офлайн', missing:'Офлайн-копия утрачена. Сохрани статью заново.', saving:'Сохранение ресурсов:', busy:'Проверка сохранённой копии…', online:'Только онлайн',
    savedTab:'Сохранённые', bookmarks:'Закладки', history:'История', close:'Закрыть', empty:'Здесь пока нет статей.', delete:'Удалить', resume:'Продолжить чтение',
    note:'Данные хранятся только на этом устройстве. Браузер или ОС могут их очистить. Видео, презентации и препараты микроскопа требуют интернета.',
    error:'Не удалось сохранить. Проверь подключение и доступность изображений статьи. Прежняя копия, если она была, сохранена.',
    quota:'Недостаточно места. Удали часть сохранённых статей и попробуй снова.', limit:'Лимит: 30 статей, всего 150 МБ, 25 МБ на статью, 8 МБ на ресурс.',
    changed:'Статья изменилась во время сохранения. Попробуй ещё раз.', storage:'Локальное хранилище недоступно. Проверь настройки браузера.',
    install:'Установи FossaMethod', pitch:'Читай без интернета, сохраняй закладки и возвращайся к статьям.',
    steps:['Нажми «Поделиться» в браузере.','Выбери «На экран Домой».','Если доступно, включи открытие как веб-приложения.'],
    network:'Для этого материала нужно подключение к интернету.', deleted:'Удалено.', refreshing:'Обновление офлайн-копии…',
    refreshFailed:'Не удалось обновить офлайн-копию. Прежняя копия сохранена.', restore:'Позиция чтения сохранена', clearPosition:'Забыть позицию'
  };
  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }
  function button(text, action) {
    const node = element('button', text); node.type = 'button'; node.addEventListener('click', action); return node;
  }
  function errorText(error) {
    if (/QuotaExceeded/.test(error.message)) return t.quota;
    if (/Limit/.test(error.message)) return t.limit;
    if (/ArticleChanged/.test(error.message)) return t.changed;
    return t.error;
  }
  let registration;
  if ('serviceWorker' in navigator && window.isSecureContext) {
    registration = navigator.serviceWorker.register('/sw.js', { scope:'/', updateViaCache:'none' });
    registration.catch(() => {});
  }
  async function message(data, progress) {
    if (!registration) throw new Error('ServiceWorkerUnavailable');
    await registration;
    let readinessTimer;
    const ready = await Promise.race([navigator.serviceWorker.ready, new Promise((_,reject) => { readinessTimer = setTimeout(() => reject(new Error('WorkerTimeout')),20000); })]).finally(() => clearTimeout(readinessTimer));
    return new Promise((resolve, reject) => {
      const channel = new MessageChannel();
      let timer;
      const reset = () => { clearTimeout(timer); timer = setTimeout(() => { channel.port1.close(); reject(new Error('WorkerTimeout')); }, 90000); };
      reset();
      channel.port1.onmessage = event => {
        reset();
        if (event.data.progress) progress?.(event.data.progress);
        if (event.data.done || event.data.error) {
          clearTimeout(timer); channel.port1.close();
          if (event.data.error) reject(new Error(event.data.error)); else resolve();
        }
      };
      (navigator.serviceWorker.controller || ready.active).postMessage(data, [channel.port2]);
    });
  }
  const articlePath = document.querySelector('meta[name="fm-pwa-article"]')?.content;
  const articleURL = articlePath ? new URL(articlePath, location.origin).href : null;
  const meta = () => ({
    title:document.querySelector('meta[name="fm-pwa-title"]')?.content || document.title,
    lang, cover:document.querySelector('meta[name="fm-pwa-cover"]')?.content || ''
  });
  async function collect() {
    const response = await fetch(articleURL, { cache:'no-store' });
    if (!response.ok) throw new Error('NetworkError');
    const html = await response.text();
    const parsed = new DOMParser().parseFromString(html, 'text/html');
    const resources = new Set();
    const add = value => {
      if (!value || /^(data:|blob:|#)/i.test(value)) return;
      const u = new URL(value, articleURL);
      if (/^https?:$/.test(u.protocol)) { u.hash = ''; resources.add(u.href); }
    };
    parsed.querySelectorAll('script[src],link[rel~="stylesheet"][href],link[rel~="preload"][as="font"][href]').forEach(n => {
      const value = n.getAttribute('src') || n.getAttribute('href');
      // Existing UI libraries are required offline. Analytics and comments stay online.
      const host = new URL(value,articleURL).hostname;
      if (!/(^|\.)(googletagmanager\.com|google-analytics\.com|giscus\.app)$/.test(host)) add(value);
    });
    parsed.querySelectorAll('img').forEach(n => {
      add(n.getAttribute('src')); add(n.getAttribute('data-src')); add(n.getAttribute('data-lazy-src'));
    });
    parsed.querySelectorAll('a.glightbox[href],a[data-gallery][href]').forEach(n => {
      const value = n.getAttribute('href');
      if (/\.(png|jpe?g|webp|gif|svg|avif)(?:\?|$)/i.test(value)) add(value);
    });
    parsed.querySelectorAll('img[srcset],img[data-srcset],picture source[srcset],picture source[data-srcset]').forEach(n => {
      for (const attr of ['srcset','data-srcset']) (n.getAttribute(attr) || '').split(',').forEach(part => add(part.trim().split(/\s+/)[0]));
    });
    for (const n of parsed.querySelectorAll('[style],style')) {
      const css = n.tagName === 'STYLE' ? n.textContent : n.getAttribute('style');
      for (const match of css.matchAll(/url\(\s*['"]?([^'"\)\s]+)['"]?\s*\)/g)) add(match[1]);
    }
    add(meta().cover);
    return { html, resources:[...resources], meta:{
      title:parsed.querySelector('meta[name="fm-pwa-title"]')?.content || parsed.title,
      lang:parsed.documentElement.lang.startsWith('en') ? 'en' : 'ru',
      cover:parsed.querySelector('meta[name="fm-pwa-cover"]')?.content || ''
    } };
  }
  let bar, status, saveButton, removeButton, bookmarkButton, busy = false, current;
  async function reconcile(record) {
    if (!record?.saved) return record;
    const names = await caches.keys();
    let intact = names.includes(record.cacheName);
    if (intact) {
      const cache = await caches.open(record.cacheName);
      for (const resource of record.resources || [record.url]) if (!await cache.match(resource)) { intact = false; break; }
    }
    if (intact) return record;
    const cacheName = record.cacheName;
    const result = await FMPWAStore.patch(record.url,{saved:false,cacheName:null,bytes:0,resources:[]});
    if (cacheName) await caches.delete(cacheName);
    return result;
  }
  async function refresh() {
    if (!articleURL) return;
    current = await FMPWAStore.get(articleURL) || {};
    if (current.saved) {
      current = await reconcile(current);
      if (!current.saved) status.textContent = t.missing;
    }
    saveButton.textContent = current.saved ? t.update : t.save;
    removeButton.hidden = !current.saved;
    bookmarkButton.textContent = current.bookmark ? t.unbookmark : t.bookmark;
    bookmarkButton.setAttribute('aria-pressed', String(!!current.bookmark));
    if (!status.textContent || [t.online,t.saved,t.busy].includes(status.textContent)) status.textContent = current.saved ? t.saved : t.online;
  }
  async function save(automatic = false) {
    if (busy) return;
    busy = true; saveButton.disabled = removeButton.disabled = true;
    status.textContent = automatic ? t.refreshing : t.busy;
    try {
      const payload = await collect();
      await message({ type:'SAVE', url:articleURL, meta:meta(), ...payload }, n => { status.textContent = `${t.saving} ${n}`; });
      status.textContent = t.saved;
      // Persistence is best-effort and does not change the local-only storage guarantee.
      if (!automatic) navigator.storage?.persist?.().catch(() => {});
    } catch (error) { status.textContent = automatic ? t.refreshFailed : errorText(error); }
    finally { busy = false; saveButton.disabled = removeButton.disabled = false; await refresh().catch(() => {}); }
  }
  async function openLibrary() {
    let panel = document.querySelector('#fm-pwa-library');
    if (panel) { panel.showModal(); return; }
    panel = element('dialog', '', 'fm-pwa-panel'); panel.id = 'fm-pwa-library'; panel.setAttribute('aria-label', t.library);
    const header = element('header'); header.append(element('h2', t.library), button(t.close, () => panel.close()));
    const tabs = element('nav'); tabs.setAttribute('aria-label', t.library);
    const list = element('ul', '', 'fm-pwa-list');
    const note = element('p', t.note, 'fm-pwa-note');
    const feedback = element('p', '', 'fm-pwa-status'); feedback.setAttribute('role','status');
    const tabButtons = {};
    async function render(category) {
      try {
        for (const [key, b] of Object.entries(tabButtons)) b.setAttribute('aria-pressed', String(key === category));
        const records = (await Promise.all((await FMPWAStore.all()).map(reconcile))).filter(a => category === 'saved' ? a.saved : category === 'bookmark' ? a.bookmark : a.visited)
          .sort((a,b) => (b.visited || b.savedAt || 0) - (a.visited || a.savedAt || 0));
        list.replaceChildren();
        if (!records.length) list.append(element('li',t.empty));
        for (const row of records) {
          const item = element('li');
          if (row.cover) { const image = element('img'); image.src = row.cover; image.alt = ''; image.loading = 'lazy'; item.append(image); }
          const link = element('a', row.title || new URL(row.url).pathname); link.href = row.url;
          item.append(link, element('small', `${(row.lang || '').toUpperCase()} · ${row.saved ? t.saved : t.online} · ${Math.round((row.progress || 0) * 100)}%`));
          item.append(button(t.delete, async () => {
            try {
              if (category === 'saved') await message({type:'REMOVE', url:row.url});
              else await FMPWAStore.patch(row.url, category === 'bookmark' ? {bookmark:false} : {visited:0,progress:0});
              await render(category); if (articleURL) await refresh();
            } catch { feedback.textContent = t.storage; }
          }));
          list.append(item);
        }
      } catch { feedback.textContent = t.storage; }
    }
    for (const [key,label] of [['saved',t.savedTab],['bookmark',t.bookmarks],['history',t.history]]) {
      tabButtons[key] = button(label, () => render(key)); tabs.append(tabButtons[key]);
    }
    panel.append(header,tabs,note,feedback,list); document.body.append(panel);
    panel.addEventListener('close', () => panel.remove());
    panel.showModal(); await render('saved');
  }
  function networkNotice() {
    document.querySelectorAll('.fm-pwa-network-note').forEach(n => n.remove());
    if (navigator.onLine) return;
    const nodes = document.querySelectorAll('video,iframe,[id*="openseadragon"],.openseadragon-container,a[href$=".apk"],a[href$=".pdf"],a[href$=".pptx"],a[href*="/presentations/"]');
    nodes.forEach(n => { n.insertAdjacentElement('beforebegin', element('p',t.network,'fm-pwa-network-note')); });
  }
  let started = false;
  async function startApp() {
    if (started || !standalone()) return;
    started = true;
    document.querySelector('.fm-pwa-install')?.remove();
    putLocal('fm-pwa-language',lang);
    const launcher = element('div','','fm-pwa-bar fm-pwa-launcher');
    launcher.append(button(t.library,openLibrary)); document.body.append(launcher);
    networkNotice(); window.addEventListener('online',networkNotice); window.addEventListener('offline',networkNotice);
    if (!articleURL) return;
    bar = element('div','','fm-pwa-bar'); bar.setAttribute('aria-label',t.library);
    status = element('span',t.busy,'fm-pwa-status'); status.setAttribute('role','status'); status.setAttribute('aria-live','polite');
    saveButton = button(t.save, () => save());
    removeButton = button(t.remove, async () => {
      if (busy) return;
      try { await message({type:'REMOVE', url:articleURL}); status.textContent=t.online; await refresh(); }
      catch { status.textContent=t.storage; }
    }); removeButton.hidden=true;
    bookmarkButton = button(t.bookmark, async () => {
      try { await FMPWAStore.patch(articleURL,{...meta(),bookmark:!current?.bookmark}); await refresh(); }
      catch { status.textContent=t.storage; }
    });
    bar.append(saveButton,bookmarkButton,removeButton,status);
    const heading = document.querySelector('main h1');
    if (heading) heading.after(bar); else document.querySelector('main')?.prepend(bar);
    try {
      const previous = await FMPWAStore.get(articleURL);
      if (previous?.progress > .01 && previous.progress < .98 && !location.hash) {
        const resume = button(`${t.resume} (${Math.round(previous.progress*100)}%)`, () => {
          window.scrollTo({top: previous.progress * Math.max(0,document.documentElement.scrollHeight-innerHeight),behavior:'smooth'}); resume.remove();
        }); bar.insertBefore(resume,status);
      }
      await FMPWAStore.patch(articleURL,{...meta(),visited:Date.now()});
      await FMPWAStore.prune(); await refresh();
      let timer;
      const remember = () => FMPWAStore.patch(articleURL,{ progress:Math.max(0,Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight))) }).catch(() => {});
      addEventListener('scroll', () => { clearTimeout(timer); timer=setTimeout(remember,500); }, {passive:true});
      document.addEventListener('visibilitychange', () => { if (document.visibilityState==='hidden') remember(); });
      if (current.saved && navigator.onLine) save(true);
    } catch { status.textContent=t.storage; }
  }
  function iosHint() {
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    if (!ios || standalone() || getLocal('fm-pwa-install-dismissed') || !registration) return;
    const banner = document.querySelector('#cookie-banner');
    if (banner && getComputedStyle(banner).display !== 'none') return;
    if (document.querySelector('.fm-pwa-install')) return;
    const hint = element('aside','','fm-pwa-install'); hint.setAttribute('aria-label',t.install);
    const header = element('header'); const icon = element('img'); icon.src='https://fossamethod.ru/apple-touch-icon.png'; icon.alt='';
    header.append(icon,element('strong',t.install),button('×', () => { putLocal('fm-pwa-install-dismissed','1'); hint.remove(); }));
    header.lastChild.setAttribute('aria-label',t.close);
    const steps = element('ol'); t.steps.forEach(text => steps.append(element('li',text)));
    hint.append(header,element('p',t.pitch),steps); document.body.append(hint);
  }
  startApp();
  standaloneQuery.addEventListener?.('change', () => { if (standalone()) startApp(); else location.reload(); });
  // Wait until the existing cookie banner has made its visibility decision.
  setTimeout(iosHint,1500);
  document.querySelector('#cookie-accept')?.addEventListener('click', () => setTimeout(iosHint,300));
  if (document.body.dataset.pwaFallback) {
    if (standalone()) openLibrary().catch(() => {});
    const preferred = getLocal('fm-pwa-language') || new URLSearchParams(location.search).get('lang') || 'ru';
    if (document.body.dataset.pwaFallback === 'start' && navigator.onLine) {
      const destination = preferred === 'en' ? '/en/' : '/ru/';
      fetch(destination,{cache:'no-store'}).then(response => { if(response.ok) location.replace(destination); }).catch(() => {});
    }
  }
})();
