(function(){
  const button=document.getElementById('audioToggle');
  const audio=document.getElementById('missionAudio');
  if(button&&audio){
    let previewComplete=false, pending=false;
    const previewSeconds=8;
    const render=()=>{
      const playing=!audio.paused&&!audio.ended;
      button.textContent=playing?'Pause mission audio':previewComplete?'Play / continue mission audio':audio.currentTime>0?'Resume 8-second preview':'Play 8-second music preview';
      button.setAttribute('aria-pressed',String(playing));
    };
    async function play(){
      if(pending)return;
      pending=true;
      try{await audio.play();}catch{/* Browser policy may require an explicit click. */}
      finally{pending=false;render();}
    }
    audio.addEventListener('timeupdate',()=>{
      if(!previewComplete&&audio.currentTime>=previewSeconds){
        previewComplete=true;
        audio.pause();
        render();
      }
    });
    audio.addEventListener('play',render);
    audio.addEventListener('pause',render);
    audio.addEventListener('ended',()=>{
      previewComplete=true;
      audio.currentTime=0;
      render();
    });
    audio.addEventListener('error',()=>{
      if(audio.paused){button.textContent='Mission audio unavailable — try again';button.setAttribute('aria-pressed','false');}
    });
    button.addEventListener('click',()=>{if(audio.paused||audio.ended)play();else audio.pause();});
    // If the browser allows audible autoplay, stop at eight seconds. If blocked,
    // the exact same preview is available by pressing the displayed play button.
    if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches)play();
    render();
  }
  const dialog=document.getElementById('screenshotViewer');
  if(!dialog||typeof dialog.showModal!=='function')return;
  const img=dialog.querySelector('[data-viewer-image]');
  const caption=dialog.querySelector('[data-viewer-caption]');
  const count=dialog.querySelector('[data-viewer-count]');
  const prev=dialog.querySelector('[data-viewer-prev]');
  const next=dialog.querySelector('[data-viewer-next]');
  const close=dialog.querySelector('[data-viewer-close]');
  let items=[],index=0,trigger=null;
  function show(){
    const link=items[index];
    img.src=link.href;
    img.alt=link.querySelector('img')?.alt||'Vanguard C4 screenshot';
    caption.textContent=link.closest('figure')?.querySelector('figcaption')?.textContent||img.alt;
    count.textContent=`${index+1} / ${items.length}`;
    prev.disabled=next.disabled=items.length<2;
  }
  function step(delta){if(items.length>1){index=(index+delta+items.length)%items.length;show();}}
  document.querySelectorAll('[data-gallery-item]').forEach(link=>{
    link.addEventListener('click',event=>{
      if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      event.preventDefault();
      trigger=link;
      items=[...link.closest('[data-gallery]').querySelectorAll('[data-gallery-item]')];
      index=items.indexOf(link);
      show();
      dialog.showModal();
      close.focus();
    });
  });
  prev.addEventListener('click',()=>step(-1));
  next.addEventListener('click',()=>step(1));
  close.addEventListener('click',()=>dialog.close());
  dialog.addEventListener('keydown',event=>{
    if(event.key==='ArrowLeft'){event.preventDefault();step(-1);}
    else if(event.key==='ArrowRight'){event.preventDefault();step(1);}
  });
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
  dialog.addEventListener('close',()=>{trigger?.focus();img.removeAttribute('src');});
})();
