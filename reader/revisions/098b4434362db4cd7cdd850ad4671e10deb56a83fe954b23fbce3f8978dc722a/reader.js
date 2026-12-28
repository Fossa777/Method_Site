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
  const dialog=document.createElement('dialog');dialog.className='image-viewer';const close=document.createElement('button');close.textContent=text('Закрыть','Close');close.onclick=()=>dialog.close();dialog.append(close);document.body.append(dialog);
  for(const image of document.querySelectorAll('article img'))image.addEventListener('click',e=>{
    if(!image.complete||!image.naturalWidth)return;e.preventDefault();e.stopPropagation();dialog.querySelector('img')?.remove();const copy=image.cloneNode();copy.className='';for(const attribute of ['style','width','height','srcset','sizes'])copy.removeAttribute(attribute);copy.onclick=()=>copy.classList.toggle('zoomed');dialog.append(copy);dialog.showModal();});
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
