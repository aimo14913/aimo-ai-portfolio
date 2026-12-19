const dialog=document.querySelector('dialog');
document.addEventListener('click',event=>{
 const button=event.target.closest('[data-photo]');
 if(!button)return;
 const {src,alt}=button.querySelector('img');
 Object.assign(dialog.querySelector('img'),{src,alt});
 dialog.showModal();
});
dialog.querySelector('button').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
const player=dialog.querySelector('video');
document.addEventListener('click',event=>{
 const link=event.target.closest('[data-play]');
 if(!link||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
 event.preventDefault();
 dialog.querySelector('img').hidden=true;
 player.hidden=false;
 player.src=link.href;
 player.poster=link.querySelector('img').src;
 player.setAttribute('aria-label',link.getAttribute('aria-label'));
 dialog.showModal();
 player.play().catch(()=>{});
});
dialog.addEventListener('close',()=>{
 player.pause();
 player.removeAttribute('src');
 player.load();
 player.hidden=true;
 dialog.querySelector('img').hidden=false;
});
document.addEventListener('play',e=>document.querySelectorAll('video').forEach(v=>{if(v!==e.target)v.pause()}),true);
if(location.protocol==='file:')for(const a of document.querySelectorAll('a[href^="/manage"]'))a.href='http://127.0.0.1:4173'+a.getAttribute('href');
function fitVideo(video){
 video.classList.toggle('portrait-video',video.videoHeight>video.videoWidth);
}
document.addEventListener('loadedmetadata',e=>{if(e.target instanceof HTMLVideoElement)fitVideo(e.target)},true);
document.querySelectorAll('video').forEach(fitVideo);
