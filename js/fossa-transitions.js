(() => {
  if (window.fossaTransitionsInstalled) return;
  window.fossaTransitionsInstalled = true;
  const active = new WeakMap();
  const originalRestore = window.readerRestore;
  if (originalRestore) window.readerRestore = value => {
    window.readerRestoring = true;
    try { return originalRestore(value); } finally { window.readerRestoring = false; }
  };
  const visible = pane => !pane.hidden && getComputedStyle(pane).display !== 'none';
  const edge = y => 'polygon(0% 0%,100% 0%,' + [0,2,4,3,0,-3,-4,-2,1,3,0].map((v,i)=>(100-i*10)+'% '+(y+v)+'%').join(',') + ')';
  window.addEventListener('click', event => {
    if (window.readerRestoring || !Element.prototype.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const button = event.target instanceof Element ? event.target.closest('button') : null;
    const block = button?.closest('.toggleblock,.toggle-block');
    if (!block) return;
    const containingPane = button.closest('.toggle-content');
    if (containingPane?.closest('.toggleblock,.toggle-block') === block) return;
    active.get(block)?.();
    const panes = [...block.querySelectorAll(':scope > .toggle-content')];
    const outgoing = panes.find(visible);
    if (panes.length !== 2 || !outgoing) return;
    const oldBox = block.getBoundingClientRect(), oldPane = outgoing.getBoundingClientRect();
    const oldCopy = outgoing.cloneNode(true);
    oldCopy.removeAttribute('id'); oldCopy.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
    oldCopy.setAttribute('aria-hidden','true'); oldCopy.inert = true;
    requestAnimationFrame(() => {
      const incoming = panes.find(visible);
      if (!block.isConnected || incoming === outgoing || !incoming) return;
      const newBox = block.getBoundingClientRect(), saved = block.style.cssText;
      block.style.boxSizing = 'border-box'; block.style.height = oldBox.height+'px'; block.style.overflow = 'hidden';
      if (getComputedStyle(block).position === 'static') block.style.position = 'relative';
      oldCopy.dataset.readerTransitionOld = 'true';
      Object.assign(oldCopy.style,{position:'absolute',top:(oldPane.top-oldBox.top-block.clientTop)+'px',left:(oldPane.left-oldBox.left-block.clientLeft)+'px',width:oldPane.width+'px',maxHeight:Math.min(oldPane.height,innerHeight*1.5)+'px',overflow:'hidden',pointerEvents:'none',margin:'0'});
      block.append(oldCopy); block.dataset.readerTransitioning = 'true';
      const timing = {duration:420,easing:'cubic-bezier(.22,.7,.25,1)',fill:'both'};
      const fade = oldCopy.animate([{opacity:1},{opacity:0}],{...timing,duration:280});
      const reveal = incoming.animate([{opacity:.15,clipPath:edge(-6)},{opacity:1,clipPath:edge(106)}],timing);
      const resize = block.animate([{height:oldBox.height+'px'},{height:newBox.height+'px'}],timing);
      let done = false;
      const finish = () => {
        if (done) return; done = true;
        oldCopy.remove(); block.style.cssText = saved; delete block.dataset.readerTransitioning;
        for (const animation of [fade,reveal,resize]) animation.cancel();
        if (active.get(block) === finish) active.delete(block);
      };
      active.set(block,finish);
      Promise.all([reveal.finished,resize.finished]).then(finish,finish);
    });
  },true);
})();
