(() => {
  'use strict';
  const en = document.documentElement.lang === 'en';
  const text = (ru,eng) => en ? eng : ru;
  // The original site toggle expects two header logo nodes, which are absent
  // in the reader. Preserve the editorial DOM and use a null-safe adapter.
  window.toggleBlock = id => {
    const block=document.getElementById(id); if(!block)return;
    const first=block.querySelector('.toggle-content.first'),second=block.querySelector('.toggle-content.second');
    if(!first||!second)return;
    const showSecond=first.style.display!=='none';
    first.style.display=showSecond?'none':'';second.style.display=showSecond?'':'none';
    first.hidden=showSecond;second.hidden=!showSecond;
    block.querySelector('button')?.setAttribute('aria-pressed',String(showSecond));
  };
  window.readerApply = (theme,size,leading,pad,width) => {
    document.documentElement.dataset.theme=theme;
    document.body.classList.toggle('dark',theme==='dark');
    const s=document.documentElement.style;s.setProperty('--font',size+'px');s.setProperty('--leading',leading);s.setProperty('--pad',pad+'px');s.setProperty('--width',width+'px');
  };
  window.readerProgress = () => ({ratio:window.scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight),
    blocks:Array.from(document.querySelectorAll('.toggleblock')).map((b,i)=>({i,second:b.querySelector('.toggle-content.first')?.style.display==='none'}))});
  window.readerRestore = value => {
    for(const state of value.blocks||[]){const b=document.querySelectorAll('.toggleblock')[state.i];if(b&&state.second&&b.querySelector('.toggle-content.first')?.style.display!=='none')b.querySelector('button')?.click();}
    let active=true;const restore=()=>{if(active)scrollTo(0,(value.ratio||0)*Math.max(0,document.documentElement.scrollHeight-innerHeight));};
    restore();for(const img of document.images)if(!img.complete)img.addEventListener('load',restore,{once:true});
    for(const name of ['touchstart','wheel','keydown'])addEventListener(name,()=>active=false,{once:true,passive:true});
    setTimeout(()=>active=false,8000);
  };
  // Restore previously selected block before following an anchor inside it.
  const revealAnchor=()=>{if(!location.hash)return;let target;try{target=document.getElementById(decodeURIComponent(location.hash.slice(1)));}catch(_){return;}
    if(!target)return;const pane=target.closest('.toggle-content');if(pane&&(pane.hidden||pane.style.display==='none'))pane.closest('.toggleblock')?.querySelector('button')?.click();target.scrollIntoView();};
  addEventListener('hashchange',revealAnchor);setTimeout(revealAnchor,100);
  for(const node of document.querySelectorAll('article img,article video')){
    const status=document.createElement('span');status.className='media-status';status.hidden=true;node.after(status);
    const fail=()=>{status.hidden=false;status.textContent=text('Медиа не загружено. Подключись к интернету и повтори. ','Media unavailable. Connect to the internet and retry. ');const retry=document.createElement('button');retry.textContent=text('Загрузить','Load');retry.onclick=()=>{
      status.textContent=text('Загрузка…','Loading…');if(node.tagName==='VIDEO'){node.load();node.play().catch(()=>fail());}else{const src=node.src;node.removeAttribute('src');node.src=src;}
    };status.append(retry);};
    node.addEventListener('error',fail);node.querySelectorAll('source').forEach(s=>s.addEventListener('error',fail));
    node.addEventListener(node.tagName==='VIDEO'?'loadeddata':'load',()=>status.hidden=true);
    if(node.tagName==='IMG'&&node.complete&&!node.naturalWidth)fail();
    if(node.tagName==='VIDEO'){status.hidden=false;status.textContent=text('Видео: нажми ▶ для воспроизведения. Незагруженное видео требует интернета.','Video: press ▶ to play. Uncached video requires internet.');}
  }
  document.querySelectorAll('article blockquote > blockquote').forEach(inner=>inner.replaceWith(...inner.childNodes));
})();

(() => {
  if (window.readerImageController) return;
  let tablet = Math.min(screen.width, screen.height) >= 600;
  const states = new WeakMap();
  let style = document.getElementById('reader-image-controls');
  if (!style) {
    style = document.createElement('style'); style.id = 'reader-image-controls';
    style.textContent = '.reader-image-frame{display:block;box-sizing:border-box;width:100%;max-width:100%;overflow:auto;clear:both;touch-action:pan-x pan-y}.reader-image-frame[data-expanded=true]{max-height:80vh}html[data-reader-tablet=true] .reader img{cursor:zoom-in!important}html[data-reader-tablet=true] .reader-image-frame[data-expanded=true] img{cursor:zoom-out!important}html[data-reader-tablet=false] .reader img{cursor:default!important}';
    document.head.append(style);
  }
  function configure(value) {
    tablet = Boolean(value);
    document.documentElement.dataset.readerTablet = String(tablet);
    document.querySelectorAll('dialog.image-viewer').forEach(node => node.remove());
  }
  // Window capture also supersedes legacy click handlers in saved snapshots.
  window.addEventListener('click', event => {
    const image = event.target instanceof Element ? event.target.closest('article img') : null;
    if (!image || image.closest('.myco-test__image,.scope-wrapper,.openseadragon-container,.dzi-viewer')) return;
    event.preventDefault(); event.stopImmediatePropagation();
    if (!tablet || !image.complete || !image.naturalWidth) return;
    let state = states.get(image);
    if (!state) {
      const frame = document.createElement('span'); frame.className = 'reader-image-frame';
      image.before(frame); frame.append(image);
      state = { frame, expanded: false, originalStyle: image.style.cssText };
      states.set(image, state);
    }
    state.expanded = !state.expanded;
    state.frame.dataset.expanded = String(state.expanded);
    if (state.expanded) {
      state.originalStyle = image.style.cssText;
      image.style.setProperty('width', '200%', 'important');
      image.style.setProperty('max-width', 'none', 'important');
      image.style.setProperty('height', 'auto', 'important');
      state.frame.scrollLeft = 0;
    } else {
      image.style.cssText = state.originalStyle;
      state.frame.scrollLeft = 0;
    }
  }, true);
  window.readerImageController = { configure };
  configure(tablet);
})();
