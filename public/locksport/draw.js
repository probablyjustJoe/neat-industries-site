// Small, schematic drawings. Shapes are for recognition, not scale templates.
const ink='#171814',steel='#d9dfdc',gold='#ffc249',olive='#a9b672',redPaint='#ff5529',dark='#484c45',white='#fffdf7';
const svg=(content,box='0 0 240 116')=>'<svg aria-hidden="true" viewBox="'+box+'" fill="none" stroke="'+ink+'" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.7">'+content+'</svg>';
const path=(d,f='none',extra='')=>'<path d="'+d+'" fill="'+f+'" '+extra+'/>';
const rect=(x,y,w,h,r,f,extra='')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'" '+extra+'/>';
const circ=(x,y,r,f,extra='')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'" '+extra+'/>';
const group=(t,s)=>'<g transform="'+t+'">'+s+'</g>';
const label=(x,y,sz,s,fill=ink)=>'<text x="'+x+'" y="'+y+'" font-family="Arial,Helvetica,sans-serif" font-size="'+sz+'" stroke="none" fill="'+fill+'" text-anchor="middle" font-weight="900">'+s+'</text>';
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const bolt=(x,y)=>circ(x,y,2.8,white,'stroke-width="1.5"');
const hole=path('M0 -13v13h-4l1 6h3v8H5v-13H3v-14Z',ink);
function padlock(id){
 const r=id==='red',a=id==='abus',color=r?redPaint:a?'#e0ad55':gold;
 return group('rotate('+(a?8:-7)+' 120 63)',path('M98 52V32a22 22 0 0 1 44 0v20','none','stroke-width="13"')+
 path('M98 52V32a22 22 0 0 1 44 0v20','none','stroke="'+steel+'" stroke-width="7.5"')+
 path('M96 41V30q2 -19 20 -22','none','stroke="white" stroke-width="2.6"')+
 group(r?'translate(27 -7) scale(.76 1.11)':'translate(0 2)',path('M163 48l9 -5v50l-9 7Z',r?'#b5371d':'#ca852b')+path('M78 48l9 -5h85l-9 5Z',white)+rect(77,48,86,52,3,color)+path('M81 94V52h74','none','stroke="#fff7de" stroke-width="2"')+(a?rect(94,62,52,16,7,'none','stroke-width="2"'):path('M77 61h86M77 87h86','none','stroke-width="1.7"'))+label(120,a?75:80,r?18:14,r?'1100':a?'ABUS':'Master')+(a?label(120,91,10,'55/40'):'') ));
}
function pick(id){
 const shapes={short:'h21q8 0 15 -10q4 -5 7 -2q0 7 -12 17l-11 2h-20',medium:'h18q12 0 20 -23q4 -6 6 -2q-3 27 -21 32h-23',gem:'h22l14 -13 8 -1 1 5 -16 15 -29 1',reach:'q22 -1 43 -12l3 4q-18 13 -46 15',scoop:'h18q10 0 18 -25l7 -1q-3 12 -13 22q-6 7 -7 12l-23 -1',diamond:'h19l14 -17 13 11 -12 3 -10 10h-24',crescent:'q20 -3 39 -25q4 -3 5 2q-12 24 -33 30h-11'};
 let n=id==='quad'?4:5, wave=id==='quad'||id==='quint';
 const tip=wave?'M'+(220-n*12)+' 62'+'q3 -9 6 -3t6 -1'+'q3 -7 6 -1t6 1'.repeat(n-1)+'l-3 8 -'+(12*n-3)+' 3':('M176 62'+shapes[id]);
 const isApex=!['medium','short','quad','quint'].includes(id);
 return group('rotate(-14 120 60)',path('M81 62H'+(wave?220-n*12:176)+tip.replace(/^M\d+ 62/,'')+'L81 72Z',steel,'stroke-width="2.4"')+rect(15,55,107,24,isApex?8:5,isApex?olive:dark)+path('M24 60h90','none','stroke="'+(isApex?'#dfecab':'#91958e')+'" stroke-width="2"')+circ(27,67,3,white,'stroke-width="1.6"')+(isApex?repeat(4,i=>path('M'+(86+i*7)+' 65l-4 7','none','stroke-width="1.5"')):label(99,71,10,'CI',white)));
}
const patterns={
 double:'M32 32h158v-14h7v21H39v21h-7Z',
 flat:'M31 24h13v6h148v-7h11v16h-16v3H52v-2H31Z',
 ergo:'M27 19h15v6h95l27 17h35v-8h9v19h-46l-29 -17H42v4H27Z',
 reaper:'M27 18h30l23 18h88l17 -17h16v10h-13l-17 16H77L53 28H27Z'
};
function pin(kind,x,y,s=1){
 let d=kind==='spool'?'M0 0h28v10h-6v34h6v10H0V44h6V10H0Z':kind==='serrated'?'M0 0h28v9h-4v4h4v7h-4v4h4v7h-4v4h4v7h-4v4h4v8H0v-8h4v-4H0v-7h4v-4H0v-7h4v-4H0v-7h4V9H0Z':'M0 0h28v54H0Z';
 return group('translate('+x+' '+y+') scale('+s+')',path(d,gold)+path('M10 5v44','none','stroke="#fff4b3" stroke-width="3"'));
}
function art(id){
 if(id==='box')return '<img src="./box.svg" alt="">';
 let rec=kit.find(k=>k.id===id),s='';
 if(rec.group==='Picks')s=pick(id);
 if(patterns[id]){
 const n=id==='double'?3:id==='reaper'?6:4;
 const y=id==='double'?35:id==='reaper'?40:33;
 s=group('rotate(-7 120 60)',repeat(n,i=>group('translate('+(-3*i)+' '+(id==='reaper'?(-3+i*15):id==='double'?i*21:i*22)+' ) scale(1 '+(id==='reaper'?.48:id==='double'?1:.81)+')',path(patterns[id],id==='reaper'&&i<3?dark:i%2?steel:'#aab6b2')+path('M98 '+y+'h29','none','stroke-width="1.3"'))));
}
 if(['red','master','abus'].includes(id))s=padlock(id);
 if(id==='trainer')s=path('M77 45l84 -30q32 -2 34 32t-28 36l-82 24Z','#daa13d')+path('M80 45l81 -25v-12l-81 24Z',gold)+path('M95 41l86 -25v25L108 65Z',gold)+path('M78 32l84 -25 19 9 -86 25Z','#ffe298')+repeat(6,i=>group('translate('+(95+13*i)+' '+(32-i*3.8)+') scale(1 .6)',circ(0,0,4,dark,'stroke-width="1.3"')))+path('M110 79l79 -24m-78 30 77 -23m-78 30 70 -22','none','stroke-width="1.8"')+circ(81,71,37,gold)+circ(81,71,31,'#ffe49b')+circ(81,78,22,'#e8aa40')+group('translate(81 78)',hole)+path('M59 51q9 -10 20 -9','none','stroke="#fff" stroke-width="3"');
 if(id==='vise')s=path('M110 60h21q0 29 26 35l9 8H77l8 -8q25 -6 25 -35Z',steel)+rect(108,49,25,31,9,'#adb2a8')+path('M119 66l-18 22','none','stroke-width="8"')+path('M60 43h131v10H60Z',steel)+rect(40,41,23,14,5,dark)+path('M65 59V41l11 -30h17L85 45V59ZM151 59V41l-6 -30h17l9 30v18Z',dark)+path('M72 40l8 -23m80 22 -6 -22M90 100h63','none','stroke="white" stroke-width="2"');
 if(id==='stack')s=group('translate(20 1)',rect(22,17,22,21,2,dark)+repeat(5,i=>path('M21 '+(18+i*4)+'h24','none','stroke="#888" stroke-width="1.4"'))+path('M33 40v6l-9 3'+ 'l18 3 -18 3'.repeat(7)+'h9v5')+pin('plain',63,28)+path('M109 28h27v50l-6 9h-16l-5 -9Z',gold)+path('M174 20h7v72h-30v-7h23Z',steel));
 if(['spool','serrated'].includes(id))s=group('rotate(-12 120 58)',pin(id,79,18,1.45)+pin(id,135,30,1.2));
 if(id==='tweezers')s=group('rotate(-12 120 60)',path('M20 59Q17 30 66 37L151 70L216 58L221 62L151 80L65 45Q20 37 30 63Z',steel)+path('M22 54Q14 85 67 83L149 50L217 60L221 56L148 41L63 74Q30 77 30 57Z',steel)+repeat(7,i=>path('M'+(53+i*4)+' '+(74-i*.8)+'v7','none','stroke-width="1.4"')));
 if(id==='comb')s=group('rotate(-11 120 56)',repeat(3,k=>group('translate('+(25+6*k)+' '+(9+k*31)+')',path('M0 13h109l7 -10h7v10h4'+'v-12h4v12h5'.repeat(k+4)+'v8H8Z',steel,'stroke-width="2"')+circ(16,17,2.1,ink,'stroke="none"'))));
 if(id==='shim')s=repeat(3,i=>group('rotate('+(i*30-30)+' 105 90)',rect(81,14,55,91,4,i===1?'#fff8dc':'#b8ced0','fill-opacity=".8"')+path('M88 21h22','none','stroke="white"')));
 if(id==='mat')s=group('rotate(-6 120 57)',rect(42,19,156,79,6,dark)+label(120,39,12,'COVERT INSTRUMENTS','#e7ebbe')+repeat(7,i=>rect(57+i*19,49,12,36,4,ink))+rect(77,69,10,13,3,gold,'stroke-width="1"'));
 if(id==='badge')s=group('rotate(8 120 55)',rect(80,17,80,83,9,dark)+rect(85,22,70,73,7,ink)+path('M104 32h24l-18 7v38l17 6h-23ZM134 32h4v51h-4Z',white,'stroke="none"')+circ(113,57,2,white,'stroke="none"'));
 if(id==='case')s=group('rotate(-9 120 55)',rect(53,16,137,84,9,dark)+rect(59,22,125,72,6,'none','stroke-dasharray="3 5" stroke-width="1.8"')+path('M53 58l111 2 26 -20v-17q0 -7 -8 -7H62q-9 0 -9 7Z','#63675e')+rect(111,48,24,20,4,ink)+bolt(123,58));
 if(id==='organizer')s=repeat(2,k=>group(k?'translate(59 16) rotate(5 100 50)':'translate(7 -6) rotate(-9 100 50)',rect(38,23,112,70,6,'#c6d5cf')+rect(38,17,112,69,6,'#f7faf8')+path('M75 18v67M113 18v67M40 52h107','none','stroke="#838b88" stroke-width="2"')+rect(83,79,22,14,2,dark)));
 if(id==='book')s=group('rotate(-7 120 58)',rect(84,12,76,98,2,white)+rect(80,7,77,98,2,'#17161d')+path('M88 9v94','none','stroke="'+dark+'"')+label(122,28,10,'PRACTICAL','#ffc384')+label(122,40,10,'LOCK PICKING',white)+path('M119 83l18 -22','none','stroke="#ffc384" stroke-width="6"')+path('M137 62l14 -14M126 57l21 14','none','stroke="'+steel+'" stroke-width="2"')+label(120,97,7,'DEVIANT OLLAM',white));
 return svg(s);
}
