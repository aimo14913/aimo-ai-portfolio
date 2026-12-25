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
const music=document.querySelector('#music');
const soundtrack=document.querySelector('#soundtrack');
if(music && soundtrack){
 let enabled=true, waiting=false;
 soundtrack.autoplay=false;
 const label=music.lastElementChild;
 const entry=document.querySelector('#go');
 const prompt=document.createElement('span');
 prompt.textContent='♫ 播放音樂並看作品';
 function showEntry(show){
  music.hidden=show;
  entry.classList.toggle('music-entry',show);
  entry.setAttribute('aria-label',show?'播放音樂並看作品':'觀看精選影片');
  if(show)entry.prepend(prompt);
  else prompt.remove();
 }
 soundtrack.addEventListener('playing',()=>showEntry(false));
 function syncMusic(){
  label.textContent=enabled&&!waiting?'關閉音樂':'開啟音樂';
  if(!enabled || dialog.open || document.hidden){
   soundtrack.pause();
   return;
  }
  waiting=false;
  label.textContent='關閉音樂';
  soundtrack.play().catch(error=>{
   if(error.name==='NotAllowedError' && enabled){
    waiting=true;
    showEntry(true);
    label.textContent='開啟音樂';
    return;
   }
   if(error.name==='AbortError')return;
   enabled=false;
   showEntry(false);
   label.textContent='重試音樂';
  });
 }
 music.hidden=false;
 music.onclick=()=>{enabled=waiting||!enabled;syncMusic()};
 function startOnInteraction(event){
  if(!waiting || !enabled || !event.isTrusted || dialog.open)return;
  if(event.type==='pointerdown' && (event.pointerType!=='mouse' || event.button!==0))return;
  if(event.type==='pointerup' && event.pointerType==='mouse')return;
  if(event.target.closest('#music,[data-play],[data-photo]'))return;
  if(event.type!=='click' && event.target.closest('#go'))return;
  if(event.type==='keydown' && (event.repeat || event.ctrlKey || event.metaKey || event.altKey))return;
  syncMusic();
 }
 document.addEventListener('pointerdown',startOnInteraction,true);
 document.addEventListener('pointerup',startOnInteraction,true);
 document.addEventListener('click',startOnInteraction);
 document.addEventListener('keydown',startOnInteraction);
 syncMusic();
 document.addEventListener('visibilitychange',syncMusic);
 new MutationObserver(syncMusic).observe(dialog,{attributes:true,attributeFilter:['open']});
}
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
document.addEventListener('play',e=>{
 if(e.target instanceof HTMLVideoElement)document.querySelectorAll('video').forEach(v=>{if(v!==e.target)v.pause()});
},true);
if(location.protocol==='file:')for(const a of document.querySelectorAll('a[href^="/manage"]'))a.href='http://127.0.0.1:4173'+a.getAttribute('href');
function fitVideo(video){
 video.classList.toggle('portrait-video',video.videoHeight>video.videoWidth);
}
document.addEventListener('loadedmetadata',e=>{if(e.target instanceof HTMLVideoElement)fitVideo(e.target)},true);
document.querySelectorAll('video').forEach(fitVideo);

// Locally drawn wisteria clusters. Each sprite is painted once, then moved as a layer.
function garden(canvas){
 const go=document.querySelector('#go'),control=document.querySelector('#motion');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const {sin,cos,PI}=Math,turn=2*PI;
 let seed=71243;
 const rand=()=>((seed=1664525*seed+1013904223>>>0)/4294967296);
 const pick=a=>a[Math.floor(rand()*a.length)];
 const palette=[
  ['#341863','#7244bc','#b992fa','#f2deff'],
  ['#391c71','#5631aa','#9271ef','#ceb5ff'],
  ['#642043','#b6366a','#ff7fb0','#ffdae8'],
  ['#4b1739','#a54c51','#f19e68','#ffe4c2'],
  ['#1d102f','#43204b','#804569','#bf7b85']
 ];
 function sprite(w,h,paint){
  const el=document.createElement('canvas');el.width=w;el.height=h;
  paint(el.getContext('2d'));return el;
 }
 function glow(color){
  return sprite(96,96,c=>{
   const g=c.createRadialGradient(48,48,0,48,48,48);
   for(const [t,alpha] of [[0,'ff'],[.08,'e8'],[.22,'65'],[.55,'1c'],[1,'00']])g.addColorStop(t,color+alpha);
   c.fillStyle=g;c.fillRect(0,0,96,96);
  });
 }
 const lights=['#ffcd94','#f99ae2','#b599ff'].map(glow);
 function petal(c,x,y,r,angle,k,light){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r);
  const g=c.createLinearGradient(0,0,.35,1);
  g.addColorStop(0,k[0]);g.addColorStop(.5,k[light?2:1]);g.addColorStop(1,k[light?3:2]);
  c.fillStyle=g;c.beginPath();c.moveTo(0,0);
  c.bezierCurveTo(-.47,.22,-.7,1.08,-.04,.94);
  c.bezierCurveTo(.57,1.17,.69,.22,0,0);c.fill();
  c.restore();
 }
 function cluster(type){
  const k=palette[type];
  return sprite(180,450,c=>{
   const bend=rand()*38-19;
   const stem=t=>90+bend*sin(t*3.6);
   c.strokeStyle=k[1];c.lineWidth=2;c.beginPath();
   for(let j=0;j<=80;j++)c.lineTo(stem(j/80),j*5.2);
   c.stroke();
   for(let j=0;j<110;j++){
    const t=1-j/110, angle=j*2.4, r=(1-.85*t)*42;
    const x=stem(t)+r*sin(angle)*(.45+rand()*.65),y=32+t*385;
    const size=(.42+rand()*.62)*(1.2-t*.7)*29;
    const lit=rand()>.65||cos(angle)>.82;
    c.globalAlpha=.7+.3*rand();
    if(type===4){
     petal(c,x,y,size*1.65,Math.sign(x-90)*(-1.3+rand()*.9),k,lit);
    }else if(type===3){
     if(j%2===0)continue;
     const b=size*.6;
     const g=c.createRadialGradient(x-b*.4,y-b*.48,0,x,y,b);
     g.addColorStop(0,k[3]);g.addColorStop(.35,k[2]);g.addColorStop(1,k[0]);
     c.fillStyle=g;c.beginPath();c.arc(x,y,b,0,turn);c.fill();
    }else if(type===2){
     const phase=rand()*turn;
     for(let i=0;i<5;i++)petal(c,x,y,size*.62,phase+i*turn/5,k,lit);
     c.fillStyle='#ffe5ba';c.beginPath();c.arc(x,y,1.9,0,turn);c.fill();
    }else{
     const a=rand()-.5;
     petal(c,x,y,size,a+.74,k,lit);
     petal(c,x,y,size*.95,a-.78,k,lit);
     petal(c,x,y,size*.76,a,k,rand()>.45);
    }
   }
  });
 }
 const sprays=palette.map((_,type)=>Array.from({length:4},()=>cluster(type)));
 const petals=palette.slice(0,4).map(k=>sprite(48,48,c=>petal(c,24,5,36,0,k,true)));

 // Share the painted sprites and the motion preference, not the animation frames.
 let paused=reduce.matches;
 const scenes=[];
 function scene(canvas,side){
 const ctx=canvas.getContext('2d');
 if(!ctx)return;
 const surface=canvas.parentElement;
 let w,h,ratio,plants,dust,fall,frame,visible=false;
 let pulse=null,flashes=[];
 function bloom(event){
  const rect=canvas.getBoundingClientRect();
  const x=event.detail?event.clientX-rect.left:w/2;
  const y=event.detail?event.clientY-rect.top:h/2;
  if(paused){
   for(const a of plants){a.angle=(rand()-.5)*.26;a.phase=rand()*turn}
   draw();return;
  }
  pulse={x,y,age:0};
  const speed=Math.min(165,h*.45);
  flashes=Array.from({length:54},(_,i)=>{
   const angle=turn*rand(),v=speed*(.35+rand());
   return {vx:cos(angle)*v,vy:sin(angle)*v-speed*.42,size:6+rand()*Math.min(18,h*.045),
    phase:turn*rand(),img:i%3?pick(petals):pick(lights),spin:rand()*6-3};
  });
 }
 function drawBloom(){
  if(!pulse)return;
  const {x,y,age:t}=pulse;
  const k=Math.min(1,t/1.85);
  const radius=Math.min(h,w)*(.32+k*.7);
  ctx.globalAlpha=(1-k)**3*.85;
  ctx.drawImage(lights[1],x-radius,y-radius,radius*2,radius*2);
  for(const a of flashes){
   const r=Math.min(w,h)/360;
   const dist=1.25*(1-Math.exp(-1.6*t));
   ctx.save();
   ctx.translate(x+a.vx*dist+14*r*t*sin(a.phase+4*t),y+a.vy*dist+62*r*t*t);
   ctx.rotate(a.phase+a.spin*t);
   ctx.globalAlpha=1-k*k;
   const size=a.size*(.65+.35*Math.abs(cos(4*t+a.phase)));
   ctx.drawImage(a.img,-size,-size,size*2,size*2);
   ctx.restore();
  }
 }

 let time=0,last=0,burst=0,hover=false,travel=0;
 const mouse={x:-900,y:-900},aim={x:-900,y:-900};
 function layout(){
  seed=side?5219:9017;
  w=canvas.clientWidth;h=canvas.clientHeight;ratio=Math.min(devicePixelRatio||1,2);
  canvas.width=w*ratio;canvas.height=h*ratio;
  ctx.setTransform(ratio,0,0,ratio,0,0);
  const compact=w<=820;
  plants=[];
  for(let layer=0;layer<4;layer++){
   const n=Math.round(w/(compact?11:16))+18;
   for(let j=0;j<n;j++){
    const x=(j+rand())/n,edge=Math.abs(x*2-1);
    const arch=Math.pow(edge,compact?4.5:2.7);
    const reach=side?h*(.38+.44*edge*edge+.10*sin(14*x-.9)+.06*cos(36*x)):h*(.105+.72*arch+.058*sin(16*x+1.3)+.054*cos(41*x));
    const size=(side?h*.39:compact?85:132)*(.65+rand()*.72)*(1+.17*layer);
    const type=layer===0||rand()<.29?4:pick([0,0,0,0,1,1,2,2,3]);
    const length=type>=2?size*.64:size;
    const bottom=side?reach*(.43+rand()*.7):Math.min(reach*(.44+rand()*.81)+rand()*18,h*(.235+arch));
    const y=bottom-length;
    plants.push({x:x*w,y,length,type,img:pick(sprays[type]),z:.18+layer*.22,
     opacity:(.28+.2*layer)*(.64+.36*rand()),angle:(rand()-.5)*(type===4?1.65:.25),
     phase:rand()*turn,dx:rand()*w,dy:rand()*h,light:lights[type===3?0:type===2?1:2]});
   }
  }
  dust=Array.from({length:compact?70:180},()=>({x:rand()*w,y:rand()*h,s:rand()**3*19+3,p:rand()*turn}));
  fall=Array.from({length:compact?20:44},()=>({x:rand()*w,y:rand()*(h+60),z:rand(),p:rand()*turn,img:pick(petals)}));
  draw();
 }
 function draw(){
  ctx.clearRect(0,0,w,h);
  const zoom=1+travel*.21+.016*sin(time*.56)*(1-burst);
  const f=burst*burst*(3-2*burst);
  for(const a of plants){
   const scale=1+(zoom-1)*a.z;
   const len=a.length*scale;
   let x=w*.5+(a.x-w*.5)*scale;
   let y=h*.4+(a.y-h*.4)*scale;
   const dx=x-mouse.x,dy=y+len*.72-mouse.y;
   const wave=pulse?Math.exp(-Math.pow((Math.hypot(x-pulse.x,y+len*.7-pulse.y)/h-pulse.age*.86)/.23,2))*(1-pulse.age/1.85):0;
   const force=Math.exp(-(dx*dx+dy*dy)/(side?Math.min(8200,h*h*.065):8200));
   if(pulse)x+=wave*(x-pulse.x)*.15;
   y-=wave*h*.065;
   x+=dx*force*.68;y+=dy*force*.35;
   const phase=a.phase+time*.76;
   const rot=a.angle+sin(phase)*.043+force*dx*.005;
   const cx=x-sin(rot)*len*.52,cy=y+len*.52;
   x+=(a.dx-cx)*f;y+=(a.dy-cy)*f;
   if(f<.99){
    ctx.save();ctx.translate(x,y);ctx.rotate(rot);ctx.globalAlpha=a.opacity*(1-f);
    ctx.drawImage(a.img,-len*.21,0,len*.42,len);
    if(force+wave>.08){
     ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.min(1,force*.5+wave*.27)*(1-f);
     ctx.drawImage(a.img,-len*.21,0,len*.42,len);
    }
    ctx.restore();
   }
   if(a.type!==4){
    const radius=10+(.5+.5*cos(a.phase))*34;
    ctx.globalAlpha=f*.92+(1-f)*.08;
    ctx.drawImage(a.light,cx+(a.dx-cx)*f-radius,cy+(a.dy-cy)*f-radius,radius*2,radius*2);
   }
  }
  for(const a of dust){
   ctx.globalAlpha=.34+.29*sin(a.p+time*1.2);
   ctx.drawImage(lights[0],a.x+sin(a.p+time*.44)*9,a.y+cos(a.p+time*.5)*8,a.s,a.s);
  }
  for(const a of fall){
   const s=6+17*a.z*a.z;
   const x=a.x+sin(time*.76+a.p)*27+f*(a.x-w/2)*.48;
   const y=(a.y+time*(13+23*a.z))%(h+60)-30+f*42;
   const dx=x-mouse.x,dy=y-mouse.y,repel=Math.exp(-(dx*dx+dy*dy)/5600);
   ctx.save();ctx.globalAlpha=(.34+.48*a.z)*(.36+.64*Math.min(1,Math.abs(x/w-.5)*4));
   ctx.translate(x+dx*repel,y+dy*repel);ctx.rotate(time*.57+a.p);
   ctx.scale(.24+.76*Math.abs(cos(a.p+time*1.48)),1);
   ctx.drawImage(a.img,-s/2,-s/2,s,s);ctx.restore();
  }
  drawBloom();
  ctx.globalAlpha=1;
 }
 function tick(now){
  frame=requestAnimationFrame(tick);
  if(now-last<32)return;
  const dt=Math.min(.065,(now-last)/1000);last=now;
  if(pulse&&(pulse.age+=dt)>1.85)pulse=null;
  time+=dt*(1-.85*burst);
  burst+=((hover?1:0)-burst)*dt*4;
  travel+=(Math.min(1,Math.max(0,-canvas.getBoundingClientRect().top/h))-travel)*dt*4;
  for(const axis of ['x','y'])mouse[axis]+=(aim[axis]-mouse[axis])*Math.min(1,dt*15);
  draw();
 }
 function update(){
  cancelAnimationFrame(frame);
  if(visible&&!paused&&!document.hidden&&!dialog.open)frame=requestAnimationFrame(tick);
  control.textContent=paused?'▶':'Ⅱ';
  control.setAttribute('aria-label',paused?'播放花瓣動畫':'暫停花瓣動畫');
 }
 canvas.parentElement.addEventListener('pointermove',e=>{
  const rect=canvas.getBoundingClientRect();
  aim.x=e.clientX-rect.left;aim.y=e.clientY-rect.top;
  if(mouse.x<0)Object.assign(mouse,aim);
 },{passive:true});
 canvas.parentElement.addEventListener('pointerleave',()=>{aim.x=mouse.x=-900});
 if(side)surface.addEventListener('click',bloom);
 else {
 go.onpointerenter=()=>hover=true;
 go.onpointerleave=go.onclick=()=>{hover=false};
 }
 scenes.push(update);
 new ResizeObserver(layout).observe(canvas);
 new IntersectionObserver(([item])=>{visible=item.isIntersecting;update()}).observe(canvas);
 new MutationObserver(update).observe(dialog,{attributes:true,attributeFilter:['open']});
 document.addEventListener('visibilitychange',update);
 layout();update();
 }
 scene(canvas,false);
 // Fill only a lone last card's empty columns. Never move an article or a group.
 const grid=document.querySelector('#films .gallery');
 let tail=0;
 const lastCard=grid.querySelector(':scope > article:last-of-type');
 for(let card=lastCard;card?.matches('article');card=card.previousElementSibling)tail++;
 if(tail%3){
  const button=document.createElement('button');
  button.type='button';button.className='wisteria';
  button.style.gridColumn=(tail%3+1)+' / -1';
  button.setAttribute('aria-label','點擊讓紫藤花瓣飛舞');
  const flowers=document.createElement('canvas');
  flowers.setAttribute('aria-hidden','true');
  button.append(flowers);lastCard.after(button);
  scene(flowers,true);
 }
 // Two narrow, fixed canvases stay entirely outside the portfolio grid.
 function flowerSnow(){
  const sides=['left','right'].map(edge=>{
   const el=document.createElement('canvas');
   el.className='flower-snow '+edge;
   el.setAttribute('aria-hidden','true');
   document.body.append(el);
   return {el,c:el.getContext('2d'),flakes:[],branches:[]};
  });
  const snowPetals=[
   ['#aa94d4','#c6b0ed','#dfceff','#fffaff'],
   ['#c997af','#e7bace','#ffdae8','#fff8fc']
  ].map(colors=>sprite(64,64,c=>petal(c,32,4,56,0,colors,true)));
  let w,h,frame,last=0,t=0;
  const intro=canvas.parentElement;
  function fade(){
   const rect=intro.getBoundingClientRect();
   const opacity=Math.min(1,Math.max(0,(innerHeight-rect.bottom)/innerHeight*1.45));
   for(const {el} of sides)el.style.opacity=opacity;
  }
  function layout(){
   w=sides[0].el.clientWidth;h=sides[0].el.clientHeight;
   const ratio=Math.min(devicePixelRatio||1,1.5);
   seed=31824;
   for(const {el,c,flakes,branches} of sides){
    el.width=w*ratio;el.height=h*ratio;c.setTransform(ratio,0,0,ratio,0,0);
    flakes.length=branches.length=0;
    if(!w)continue;
    const length=Math.min(w*.85,h*.16,155);
    const count=Math.ceil(w/38)+1;
    for(let i=0;i<count;i++){
     const u=(i+rand()*.65)/count;
     const span=length*(i%3===0 ? .8+.2*rand() : .24+.4*rand())*(1-.45*u);
     branches.push({x:u*w,y:-span*.08,span,phase:rand()*turn,
      img:pick(sprays[pick([0,1,2])]),alpha:.14+.17*rand()});
    }
    const baseCount=Math.round(1.44*Math.min(45,Math.ceil(w*h/15300)));
    const total=Math.round(baseCount*1.95);
    for(let i=0;i<total;i++){
     const depth=rand(),size=1.3*(i%2===0 ? 3+depth*4 : 7+depth*6);
     const accent=i%3!==1;
     flakes.push({x:rand()*w,y:(i+rand())*(h+80)/total,depth,phase:rand()*turn,
      size:size*(accent ? 1.3 : 1),alpha:(.15+.35*depth)*(accent ? 1.5 : 1),
      speed:1.56*(2+depth*3.5+rand()),spin:(rand()-.5)*.36,img:pick(snowPetals)});
    }
   }
   fade();draw();update();
  }
  function draw(){
   for(const {c,branches,flakes} of sides){
    c.clearRect(0,0,w,h);
    for(const a of branches){
     c.save();c.translate(a.x,a.y);c.rotate(.058*sin(t*.62+a.phase));
     c.globalAlpha=a.alpha;c.drawImage(a.img,-a.span*.21,0,a.span*.42,a.span);c.restore();
    }
    for(const a of flakes){
     const y=(a.y+t*a.speed)%(h+80)-40;
     const wind=sin(t*.16+y*.005)*.55+cos(t*.24+a.phase);
     const x=a.x+wind*Math.min(w*.1,15)*(a.depth+.4);
     const size=a.size,flip=.56+.44*Math.abs(cos(a.phase+t*(.28+.21*a.depth)));
     c.save();c.translate(x,y);c.rotate(a.phase+t*a.spin);
     c.globalAlpha=a.alpha;
     c.scale(flip,1);
     c.drawImage(a.img,-size/2,-size/2,size,size);
     c.restore();
    }
   }
  }
  function tick(now){
   frame=requestAnimationFrame(tick);
   if(now-last<32)return;
   t+=Math.min(.075,(now-last)/1000);last=now;draw();
  }
  function update(){
   cancelAnimationFrame(frame);
   if(w&&h&&!paused&&!document.hidden&&!dialog.open)frame=requestAnimationFrame(tick);
  }
  scenes.push(update);
  new ResizeObserver(layout).observe(sides[0].el);
  new MutationObserver(update).observe(dialog,{attributes:true,attributeFilter:['open']});
  document.addEventListener('visibilitychange',update);
  window.addEventListener('scroll',fade,{passive:true});
  layout();
 }
 flowerSnow();
 control.hidden=false;
 control.onclick=()=>{paused=!paused;scenes.forEach(update)};
 reduce.addEventListener('change',()=>{paused=reduce.matches;scenes.forEach(update)});
}
const canopy=document.getElementById('canopy');
if(canopy)garden(canopy);
