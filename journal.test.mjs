// node --test journal.test.mjs     Made-up readings only. No network.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,writeFileSync,readdirSync,existsSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import * as J from './journal.mjs'

const D='2027-01-01',N='2027-01-02',HOUR=3600000,KEYS='t n gen energy neurons age invest mut founders acts carrying settled births deaths bites kills rocks gifts seeded'.split(' ')
const feed=(date,{step=300000,base=0,change=()=>{}}={})=>{
 const end=J.cutoff(date),rows=[]
 for(let at=end-86400000+step,i=1;at<=end;at+=step,i++)rows.push({at,worlds:[0,1,2,3,4,5].map(w=>Object.fromEntries(KEYS.map(k=>[k,k==='acts'?'1/2/3/4/5/6/7':k==='energy'?8+w:k==='n'?1400+w:base+i*100+w])))})
 change(rows,end);return rows
}
const note=(o={})=>({observation:'o',evidence:'e',interpretation:'i',alternative:'a',confidence:'low',prediction:{text:'World 4 stays rich.',world:4,metric:'energy',stat:'mean',op:'above',value:10},...o})
const dir=()=>mkdtempSync(join(tmpdir(),'journal-'))
const at=(date,time)=>Date.parse(`${date}T${time}:00-05:00`)
const line=s=>`${s.observer} ${s.date} ${s.packet} ${J.digest(s)}`
async function round(d,date=D,opt={}){
 await J.daily(d,()=>feed(date,opt),at(date,'07:05'));const p=JSON.parse(readFileSync(join(d,date,'packet.json')))
 return {p,g:J.seal(p,'ChatGPT',note()),c:J.seal(p,'Claude',note({prediction:'Pass'}))}
}

test('the cutoff is 07:00 in Indianapolis in winter and summer',()=>{
 assert.equal(new Date(J.cutoff('2027-01-01')).toISOString(),'2027-01-01T12:00:00.000Z')
 assert.equal(new Date(J.cutoff('2027-07-01')).toISOString(),'2027-07-01T11:00:00.000Z')
 for(const d of ['2027-03-14','2027-11-07'])assert.equal(J.local(J.cutoff(d)),d+' 07:00:00')
})
test('the same feed always gives the same dataset, with nothing after the cutoff',()=>{
 const a=J.freeze(feed(D),D),late=feed(D);late.push({at:J.cutoff(D)+1000,worlds:late[0].worlds},{...late[5]});late.reverse()
 const b=J.freeze(late,D)
 assert.equal(a.quality.status,'complete');assert.ok(b.samples.every(s=>s.at<=J.cutoff(D)));assert.deepEqual(a.samples,b.samples)
 assert.equal(J.digest(J.freeze(feed(D),D)),J.digest(a));assert.equal(J.checkPacket(a),J.digest(a));assert.equal(J.checkPacket(b),J.digest(b))
})
test('broken feeds are refused and thin ones are labeled',()=>{
 const end=J.cutoff(D),rows=feed(D)
 assert.throws(()=>J.freeze(rows.slice(-2),D),J.Unusable)
 assert.throws(()=>J.freeze(feed(D,{base:1e6,change:r=>{for(const x of r.slice(150))x.worlds[2].t-=1e6}}),D),J.Unusable)
 assert.throws(()=>J.freeze(feed(D,{change:r=>r.forEach(x=>x.worlds[1].t=5)}),D),J.Unusable)
 const gap=J.freeze(rows.filter(r=>r.at<end-5*HOUR||r.at>end-3*HOUR),D);assert.equal(gap.quality.status,'partial');assert.ok(gap.quality.longestGapMinutes>=120)
 const back=J.freeze(feed(D,{base:1e6,change:r=>{for(const x of r.slice(100))x.worlds[2].t-=300}}),D);assert.deepEqual(back.quality.wentBack,[3]);assert.equal(back.quality.status,'partial')
 const odd=feed(D);odd[7].worlds[0].energy=null;const p=J.freeze(odd,D);assert.equal(p.quality.issues[0],'1 unreadable readings were left out.');J.checkPacket(p)
 const edited=structuredClone(p);edited.samples[0].worlds[0].n++;edited.quality.readings++;assert.throws(()=>J.checkPacket(edited))
})
test('missing readings are counted separately from time covered',()=>{
 const q=(keep,date=D)=>J.freeze(feed(date).filter(keep),date).quality,end=J.cutoff(D)
 assert.deepEqual((({status,readings,expected,missing,completeness,coverage})=>({status,readings,expected,missing,completeness,coverage}))(q(()=>true)),{status:'complete',readings:288,expected:288,missing:0,completeness:1,coverage:1})
 const half=q((r,i)=>i%2);assert.equal(half.coverage,1);assert.equal(half.completeness,.5);assert.equal(half.missing,144);assert.equal(half.status,'partial');assert.equal(half.issues[0],'144 of 288 expected readings are missing.')
 assert.equal(q((r,i)=>i%2===0).missing,144)
 assert.equal(q((r,i)=>i%24!==5).status,'complete','12 missing, spread out');assert.equal(q((r,i)=>i%18!==5).status,'partial','16 missing')
 assert.throws(()=>q((r,i)=>i%5===4),J.Unusable)
 const shaky=J.freeze(feed(D).map((r,i)=>({...r,at:Math.min(end,r.at+(i%3-1)*9000)})),D);assert.equal(shaky.quality.missing,0);assert.equal(shaky.quality.status,'complete')
 const next=J.freeze(feed(N).filter((r,i)=>i%2),N);assert.equal(J.judge(note().prediction,J.freeze(feed(D),D),next).result,'Inconclusive')
})
test('a feed that keeps only 24 hours still gives a full day if the job runs by 07:30',()=>{
 const end=J.cutoff(D),run=m=>J.freeze(feed(D).filter(r=>r.at>end-86400000+m*60000),D).quality
 assert.equal(run(9).status,'complete');assert.equal(run(23).status,'complete');assert.equal(run(51).status,'partial')
})
test('the morning job waits, freezes once, and records a day with no usable data',async()=>{
 const d=dir(),never=()=>{throw Error('should not load')}
 assert.match((await J.daily(d,never,at(D,'06:59')))[0],/Too early/)
 const thin=()=>feed(D).filter(r=>r.at<J.cutoff(D)-2*HOUR)
 assert.match((await J.daily(d,thin,at(D,'07:05')))[0],/still be arriving/);assert.ok(!existsSync(join(d,D)))
 await J.daily(d,thin,at(D,'07:25'));assert.match((await J.daily(d,never,at(D,'07:31')))[0],/already recorded/)
 await assert.rejects(J.daily(d,()=>[],at(N,'07:25')),J.Unusable)
 await J.daily(d,()=>[],at(N,'08:07'));assert.ok(existsSync(join(d,N,'void.json')));J.verify(d)
})
test('nobody can open an entry until both are locked, and only the first receipt counts',async()=>{
 const d=dir(),{p,g,c}=await round(d)
 J.receipt(d,line(c),'joe',at(D,'07:30'))
 assert.throws(()=>J.reveal(d,c,'joe'),/Not yet: ChatGPT/)
 assert.throws(()=>J.receipt(d,line(J.seal(p,'Claude',note({observation:'second thoughts'}))),'joe'),/Only the first one counts/)
 assert.throws(()=>J.receipt(d,line(g).replace(g.packet,'0'.repeat(64)),'joe'),/different dataset/)
 J.receipt(d,line(g),'joe',at(D,'08:10'));assert.equal(JSON.parse(readFileSync(join(d,D,'receipt-chatgpt.json'))).late,true)
 const changed=structuredClone(c);changed.entry.observation='changed';assert.throws(()=>J.reveal(d,changed,'joe'),/not the entry that was sealed/)
 J.reveal(d,c,'joe');assert.throws(()=>J.receipt(d,line(g),'joe'),/Too late/);J.reveal(d,g,'joe');J.verify(d)
 assert.throws(()=>J.reveal(d,c,'joe'),/EEXIST/)
})
test('a missed reveal is recorded and the other entry still runs',async()=>{
 const d=dir(),s=dir(),{g,c}=await round(d)
 J.receipt(d,line(c),'joe');J.receipt(d,line(g),'joe');J.reveal(d,c,'joe')
 assert.deepEqual(J.publish(d,s),[],'waits until the other side is settled')
 J.missed(d,D,'ChatGPT','No file by 09:00.','joe');J.publish(d,s)
 assert.deepEqual(readdirSync(join(s,'records',D)).sort(),['missed-chatgpt.json','packet.json','receipt-chatgpt.json','receipt-claude.json','submission-claude.json'])
 assert.throws(()=>J.reveal(d,g,'joe'),/marked as missed/);assert.throws(()=>J.blind(d,D),/Both entries/)
})
test('the editor sees no names and cannot be an observer',async()=>{
 const d=dir(),{g,c}=await round(d);for(const s of [g,c])J.receipt(d,line(s),'joe')
 assert.throws(()=>J.blind(d,D),/revealed first/);for(const s of [g,c])J.reveal(d,s,'joe')
 assert.doesNotMatch(JSON.stringify(J.blind(d,D)),/chatgpt|claude/i)
 const text={agreement:'x',divergence:'y',blindSpots:'z'};assert.throws(()=>J.compare(d,D,'Claude Opus',text,'joe'),/can’t be one of/)
 J.compare(d,D,'Gemini',text,'joe');J.verify(d)
})
test('predictions are scored by the numbers, next to a same-as-today guess',()=>{
 const p=J.freeze(feed(D),D),up=J.freeze(feed(N,{change:r=>r.forEach(x=>x.worlds[3].energy=60)}),N),q=note().prediction
 assert.deepEqual(J.judge(q,p,up),{result:'Hit',before:11,after:60,sameAsToday:'Hit'})
 assert.deepEqual(J.judge({...q,value:50},p,up),{result:'Hit',before:11,after:60,sameAsToday:'Miss'})
 assert.equal(J.judge({...q,op:'between',value:0,high:20},p,up).result,'Miss')
 assert.equal(J.judge({...q,metric:'births',stat:'change',value:1},p,up).after,28700)
 assert.equal(J.judge(q,p,null).result,'Inconclusive');assert.equal(J.judge('Pass',p,up).result,'Pass')
 const back=J.freeze(feed(N,{base:1e6,change:r=>{for(const x of r.slice(100))x.worlds[3].t-=300}}),N);assert.equal(J.judge(q,p,back).result,'Inconclusive')
 for(const bad of [{world:7},{metric:'vibes'},{metric:'births',stat:'mean'},{op:'near'},{value:'ten'},{text:''}])assert.throws(()=>J.checkPrediction({...q,...bad}))
 assert.throws(()=>J.checkPrediction('World 4 stays rich'));assert.throws(()=>J.checkPrediction({...q,op:'between'}))
})
test('two days end to end: scored once, published once, and any edit is caught',async()=>{
 const d=dir(),s=dir(),one=await round(d);for(const x of [one.g,one.c])J.receipt(d,line(x),'joe');for(const x of [one.g,one.c])J.reveal(d,x,'joe')
 J.publish(d,s);const two=await round(d,N,{base:1e5});assert.ok(existsSync(join(d,D,'score-chatgpt.json'))&&existsSync(join(d,D,'score-claude.json')))
 assert.deepEqual(J.score(d),[]);J.verify(d)
 const added=J.publish(d,s);assert.ok(added.includes(D+'/score-chatgpt.json')&&added.includes(N+'/packet.json')&&!added.some(f=>f.includes('receipt')));assert.deepEqual(J.publish(d,s),[])
 assert.deepEqual(JSON.parse(readFileSync(join(s,'entries.json'))).map(e=>e.date),[D,N])
 for(const [f,from,to] of [['submission-claude','"o"','"O"'],['packet','1400','1401'],['score-chatgpt','"Hit"','"Miss"'],['receipt-claude',J.digest(one.c),'0'.repeat(64)]]){
  const x=dir();for(const day of [D,N]){mkdirSync(join(x,day));for(const n of readdirSync(join(d,day)))writeFileSync(join(x,day,n),readFileSync(join(d,day,n)))}
  const path=join(x,D,f+'.json'),was=readFileSync(path,'utf8');assert.ok(was.includes(from));writeFileSync(path,was.replace(from,to));assert.throws(()=>J.verify(x),undefined,f)
 }
 const live=join(s,'records',D,'submission-claude.json');writeFileSync(live,readFileSync(live,'utf8').replace('"o"','"O"'));assert.throws(()=>J.publish(d,s),/differs from the published copy/)
})
test('a pasted pair of entries is read correctly, even with braces inside the text',()=>{
 const a={observer:'Claude',x:'a } { \\" b'},b={y:[{z:1}]};assert.deepEqual(J.objects(JSON.stringify(a)+JSON.stringify(b,null,2)),[a,b]);assert.throws(()=>J.objects('{"a":1'));assert.throws(()=>J.objects('hello'))
})
