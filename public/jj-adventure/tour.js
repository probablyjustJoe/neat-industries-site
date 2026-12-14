'use strict';
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
if (location.hash==='#v1') $('#v1').open=true;
function fit(){ $('h1').style.setProperty('--s',Math.min(1.07,$('.pitch').clientWidth*.985/$('.name').offsetWidth)) }
fit();document.fonts.ready.then(fit);window.addEventListener('resize',fit);

let ctx;
function tune(tones){
 try{
  ctx??=new (window.AudioContext||window.webkitAudioContext)();
  if(ctx.state==='suspended')ctx.resume();
  tones.forEach((f,i)=>{
   const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+i*.105;
   o.type='square';o.frequency.value=f;g.gain.setValueAtTime(.0001,t);
   g.gain.linearRampToValueAtTime(.031,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+.14);
   o.connect(g);g.connect(ctx.destination);o.start(t);o.stop(t+.16)
  })
 }catch{}
}
const abc='ABCDEFGHIJKLMNOPQRSTUVWXYZ',words=['Amanda','Bunky','Cats','Daddy','Earth','Fries','Game','Hoops','Ice','JJ','Kite','Love','Mommy','Night','Orange','Pizza','Queen','Ride','Sissy','Train','Up!','Vroom!','Whale','X-ray','Yo-yo','Zoom!'];
const src=n=>n.endsWith('.webp')?'assets/'+n:'art/'+n+'.png';
const btn=(word,run)=>{const b=document.createElement('button');b.textContent=word;b.onclick=run;return b};
let number=9;
const keys=Array.from(abc,(c,i)=>{
 const b=btn(c,()=>turn(i));$('.keys').append(b);b.title=c+' is for '+words[i];return b
});
function turn(i){
 number=(i+26)%26;
 const letter=abc[number],im=$('#page'),label=letter+' is for '+words[number];
 im.src=src('book_'+letter.toLowerCase());im.alt=label;
 keys.forEach((b,x)=>b.setAttribute('aria-pressed',number===x));
 $('#folio').textContent=String(number+1).padStart(2,'0')+' / 26';
 $('#folio').setAttribute('aria-label',label.replace(/!$/,'')+', page '+(number+1)+' of 26')
}
turn(9);
$('#prev').onclick=()=>turn(number-1);
$('#turn').onclick=$('#next').onclick=()=>turn(number+1);
$('#book').onkeydown=e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();turn(number+(e.key==='ArrowLeft'?-1:1));
  if(keys.includes(e.target))keys[number].focus({preventScroll:true})
 }
};
const family=[
 ['Daddy','album_2'],['Mommy','album_1'],['Bro','love-bro.webp'],['Sissy','love-sissy.webp'],['Amanda','album_5'],['Uncle Bunky','album_6'],['Hopper & Moody','album_7']
];
const hardware=[
 ['The title screen','device-title.webp','JJ and our house, on the ModRetro Chromatic.'],
 ['The flight','device-jump.webp','The trampoline gets JJ over the rooftops and all the way to the park.'],
 ['The park','device-map.webp','The basketball court and playground are right where JJ expects them.'],
 ['The bike ride','device-bike.webp','Bro takes JJ for a ride.'],
 ['The cats','device-cats.webp','Hopper and Moody made the cut.']
];
const moments=[
 ['Potty Time','bath_soap','There’s a short picture story through the door across from the sofas. One of the choices is just to try.'],
 ['One step at a time','bath_dry','The story walks through familiar steps like washing and drying hands. JJ can turn a page in either direction.'],
 ['Trying counts','bath_tried','There’s no timer, score or penalty.'],['Same ending, every time','bath_dad','Every path ends with this picture.']
];
const parks=[
 ['Basketball','park_bball','JJ can shoot at either hoop in the game.'],
 ['Playground','park_playground','Three letters are tucked around the playground.'],
 ['Tennis','park_tennis','Look for N and O when JJ is at the tennis court.'],
 ['Pool','park_pool','There’s a small pool beside the big one. The game has a swimming outfit for JJ, too.']
];
const popup=$('#peek');
let pack=[],current=0;
function read(i){
 current=(i+pack.length)%pack.length;
 const [name,url,copy]=pack[current];
 $('#peekTitle').textContent=name;
 const im=$('.peekImage');im.src=src(url);
 im.alt=pack===family?name+' with JJ, from the family album':name;
 im.style.imageRendering=url.endsWith('.webp')?'auto':'pixelated';
 $('#explain').textContent=copy||'';$('#explain').hidden=!copy;
 $('#pcount').textContent=(current+1)+' / '+pack.length;
 $('#peek .turner').hidden=pack.length<2
}
function see(list,i=0){pack=list;read(i);if(!popup.open)popup.showModal()}
$('#pback').onclick=()=>read(current-1);
$('#pfwd').onclick=()=>read(current+1);
$('#close').onclick=()=>popup.close();
popup.addEventListener('keydown',e=>{if(e.key==='ArrowRight')read(current+1);if(e.key==='ArrowLeft')read(current-1)});
popup.onclick=e=>{if(e.target===popup){const r=popup.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)popup.close()}};
family.forEach(([name,url],i)=>{
 const b=btn('',()=>see(family,i)),img=document.createElement('img');
 img.alt=name+' with JJ';img.loading='lazy';img.src=src(url);b.append(img);$('.family').append(b)
});
all('.photo').forEach(b=>b.onclick=()=>see(hardware,Number(b.dataset.photo)));
for(const el of [$('#turn'),$('.peekImage')]){
 let touch;
 el.addEventListener('touchstart',e=>{touch=e.touches[0].clientX},{passive:true});
 el.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-touch;if(Math.abs(dx)<45)return;if(e.cancelable)e.preventDefault();if(el.id==='turn')turn(number-Math.sign(dx));else read(current-Math.sign(dx))},{passive:false})
}

// A guided walk using the original scene collision grids and 8 × 16 sprite tiles.
const canvas=$('#scene'),draw=canvas.getContext('2d'),maps=['home_main','yard','park','flight_level'],pictures={},palettes=new Map();
const floor=[];
for(const r of Object.values(rooms)){
 const cells=[];
 for(const token of r.blocks.match(/[0-9a-f]{2}(?:!|[0-9a-f]+\+)/g)){
  const n=token.endsWith('!')?1:parseInt(token.slice(2,-1),16);
  for(let i=0;i<n;i++)cells.push(parseInt(token.slice(0,2),16)&15)
 }
 floor.push(cells.map((v,i)=>!(v||cells[i+1])&&i%r.w<r.w-1))
}
function tileSet(name,pal){
 const key=name+pal.join('');
 if(palettes.has(key))return palettes.get(key);
 const original=pictures[name],s=document.createElement('canvas');
 s.width=original.width;s.height=original.height;
 const g=s.getContext('2d');g.drawImage(original,0,0);
 const pixels=g.getImageData(0,0,s.width,s.height),d=pixels.data;
 const rgb=pal.map(hex=>parseInt(hex,16));
 for(let i=0;i<d.length;i+=4){
  if(d[i+1]===255&&d[i+2]===0){d[i+3]=0;continue}
  const c=rgb[d[i]>180?0:d[i]>90?1:3];d[i]=c>>16;d[i+1]=(c>>8)&255;d[i+2]=c&255
 }
 g.putImageData(pixels,0,0);palettes.set(key,s);return s
}
function sprite(name,x,y,dir=0,frame=0,z=zone){
 const frames=sprites[name][dir]?.length?sprites[name][dir]:sprites[name][0];
 for(const [i,j,sx,sy,slot,flip,up] of frames[frame%frames.length]){
  const pal=rooms[z].pal[slot];if(!pal)continue;
  const sheet=tileSet(name,pal);
  draw.save();draw.translate(Math.round(x)+i+flip*8,Math.round(y)-j-8+up*16);draw.scale(flip?-1:1,up?-1:1);draw.drawImage(sheet,sx,sy,8,16,0,0,8,16);draw.restore()
 }
}
const stops=[
 // name, destination tile, visible center, action, tap radius in tiles
 [['Pizza',14,12,14.5,8,'p',3],['Cats',33,9,34,6,'cats',3.4],['Photos',28,15,29,17.5,'dad',3.1],['Fireplace',35,15,35,18,'fire',3.3],['Potty Time',25,9,26.5,4,'routine',3.2],['Yard',20,18,21,19,'yard',2.5],['Moody',38,10,42,11,'cats',3.1]],
 [['Trampoline',21,14,22,15,'flight',3],['J',26,13,27,12,'j',1.7],['F',11,17,12,16,'f',2],['I',6,19,7,18,'i',2],['T',28,19,29,18,'t',2],['Go inside',17,11,17.5,9,'home',2.5]],
 [['Basketball',21,8,23,8,'area0',5.6],['Playground',15,15,16,17,'area1',4.2],['Tennis',24,23,24,22,'area2',4.6],['Pool',11,29,16,28,'area3',5.4],['Bike ride',3,22,4,23,'ride',4],['Go home',6,5,7,5,'home',3]],
 [['Land at the park',0,0,0,0,'land',1]]
];
const stories=[
 ['Our house is level one','The bathroom door is across from the sofas. Hopper and Moody have claimed the furniture. The pizza on the counter opens a page in JJ’s book.','Tap the room or choose a spot.'],
 ['The trampoline is a portal','The patio door takes JJ inside. The trampoline sends him flying over our neighborhood, straight through the letter Z.','Try the trampoline or find a letter.'],
 ['Our park, in pixels','JJ can take a swim, try a shot at either basket, or catch a ride with Bro. When he’s ready, another trampoline takes him home.','Pick a place to take a closer look.'],
 ['Z is for Zoom!','There’s a little trick to finding Z. All JJ has to do is keep going straight.','Next stop, the park.']
];
let zone=0,position=[20,15],motion=null,last=0,flightStart=0,ready=false,anim=0,onscreen=true,sing=0;
const finger=$('#finger');
function pin(x,y){finger.hidden=false;finger.style.left=(x*100/rooms[zone].w)+'%';finger.style.top=(y*100/rooms[zone].h)+'%'}
function choose(z){
 zone=z;motion=null;sing=0;
 position=[[20,15],[17,11],[6,5],[0,0]][z].slice();
 $('.stage').dataset.zone=z;
 canvas.width=z===3?320:rooms[z].w*8;canvas.height=rooms[z].h*8;
 draw.imageSmoothingEnabled=false;
 if(z===3)flightStart=performance.now();
 all('#places button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.zone===z));
 const [title,body,hint]=stories[z];
 $('#where').innerHTML=title+(title.endsWith('!')?'':'<em>.</em>');
 $('#story').textContent=body;$('#tip').textContent=hint;
 $('#status').textContent=title;
 canvas.setAttribute('aria-label',z===3?'Z is for Zoom! Tap to land at the park.':title+'. Tap a spot or use the named buttons.');
 $('#things').replaceChildren();
 stops[z].forEach((s,i)=>{
  if(s[0]==='Moody')return;
  const b=btn(s[0],()=>visit(s));
  if(s[0].length===1)b.setAttribute('aria-label','Find '+s[0]+' in the yard');
  $('#things').append(b);
  if(z!==3){b.onpointerenter=e=>{if(e.pointerType==='mouse')pin(s[3],s[4])};b.onpointerleave=()=>finger.hidden=true;b.onfocus=()=>{if(b.matches(':focus-visible'))pin(s[3],s[4])};b.onblur=()=>finger.hidden=true}
 });
 if(z!==3)pin(stops[z][0][3]+.6,stops[z][0][4]+.4);else finger.hidden=true;
 if(ready && z===3 && $('.stage').getBoundingClientRect().top<0)$('#world').scrollIntoView({block:'start'});
 if(ready)paint(performance.now())
}
function route(x,y){
 const {w,h}=rooms[zone],grid=floor[zone],start=position[1]*w+position[0],prev=new Map([[start,null]]),q=[start];
 let best=start,dist=Infinity;
 for(let idx=0;idx<q.length;idx++){
  const a=q[idx],d=(a%w-x)**2+(Math.floor(a/w)-y)**2;
  if(d<dist){dist=d;best=a}if(!d)break;
  for(const b of [a+1,a-1,a+w,a-w])if(grid[b]&&!prev.has(b)){prev.set(b,a);q.push(b)}
 }
 const path=[];
 for(let b=best;b!=null;b=prev.get(b))path.push([b%w,Math.floor(b/w)]);
 return path.reverse()
}
function visit(s){
 finger.hidden=true;
 if(!ready)return;
 const action=s[5];
 if(zone===3)return choose(2);
 if(['fire','flight'].includes(action))tune([392]);
 const path=route(s[1],s[2]);
 if(reduced.matches||path.length===1){position=path.at(-1);motion=null;arrive(action);return}
 motion={path,action,when:performance.now(),duration:Math.min(1040,65*(path.length-1))};
 $('#status').textContent=s[0]?'Walking to '+s[0]:'Walking'
}
function arrive(action){
 if(!action)return;
 if(action.length===1){
  turn(abc.indexOf(action.toUpperCase()));
  see([[action.toUpperCase()+' is for '+words[number],'book_'+action,action==='p'?'The kitchen has a shortcut into the alphabet book. You can flip through all 26 pages below.':'JJ finds this letter in the yard. The book below has a page for every letter.']])
 }else if(action==='dad'||action==='cats')see(family,action==='dad'?0:6);
 else if(action==='routine')see(moments);
 else if(action==='fire'){sing=performance.now();tune([523,659,784,1047]);$('#status').textContent='The fireplace sings four notes and JJ sends up a heart.'}
 else if(action==='home')choose(0);
 else if(action==='yard')choose(1);
 else if(action==='ride')see(hardware,3);
 else if(action.startsWith('area'))see(parks,+action.slice(-1));
 else if(action==='flight'){tune([392,523,659,784]);choose(reduced.matches?2:3)}
}
function tap(e){
 if(zone===3){choose(2);return}
 const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*rooms[zone].w/r.width,y=(e.clientY-r.top)*rooms[zone].h/r.height;
 const stop=stops[zone].find(s=>Math.hypot(s[3]-x,s[4]-y)<s[6]);
 visit(stop||['',Math.round(x-1),Math.round(y-.5),0,0,''])
}
canvas.addEventListener('click',tap);
canvas.onkeydown=e=>{
 const step={ArrowUp:[0,-1],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowRight:[1,0]}[e.key];
 if(!step&&e.key!=='Enter'&&e.key!==' ')return;
 e.preventDefault();
 if(zone===3)return choose(2);
 if(step){const [x,y]=position;visit(['',x+step[0],y+step[1],0,0,''])}
 else {const d=s=>Math.hypot(position[0]-s[1],position[1]-s[2]);visit([...stops[zone]].sort((a,b)=>d(a)-d(b))[0])}
};
all('#places button').forEach(b=>b.onclick=()=>choose(Number(b.dataset.zone)));
all('.start,.screenLink').forEach(a=>a.onclick=()=>{tune([392,523,659,784]);choose(0)});
function paint(t){
 const tick=reduced.matches?0:Math.floor(t/190);
 if(zone===3){
  const f=(t-flightStart)/4200;
  if(f>=1){choose(2);return}
  const scroll=Math.floor(f*704),x=52;
  draw.drawImage(pictures.flight_level,scroll*2,0,640,288,0,0,320,144);
  for(const [sx,sy] of [[24,9],[32,12],[40,13],[48,11],[80,7],[88,9],[96,11],[104,9]])sprite('flight_star',sx*8-scroll,sy*8);
  if(408-scroll>x-6)sprite('letter_z',408-scroll,64,0,tick);
  sprite('jj_fly',x,66+Math.round(4*Math.sin(f*13)));
  if(f>.52&&f<.8){draw.font='bold 14px monospace';draw.lineWidth=3;draw.strokeStyle='#141416';draw.strokeText('+ Z',48,27);draw.fillStyle='#ffe341';draw.fillText('+ Z',48,27)}
  return
 }
 draw.drawImage(pictures[maps[zone]],0,0,canvas.width,canvas.height);
 if(zone===0){sprite('home_hopper',264,48,0,Math.floor(tick/3));sprite('home_moody',328,88,0,Math.floor((tick+4)/3));sprite('home_flame',272,152,0,tick)}
 if(zone===1)for(const s of stops[1].slice(1,5))sprite('letter_'+s[5],s[1]*8,s[2]*8,0,Math.floor(tick/2));
 let [x,y]=position,dir=3,frame=0;
 if(motion){
  const q=motion.path,d=(t-motion.when)/motion.duration*(q.length-1),i=Math.max(0,Math.floor(d));
  if(i>=q.length-1){
   position=q.at(-1);const a=motion.action;motion=null;arrive(a);if(!motion)return paint(t)
  }else{
   const [sx,sy]=q[i],[ex,ey]=q[i+1];position=q[i];
   x=sx+(ex-sx)*(d-i);y=sy+(ey-sy)*(d-i);
   dir=ex>sx?4:ex<sx?5:ey>sy?7:6;frame=Math.floor((t-motion.when)/74)
  }
 }else if(zone===0&&tick%26<3)dir=8;
 sprite(zone===2?'jj_ranger':'jj_casual',x*8,y*8,dir,frame);
 if(sing&&t-sing<2150){
  const h=reduced.matches?6:Math.min(12,(t-sing)/84);
  draw.fillStyle='#fb3030';draw.strokeStyle='#170f19';draw.lineWidth=2;
  draw.font='bold 16px Arial';draw.strokeText('♥',x*8+1,y*8-22-h);draw.fillText('♥',x*8+1,y*8-22-h)
 }
}
function render(t){
 if(!onscreen){anim=0;return}
 if(t-last>(motion||zone===3?21:118)){paint(t);last=t}
 anim=requestAnimationFrame(render)
}
function wake(){if(ready&&onscreen&&!anim)anim=requestAnimationFrame(render)}
new IntersectionObserver(items=>{onscreen=items[0].isIntersecting;wake()},{rootMargin:'50px'}).observe(canvas);
choose(0);
Promise.all([...maps,...Object.keys(sprites)].map(n=>new Promise((resolve,reject)=>{
 const im=new Image();im.onload=()=>{pictures[n]=im;resolve()};im.onerror=reject;im.src=src(n)
}))).then(()=>{ready=true;paint(performance.now());wake()}).catch(()=>{$('#tip').textContent='Reload the page to load the map. The book and album are below.'});

