'use strict';
const $=id=>document.getElementById(id), get=id=>kit.find(t=>t.id===id);
const star=svg(path('M12 2 15 8.5 22 9.7 17 14.7 18.2 22 12 18.5 5.8 22 7 14.7 2 9.7 9 8.5Z','inherit','stroke-width="1.9"'),'0 0 24 24');
const types=['All','Picks','Turners','Locks','Pinning','Bench','Extras','Saved'];
const locks=['trainer','master','abus','red'];
const questions=['What’s moving inside?','How do I hold a pick?','What should I practice first?','Why did it turn and stop?','What are the shims for?','What other lock designs exist?','Which tool is which?','Where’s that word again?'];
const q=$('q'), detail=$('detail'), reader=$('reader');
let category='All', displayAll=false, stored=true, favorites=new Set(), done=new Set(), current='';
try {
 const state=JSON.parse(localStorage.getItem('neat.workbench.v1')||'{}');
 favorites=new Set((state.stars||[]).filter(get)); done=new Set((state.opens||[]).filter(id=>locks.includes(id)));
 localStorage.setItem('neat.workbench.v1',JSON.stringify(state));
} catch {stored=false;}
function persist(){
 try{localStorage.setItem('neat.workbench.v1',JSON.stringify({stars:[...favorites],opens:[...done]}));stored=true;}
 catch{stored=false;}
 statusLine();
}
function statusLine(){
 $('storage').textContent=done.size+' of 4 first opens. '+(stored?'Saved tools and first opens stay in this browser.':'Storage is off. Your selections last until you reload.');
 $('saved').innerHTML='<span aria-hidden="true">'+(favorites.size?'★':'☆')+'</span> Saved <b>'+favorites.size+'</b>';
 $('saved').setAttribute('aria-label','Saved tools, '+favorites.size);
}
function saveText(id){return favorites.has(id)?'★ Saved':'☆ Save'}
function starLabel(t){return favorites.has(t.id)?'Remove '+t.name+' from saved':'Save '+t.name}
const clean=s=>s.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
function matches(){
 let query=clean(q.value).replace(/\b(turning tools?|little wrenches|little wrench|tension wrenches|tension wrench)\b/g,'turner').replace(/\b(tweezers|tweeser|tweezer)\b/g,'tweezer').replace(/\b(hook|rake|wave|spool|driver|pick|turner|wrench|comb|tumbler|padlock|boxe|vise|spring|tray|book|tool|lock|key)s\b/g,'$1').replace(/\bboxe\b/g,'box').replace(/\bpatches\b/g,'patch'),bits=query.split(' ').filter(Boolean);
 const cat=kit.filter(t=>category==='All'||(category==='Saved'?favorites.has(t.id):t.group===category));
 if(!query)return cat;
 const categoryMatch={turner:'Turners',pick:'Picks',lock:'Locks',pinning:'Pinning',bench:'Bench',extras:'Extras'}[query];
 if(typeof categoryMatch==='string')return cat.filter(t=>t.group===categoryMatch);
 return cat.map(t=>{
  const title=clean(t.name),main=clean(t.name+' '+t.line+' '+t.group+' '+t.aliases),more=clean(t.identify+' '+t.summary);
  const words=main.split(' '),desc=more.split(' ');
  let score=title===query?100:title.includes(query)?50:0;
  for (const bit of bits){
   const part=words.includes(bit)?8:words.some(w=>w.startsWith(bit))?5:desc.includes(bit)?3:desc.some(w=>w.startsWith(bit))?1:0;
   if(!part)return null;
   score+=part;
  }
  return {t,score};
 }).filter(Boolean).sort((a,b)=>b.score-a.score).map(r=>r.t);
}
function list(){
 const found=matches(),limit=displayAll||category!=='All'||q.value.trim()?found.length:8;
 $('count').textContent=found.length+' '+(found.length===1?'entry':'entries');
 $('results').innerHTML=found.slice(0,limit).map(t=>
 '<article class="item"><a href="#'+t.id+'"><span class="mono">'+(t.line.startsWith('Apex')?'Apex EVO 3':t.line.startsWith('Genesis')?'Genesis':t.group)+'</span><div class="art">'+art(t.id)+'</div><h3>'+t.name+'</h3><p>'+t.summary+'</p></a><button data-save="'+t.id+'" class="star" aria-label="'+starLabel(t)+'" aria-pressed="'+favorites.has(t.id)+'">'+star+'</button></article>'
 ).join('');
 if(!found.length){
  const empty=category==='Saved'&&!favorites.size;
  $('results').innerHTML='<div class="empty"><h3>'+(empty?'Your favorites live here.':'No matching tools.')+'</h3><p>'+(empty?'Tap the star on any tool you want to keep close.':'Try a shape like “wavy”, a color like “red” or the number stamped on the lock.')+'</p><button class="button light" data-category="All">Show all tools</button></div>';
 }
 $('pager').innerHTML=found.length>limit?'<button class="button light" data-expand>Show all '+found.length+' entries</button>':displayAll&&category==='All'&&!q.value?'<button class="inline" data-contract>Show fewer</button><a class="inline" href="#kit">Back to filters</a>':category!=='All'||q.value?'<button class="inline" data-category="All">Reset filters</button>':'';
 for(let b of $('filters').children)b.setAttribute('aria-pressed',b.dataset.category===category);
 statusLine();
}
function filter(cat){
 category=cat;displayAll=false;q.value='';list();
}
$('filters').innerHTML=types.map(a=>'<button class="filter" data-category="'+a+'">'+a+'</button>').join('');
$('saved').onclick=()=>{filter('Saved');location.hash='kit';$('kit').scrollIntoView()};
q.oninput=()=>{if(category!=='All')category='All';list()};
q.onkeydown=e=>{if(e.key==='Enter'&&matches().length){e.preventDefault();q.blur();openTool(matches()[0].id)}};
document.addEventListener('keydown',e=>{
 if(e.key==='/'&&!detail.open&&document.activeElement!==q&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();q.select();q.focus();$('kit').scrollIntoView()}
});
$('progress').innerHTML=locks.map((id,i)=>'<div class="milestone"><a href="#'+id+'"><div class="art">'+art(id)+'</div>'+['CI Practice Lock','Master 140D','ABUS 55/40','American 1100'][i]+'</a><label><input type="checkbox" value="'+id+'" '+(done.has(id)?'checked':'')+'>First open</label></div>').join('');
$('progress').onchange=e=>{let box=e.target;if(box.checked)done.add(box.value);else done.delete(box.value);persist()};
function pageURL(p){return 'https://books.google.com/books?id=GSIuYfN9C-gC&pg=PA'+p}
const outside=' target="_blank" rel="noopener noreferrer"';
$('chapters').innerHTML=Object.keys(pages).map((p,i)=>'<a href="'+pageURL(p)+'"'+outside+'><span class="mono">p. '+p+'</span>'+questions[i]+'</a>').join('');
function clips(keys){
 if(!keys.length)return '';
 return '<h3>On YouTube</h3>'+keys.map(k=>{
 const [code,title,by,kind,start]=videos[k];
 return '<a class="video"'+outside+' href="https://www.youtube.com/watch?v='+code+(start?'&amp;t='+start+'s':'')+'"><span class="play"></span><div><strong>'+title+'</strong><small>'+by+' · '+kind+'</small></div></a>';
 }).join('');
}
function links(ids){return '<div class="cross">'+ids.map(id=>'<a href="#'+id+'">'+get(id).name+'</a>').join('')+'</div>'}
function sourceName(t){
 if(t.source.startsWith(CI))return 'Covert Instruments';
 return {book:'Google Books',red:'Master Lock',master:'Master Lock',abus:'ABUS data sheet',vise:'PanaVise catalog',organizer:'Home Depot',box:'Home Depot'}[t.id]
}
function manual(t){
 const extras={trainer:[CI+'learn-lockpicking-bundle','Learn bundle'],double:[CI+'complete-turning-tool-bundle','Turning bundle'],short:[CI+'learn-lockpicking-bundle','Learn bundle']};
 const extra=t.line.startsWith('Apex')?[CI+'apex-lock-picks-lite','Apex Lite kit']:extras[t.id];
 return '<div class="pair"><div><h2 id="dialogTitle">'+t.name+'</h2><p class="lead">'+t.summary+'</p></div><div class="art">'+art(t.id)+'</div></div>'+
 '<div class="subline"><span class="mono">'+t.line+'</span><button id="bookmark" data-save="'+t.id+'" aria-pressed="'+favorites.has(t.id)+'">'+saveText(t.id)+'</button></div><p>'+t.identify+'</p>'+
 (t.id==='trainer'?'<a class="inline" href="#first">See the moving pin</a>':'')+
 '<h3>'+(t.id==='book'?'Where to start':'Try it')+'</h3><ol>'+t.steps.map(step=>'<li>'+step+'</li>').join('')+'</ol><p class="tip">'+t.tip+'</p>'+
 clips(t.clips)+'<h3>In your book</h3><a href="'+pageURL(t.page)+'"'+outside+'><strong>'+pages[t.page]+' · p. '+t.page+'</strong></a>'+
 '<h3>Goes with</h3>'+links(t.related)+
 '<h3>Check the specs</h3><div class="cross"><a href="'+t.source+'"'+outside+'>'+sourceName(t)+'</a>'+(extra?'<a href="'+extra[0]+'"'+outside+'>'+extra[1]+'</a>':'')+'</div><p class="footnote">Practice only on your own loose, unused locks. Drawings show shape, not scale.</p>';
}
function model(){
 return '<h2 id="dialogTitle">Your first pin.</h2><p class="lead">A pick lifts. A turner twists. The trick is getting the split between the pins right on the orange line.</p>'+
 '<div class="sim" id="sim">'+svg(
 rect(20,6,196,102,8,'#d9dcd3')+rect(98,5,40,103,2,white)+
 '<g id="plug">'+rect(20,109,196,85,6,'#efc35c')+rect(98,109,40,85,2,white)+
 '<g id="lower">'+rect(100,109,36,47,5,'#ffad38')+path('M53 196l65 -37v-2','none','stroke-width="7"')+path('M53 196l65 -37v-2','none','stroke="'+steel+'" stroke-width="3"')+'</g></g>'+
 '<path id="spring" stroke-width="2.5"/><g id="upper">'+rect(100,59,36,50,4,'#a6b770')+'</g>'+
 path('M10 108H242','none','stroke="#e74d0c" stroke-dasharray="6 5" stroke-width="3"')+
 '<g font-family="Arial,Helvetica,sans-serif" font-size="16" font-weight="700" stroke="none" fill="#171814">'+
 '<text x="30" y="31">Shell</text><text x="30" y="145">Plug</text><text x="248" y="114" fill="#b83b00">Shear line</text>'+
 '<rect x="247" y="47" width="14" height="14" fill="#a6b770"/><text x="267" y="60">Driver</text><rect x="247" y="151" width="14" height="14" fill="#ffad38"/><text x="267" y="164">Key pin</text></g>','0 0 345 207')+
 '<label for="lift"><strong>Lift the key pin</strong></label><input id="lift" type="range" min="0" max="10" step="1" value="0"><output for="lift" id="feedback" aria-live="polite"></output><button id="twist" class="button">Turn the plug</button></div>'+
 '<p class="footnote">A one-stack cutaway. The plug moves sideways here to show what clears as it rotates.</p>'+
 '<h3>Now try it on the bench</h3>'+links(['trainer','short','double'])+
 '<ol><li>Use only the loose practice cylinder you own. Load a single plain stack in front, as shown in the CI Practice Lock guide.</li><li>Feel the spring with your short hook first. Rest a fingertip on the turner, then lift slowly until you feel a little give.</li><li>Try a small turn. If it sticks, release the pressure and start again. Add the next stack when you can repeat the first open.</li></ol>'+clips(['inside','setup','single']);
}
function wireModel(){
 const slider=$('lift'),twist=$('twist'),msg=$('feedback');
 function move(){
  const y=6*(6-Number(slider.value));
  for(const piece of ['lower','upper'])$(piece).setAttribute('transform','translate(0 '+y+')');
  $('spring').setAttribute('d','M118 6'+repeat(10,i=>'L'+(i%2?105:131)+' '+(7+(50+y)*(i+1)/11))+'L118 '+(59+y));
  twist.disabled=y!==0;msg.textContent=y===0?'Aligned. Give it a turn.':y>0?'Too low. The driver blocks the plug.':'Too high. The key pin blocks the plug.';
 }
 slider.oninput=move;
 twist.onclick=()=>{
  const opened=$('sim').classList.toggle('open');
  slider.disabled=opened;twist.textContent=opened?'Reset the lock':'Turn the plug';
  if(opened)msg.textContent='Open! The two pins can slide past each other.';
  else{slider.value=0;move()}
 };
 move();
}
function show(id){
 current=id;const t=get(id);
 $('previous').hidden=!(history.state?.benchDepth>1);
 $('type').textContent=t?t.group+' / Field guide':'Practice bench';
 reader.innerHTML=t?manual(t):model();
 if(!t)wireModel();
 if(!detail.open)detail.showModal();
 reader.scrollTop=0;$('close').focus({preventScroll:true});
}
const valid=id=>id==='first'||!!get(id);
function openTool(id){
 if(!valid(id))return;
 if(detail.open&&id===current)return;
 history.pushState({benchDepth:(history.state?.benchDepth||0)+1},'','#'+id);
 show(id);
}
function locationChanged(){
 const id=location.hash.slice(1);
 if(valid(id)){if(current!==id||!detail.open)show(id)}
 else{current='';if(detail.open)detail.close()}
 document.querySelectorAll('nav a').forEach(a=>{if(a.hash===location.hash)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});
}
function closeTool(){
 if(history.state?.benchDepth)history.go(-history.state.benchDepth);
 else{history.replaceState(null,'','#kit');locationChanged();$('kit').scrollIntoView()}
}
$('close').onclick=closeTool;$('previous').onclick=()=>history.back();
detail.oncancel=e=>{e.preventDefault();closeTool()};
detail.onclick=e=>{if(e.target===detail){const r=detail.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeTool()}};
window.addEventListener('popstate',locationChanged);
window.addEventListener('hashchange',locationChanged);
document.addEventListener('click',e=>{
 if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
 const a=e.target.closest('a[href^="#"]');
 if(a&&valid(a.hash.slice(1))){e.preventDefault();openTool(a.hash.slice(1));return}
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.save){
  const id=b.dataset.save;
  if(favorites.has(id))favorites.delete(id);else favorites.add(id);
  persist();
  if(category==='Saved')list();
  else document.querySelectorAll('.star[data-save="'+id+'"]').forEach(el=>{el.setAttribute('aria-pressed',favorites.has(id));el.setAttribute('aria-label',starLabel(get(id)))});
  if($('bookmark')){$('bookmark').textContent=saveText(id);$('bookmark').setAttribute('aria-pressed',favorites.has(id))}
 }
 if(b.dataset.category){filter(b.dataset.category);if(!b.closest('.filters'))$('kit').scrollIntoView()}
 if('expand' in b.dataset){displayAll=true;list();$('results').children[8]?.querySelector('a').focus({preventScroll:true})}
 if('contract' in b.dataset){displayAll=false;list();$('kit').scrollIntoView()}
});
if(valid(location.hash.slice(1))&&!history.state?.benchDepth){
 const hash=location.hash;
 history.replaceState(null,'','#kit');
 history.pushState({benchDepth:1},'',hash);
}
list();locationChanged();
