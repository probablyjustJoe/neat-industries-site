// Meanwhile Field Journal. Node 22+. No dependencies. See JOURNAL.md for the rules.
//
// Observers use:   digest, seal
// The records branch uses: daily, freeze, receipt, reveal, missed, blind, compare, score, verify
// The site uses:   publish, verify
//
// Every record is its own file and is only ever created, never overwritten.
import {readFileSync,writeFileSync,existsSync,mkdirSync,readdirSync,copyFileSync} from 'node:fs'
import {join,basename} from 'node:path'
import {createHash,randomBytes} from 'node:crypto'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'

export const FEED='https://meanwhile.neat.industries/observations'
export const OBSERVERS=['ChatGPT','Claude']
export const ATTEST='I used only the frozen dataset and JOURNAL.md. I ran no simulation forward, looked at nothing after the cutoff, and read no other observer’s notes for this round.'
const ZONE='America/Indiana/Indianapolis',DAY=86400000,MIN=60000
const EVERY=5*MIN,EXPECTED=DAY/EVERY // The feed records a reading every five minutes: 288 a day.
const FIELDS='t n gen energy neurons age invest mut founders acts carrying settled births deaths bites kills rocks gifts seeded'.split(' ')
const COUNTERS=['t','births','deaths','bites','kills','rocks','gifts','seeded']
const LEVELS=['n','gen','energy','neurons','age','invest','mut','founders','carrying']
const NOTE=['observation','evidence','interpretation','alternative','confidence','prediction']
const COMPARISON=['agreement','divergence','blindSpots']

const read=p=>JSON.parse(readFileSync(p,'utf8'))
const save=(p,o)=>writeFileSync(p,JSON.stringify(o)+'\n',{flag:'wx',mode:0o600})
export const digest=o=>createHash('sha256').update(JSON.stringify(o)).digest('hex')
const isText=(s,max=4000)=>typeof s==='string'&&s.trim().length>0&&s.length<=max
const isHash=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s)
const sameKeys=(o,keys)=>assert.deepEqual(Object.keys(o).sort(),[...keys].sort(),'Unexpected or missing fields')
const round=v=>Number(v.toFixed(6))
export const local=t=>new Intl.DateTimeFormat('sv-SE',{timeZone:ZONE,dateStyle:'short',timeStyle:'medium'}).format(t)
const today=now=>local(now).split(' ')[0]
const slug=o=>{assert(OBSERVERS.includes(o),'Unknown observer: '+o);return o.toLowerCase()}
const isDate=d=>/^\d{4}-\d\d-\d\d$/.test(d)
const nextDate=d=>new Date(Date.parse(d+'T12:00:00Z')+DAY).toISOString().slice(0,10)
export function cutoff(date){
 assert(isDate(date),'Date must look like 2027-01-01')
 for(const hour of [11,12]){const t=Date.parse(`${date}T${hour}:00:00Z`);if(local(t)===date+' 07:00:00')return t}
 throw Error('No 07:00 found for '+date)
}
export class Unusable extends Error{}

// ---- The frozen dataset ----------------------------------------------------------------------
// Same readings in, same bytes out. Whoever runs it, whenever they run it, the digest matches.
export function freeze(rows,date){
 const end=cutoff(date),start=end-DAY,issues=[]
 if(!Array.isArray(rows))throw new Unusable('The feed is not a list of readings')
 const good=r=>Number.isSafeInteger(r?.at)&&Array.isArray(r.worlds)&&r.worlds.length===6&&r.worlds.every(w=>w&&FIELDS.every(k=>k==='acts'?typeof w[k]==='string':Number.isFinite(w[k])))
 const inside=rows.filter(r=>Number.isFinite(r?.at)?r.at>start&&r.at<=end:false)
 const usable=inside.filter(good).sort((a,b)=>a.at-b.at)
 const samples=[]
 for(const r of usable)if(samples.at(-1)?.at!==r.at)samples.push({at:r.at,worlds:r.worlds.map(w=>Object.fromEntries(FIELDS.map(k=>[k,w[k]])))})
 if(usable.length<inside.length)issues.push(`${inside.length-usable.length} unreadable readings were left out.`)
 if(samples.length<usable.length)issues.push(`${usable.length-samples.length} duplicate readings were left out.`)
 return finish(date,start,end,samples,issues)
}
function finish(date,start,end,samples,issues){
 if(samples.length<2)throw new Unusable('Fewer than two readings before the cutoff')
 const times=samples.map(s=>s.at),gaps=[...times,end].map((t,i)=>t-(times[i-1]??start))
 // Two separate questions. Coverage: how much of the day is within reach of a reading, counting at most
 // 10 minutes per gap? Completeness: how many of the expected readings arrived? Every other reading
 // missing leaves full coverage but half the readings.
 const coverage=round(gaps.reduce((a,g)=>a+Math.min(g,2*EVERY),0)/DAY),longestGapMinutes=Math.ceil(Math.max(...gaps)/MIN)
 // The first and last gaps are counted together, since a full day can start and end partway between readings.
 const missing=[...gaps.slice(1,-1),gaps[0]+gaps.at(-1)].reduce((a,g)=>a+Math.max(0,Math.round(g/EVERY)-1),0),completeness=round(Math.max(0,1-missing/EXPECTED))
 if(coverage<.5)throw new Unusable(`Readings cover only ${Math.round(coverage*100)}% of the day`)
 if(completeness<.25)throw new Unusable(`Only ${Math.round(completeness*100)}% of the expected readings arrived`)
 const wentBack=[]
 for(let w=0;w<6;w++){
  const s=samples.map(x=>x.worlds[w])
  if(s.at(-1).t<=s[0].t)throw new Unusable(`World ${w+1} did not move forward during the day`)
  for(let i=1;i<s.length;i++){
   if(s[i].t<s[0].t/2)throw new Unusable(`World ${w+1} started over during the day`)
   const back=COUNTERS.filter(k=>s[i][k]<s[i-1][k])
   if(back.length){if(!wentBack.includes(w+1))wentBack.push(w+1);issues.push(`World ${w+1}: ${back.join(', ')} went backward at ${local(samples[i].at)}.`)}
  }
 }
 if(completeness<.95)issues.push(`${missing} of ${EXPECTED} expected readings are missing.`)
 if(coverage<.95||longestGapMinutes>30)issues.push(`Readings cover ${Math.round(coverage*100)}% of the day. The longest gap is ${longestGapMinutes} minutes.`)
 return {version:1,date,start,end,quality:{status:issues.length?'partial':'complete',readings:samples.length,expected:EXPECTED,missing,completeness,coverage,longestGapMinutes,wentBack,issues:issues.slice(0,40)},samples}
}
export function checkPacket(p){
 sameKeys(p,['version','date','start','end','quality','samples']);assert.equal(p.version,1)
 assert.equal(p.end,cutoff(p.date),'Wrong cutoff');assert.equal(p.start,p.end-DAY)
 // Rebuild from the readings. Notes about dropped readings can't be rebuilt, so they are carried over.
 const dropped=p.quality.issues.filter(i=>/^\d+ (unreadable|duplicate) readings were left out\.$/.test(i))
 const again=freeze(p.samples,p.date)
 assert.deepEqual(p,finish(p.date,p.start,p.end,again.samples,dropped),'The dataset was changed after it was frozen')
 return digest(p)
}

// ---- Predictions -----------------------------------------------------------------------------
export function checkPrediction(p){
 if(p==='Pass')return
 sameKeys(p,['text','world','metric','stat','op','value',...(p.op==='between'?['high']:[])])
 assert(isText(p.text,1000),'Prediction needs a plain sentence')
 assert(Number.isInteger(p.world)&&p.world>=1&&p.world<=6,'world must be 1 to 6')
 assert(LEVELS.includes(p.metric)||COUNTERS.includes(p.metric),'Unknown metric')
 assert((COUNTERS.includes(p.metric)?['change']:['mean','min','max','last','change']).includes(p.stat),'That stat does not fit that metric')
 assert(['above','below','between'].includes(p.op),'op must be above, below or between')
 assert(Number.isFinite(p.value));if(p.op==='between')assert(Number.isFinite(p.high)&&p.high>=p.value)
}
export function measure(packet,p){
 const v=packet.samples.map(s=>s.worlds[p.world-1][p.metric])
 return round({mean:()=>v.reduce((a,b)=>a+b,0)/v.length,min:()=>Math.min(...v),max:()=>Math.max(...v),last:()=>v.at(-1),change:()=>v.at(-1)-v[0]}[p.stat]())
}
const holds=(p,v)=>p.op==='above'?v>p.value:p.op==='below'?v<p.value:v>=p.value&&v<=p.high
// next is the following day's dataset, or null when there isn't one.
export function judge(prediction,packet,next,why='There was no usable dataset the next day.'){
 if(prediction==='Pass')return {result:'Pass'}
 const before=measure(packet,prediction),simple=holds(prediction,before)
 if(!next)return {result:'Inconclusive',before,reason:why}
 if(next.quality.coverage<.8)return {result:'Inconclusive',before,reason:'The next day’s readings cover less than 80% of the day.'}
 if(next.quality.completeness<.8)return {result:'Inconclusive',before,reason:'More than 20% of the next day’s readings are missing.'}
 if(next.quality.wentBack.includes(prediction.world))return {result:'Inconclusive',before,reason:'That world’s clock went backward the next day.'}
 const after=measure(next,prediction),right=holds(prediction,after)
 return {result:right?'Hit':'Miss',before,after,sameAsToday:simple===right?'Hit':'Miss'}
}

// ---- Submissions -----------------------------------------------------------------------------
function checkNote(n){
 sameKeys(n,NOTE)
 for(const k of NOTE.slice(0,4))assert(isText(n[k]),`${k} must be 1 to 4000 characters`)
 assert(['low','medium','high'].includes(n.confidence),'confidence must be low, medium or high')
 checkPrediction(n.prediction)
}
export function seal(packet,observer,entry){
 slug(observer);checkNote(entry)
 return {observer,date:packet.date,packet:checkPacket(packet),attest:ATTEST,nonce:randomBytes(32).toString('hex'),entry}
}
function checkSealed(s){
 sameKeys(s,['observer','date','packet','attest','nonce','entry'])
 slug(s.observer);assert(isDate(s.date)&&isHash(s.packet)&&isHash(s.nonce));assert.equal(s.attest,ATTEST);checkNote(s.entry)
}

// ---- Records: one folder per day, one file per fact ------------------------------------------
const at=(dir,date,name)=>join(dir,date,name+'.json')
const get=(dir,date,name)=>existsSync(at(dir,date,name))?read(at(dir,date,name)):null
const put=(dir,date,name,o)=>{mkdirSync(join(dir,date),{recursive:true});save(at(dir,date,name),o);return `${date}/${name}.json`}
const stamp=(by,now)=>({recordedAt:new Date(now).toISOString(),recordedBy:by})
const days=dir=>existsSync(dir)?readdirSync(dir).filter(isDate).sort():[]
const packetOf=(dir,date)=>{const p=get(dir,date,'packet');assert(p,'No frozen dataset for '+date);return p}

export function receipt(dir,line,by,now=Date.now()){
 const parts=line.trim().split(/\s+/);assert.equal(parts.length,4,'A receipt line has four parts: observer, date, dataset digest, receipt')
 const [observer,date,packet,hash]=parts,id=slug(observer)
 assert(isDate(date)&&isHash(packet)&&isHash(hash),'That receipt line is not complete')
 assert.equal(packet,digest(packetOf(dir,date)),'That receipt is for a different dataset')
 assert(!get(dir,date,'missed-'+id),`${observer} is already marked as missed for ${date}`)
 assert(!OBSERVERS.some(o=>get(dir,date,'submission-'+slug(o))),'Too late: a submission is already open')
 assert(!get(dir,date,'receipt-'+id),`${observer} already has a receipt for ${date}. Only the first one counts`)
 return put(dir,date,'receipt-'+id,{observer,date,packet,receipt:hash,late:local(now)>date+' 08:00:59',...stamp(by,now)})
}
export function reveal(dir,sealed,by,now=Date.now()){
 checkSealed(sealed);const {observer,date}=sealed,id=slug(observer),r=get(dir,date,'receipt-'+id)
 assert(r,`${observer} has no receipt for ${date}`)
 for(const o of OBSERVERS)assert(get(dir,date,'receipt-'+slug(o))||get(dir,date,'missed-'+slug(o)),`Not yet: ${o} has not locked a receipt or been marked as missed`)
 assert(!get(dir,date,'missed-'+id),`${observer} is already marked as missed for ${date}`)
 assert.equal(digest(sealed),r.receipt,'This is not the entry that was sealed')
 assert.equal(sealed.packet,r.packet)
 return put(dir,date,'submission-'+id,sealed)
}
export function missed(dir,date,observer,reason,by,now=Date.now()){
 const id=slug(observer);packetOf(dir,date);assert(isText(reason,1000),'Say why')
 assert(!get(dir,date,'submission-'+id),`${observer} already revealed`)
 return put(dir,date,'missed-'+id,{observer,date,stage:get(dir,date,'receipt-'+id)?'reveal':'receipt',reason,...stamp(by,now)})
}
// The editor sees observers A and B, not names. The two receipts decide who is who, so nobody picks.
export function labels(dir,date){
 const r=OBSERVERS.map(o=>get(dir,date,'receipt-'+slug(o))?.receipt);assert(r.every(Boolean),'Both receipts are needed')
 const swap=parseInt(digest(r)[0],16)%2
 return {A:OBSERVERS[swap],B:OBSERVERS[1-swap]}
}
export function blind(dir,date){
 const l=labels(dir,date),out={date,packet:digest(packetOf(dir,date)),quality:packetOf(dir,date).quality}
 for(const k of ['A','B']){const s=get(dir,date,'submission-'+slug(l[k]));assert(s,'Both entries must be revealed first');out['observer'+k]=s.entry}
 return out
}
export function compare(dir,date,editor,c,by,now=Date.now()){
 blind(dir,date);assert(isText(editor,60)&&!OBSERVERS.some(o=>editor.toLowerCase().includes(o.toLowerCase())),'The editor can’t be one of the observers')
 sameKeys(c,COMPARISON);for(const k of COMPARISON)assert(isText(c[k]),k)
 return put(dir,date,'comparison',{date,editor,labels:labels(dir,date),...c,...stamp(by,now)})
}
// Scores every open prediction whose next day has arrived. No judgement calls and no second tries.
export function score(dir,now=Date.now()){
 const done=[],all=days(dir)
 for(const date of all)for(const o of OBSERVERS){
  const id=slug(o),s=get(dir,date,'submission-'+id);if(!s||get(dir,date,'score-'+id))continue
  const nd=nextDate(date),pass=s.entry.prediction==='Pass',next=pass?null:get(dir,nd,'packet'),none=get(dir,nd,'void')
  if(!pass&&!next&&!none&&!all.some(d=>d>nd))continue
  done.push(put(dir,date,'score-'+id,{observer:o,date,nextDate:nd,nextPacket:next?digest(next):null,...judge(s.entry.prediction,packetOf(dir,date),next),scoredAt:new Date(now).toISOString()}))
 }
 return done
}
// Runs every morning. Freezes the day once, then scores what can be scored.
export async function daily(dir,loadRows,now=Date.now()){
 const date=today(now),clock=local(now).slice(11,16),out=[]
 if(clock<'07:00')out.push('Too early. The cutoff is 07:00 in Indianapolis.')
 else if(get(dir,date,'packet')||get(dir,date,'void'))out.push(`${date} is already recorded.`)
 else try{
  const p=freeze(await loadRows(),date)
  if(p.quality.status!=='complete'&&clock<'07:20')out.push('Not frozen yet. Readings may still be arriving, so the next run tries again. '+p.quality.issues.at(-1))
  else{put(dir,date,'packet',p);out.push(`Froze ${date}: ${p.quality.status}, ${p.quality.readings} of ${EXPECTED} readings, digest ${digest(p)}`)}
 }catch(e){
  if(!(e instanceof Unusable)||clock<'08:00')throw e
  put(dir,date,'void',{date,reason:e.message,recordedAt:new Date(now).toISOString()});out.push(`No edition for ${date}: ${e.message}`)
 }
 return [...out,...score(dir,now).map(f=>'Scored '+f)]
}

// ---- Checking ---------------------------------------------------------------------------------
export function verify(dir){
 const count={days:0,submissions:0,scores:0}
 for(const date of days(dir)){
  count.days++
  const files=readdirSync(join(dir,date)).map(f=>{assert(f.endsWith('.json'),'Unexpected file '+f);return f.slice(0,-5)})
  const known=['packet','void','comparison',...OBSERVERS.flatMap(o=>['receipt','submission','missed','score'].map(k=>k+'-'+slug(o)))]
  for(const f of files)assert(known.includes(f),`Unexpected record ${date}/${f}`)
  const p=get(dir,date,'packet')
  if(!p){assert.deepEqual(files,['void'],`${date} has records but no dataset`);continue}
  assert(!files.includes('void'),`${date} is both frozen and void`);assert.equal(p.date,date)
  const hash=checkPacket(p)
  for(const o of OBSERVERS){
   const id=slug(o),r=get(dir,date,'receipt-'+id),s=get(dir,date,'submission-'+id),m=get(dir,date,'missed-'+id),k=get(dir,date,'score-'+id)
   if(r)assert(r.observer===o&&r.date===date&&r.packet===hash&&isHash(r.receipt),`Bad receipt for ${o} on ${date}`)
   if(m)assert(m.observer===o&&m.date===date&&m.stage===(r?'reveal':'receipt')&&!s,`Bad missed record for ${o} on ${date}`)
   if(s){checkSealed(s);assert(s.observer===o&&s.date===date&&r&&digest(s)===r.receipt&&s.packet===hash,`${o}’s entry for ${date} does not match its receipt`);count.submissions++}
   if(k){
    assert(s,`${o} has a score but no entry on ${date}`)
    const nd=nextDate(date),next=s.entry.prediction==='Pass'?null:get(dir,nd,'packet'),{observer,date:d,nextDate:n,nextPacket,scoredAt,...result}=k
    assert.deepEqual([observer,d,n,nextPacket],[o,date,nd,next?digest(next):null]);assert.deepEqual(result,judge(s.entry.prediction,p,next),`${o}’s score for ${date} does not add up`);count.scores++
   }
  }
  const c=get(dir,date,'comparison')
  if(c){blind(dir,date);assert.deepEqual(c.labels,labels(dir,date));assert.equal(c.date,date);for(const k of COMPARISON)assert(isText(c[k]),k)}
 }
 return count
}
// Copies whole records to the site. It refuses to change anything already published.
export function publish(dir,site){
 verify(dir);const records=join(site,'records'),added=[]
 for(const date of days(dir)){
  const settled=get(dir,date,'void')||OBSERVERS.every(o=>get(dir,date,'submission-'+slug(o))||get(dir,date,'missed-'+slug(o)))
  if(!settled)continue
  mkdirSync(join(records,date),{recursive:true})
  for(const f of readdirSync(join(dir,date))){
   const to=join(records,date,f),from=join(dir,date,f)
   if(existsSync(to))assert.equal(readFileSync(to,'utf8'),readFileSync(from,'utf8'),`${date}/${f} differs from the published copy`)
   else{copyFileSync(from,to);added.push(date+'/'+f)}
  }
 }
 // A score needs the next day's dataset to check, and that day may still be sealed. Its dataset is public either way.
 for(const date of days(records)){const nd=nextDate(date),src=join(dir,nd,'packet.json'),to=join(records,nd,'packet.json')
  if(OBSERVERS.some(o=>get(records,date,'score-'+slug(o)))&&existsSync(src)&&!existsSync(to)){mkdirSync(join(records,nd),{recursive:true});copyFileSync(src,to);added.push(nd+'/packet.json')}}
 writeFileSync(join(site,'entries.json'),index(records));verify(records)
 return added
}
export const index=records=>JSON.stringify(days(records).map(date=>{
 const p=get(records,date,'packet'),q=p?.quality
 return {date,files:readdirSync(join(records,date)).map(f=>basename(f,'.json')).sort(),...(p&&{dataset:{digest:digest(p),status:q.status,readings:q.readings,expected:q.expected,longestGapMinutes:q.longestGapMinutes,issues:q.issues}})}
}),null,1)+'\n'

// ---- Command line -----------------------------------------------------------------------------
// Reads one or more JSON objects pasted together.
export function objects(text){
 const out=[];let depth=0,from=0,quoted=false
 for(let i=0;i<text.length;i++){
  const c=text[i]
  if(quoted){if(c==='\\')i++;else if(c==='"')quoted=false}
  else if(c==='"')quoted=true
  else if(c==='{'){if(!depth++)from=i}
  else if(c==='}'&&!--depth)out.push(JSON.parse(text.slice(from,i+1)))
 }
 assert(out.length&&!depth,'That is not a complete sealed entry');return out
}
const load=async from=>{
 if(!/^https:/.test(from))return read(from)
 const r=await fetch(from,{signal:AbortSignal.timeout(60000)});assert(r.ok,'The feed answered '+r.status);return r.json()
}
async function main([mode,...a]){
 const by=process.env.JOURNAL_BY||'command line',say=x=>console.log(x)
 if(mode==='digest'){const p=read(a[0]);say(`${p.date} ${checkPacket(p)} ${p.quality.status} ${p.quality.readings} of ${p.quality.expected} readings`);p.quality.issues.forEach(say)}
 else if(mode==='seal'){const [packet,observer,note,out]=a,s=seal(read(packet),observer,read(note));save(out,s);say(`${observer} ${s.date} ${s.packet} ${digest(s)}`)}
 else if(mode==='freeze'){const [from,date,out]=a,p=freeze(await load(from),date);save(out,p);say(`${date} ${digest(p)} ${p.quality.status} ${p.quality.readings} of ${p.quality.expected} readings`)}
 else if(mode==='feed'){ // Format check only. Prints no measurements.
  const rows=await load(a[0]||FEED);assert(Array.isArray(rows)&&rows.length);const t=rows.map(r=>r.at)
  assert(rows.every(r=>r.worlds?.length===6&&FIELDS.every(k=>k in r.worlds[0])),'The feed changed shape')
  say(`Feed OK: ${rows.length} readings from ${local(Math.min(...t))} to ${local(Math.max(...t))} Indianapolis time`)}
 else if(mode==='daily')for(const l of await daily(a[0],()=>load(a[1]||FEED)))say(l)
 else if(mode==='receipt')for(const l of a[1].split('\n').filter(x=>x.trim()))say('Recorded '+receipt(a[0],l,by))
 else if(mode==='reveal'){for(const s of objects(a[1]))say('Recorded '+reveal(a[0],s,by));score(a[0]).forEach(f=>say('Scored '+f))}
 else if(mode==='missed'){const [date,observer,...why]=a[1].trim().split(/\s+/);say('Recorded '+missed(a[0],date,observer,why.join(' '),by))}
 else if(mode==='blind')say(JSON.stringify(blind(a[0],a[1]),null,1))
 else if(mode==='compare'){const m=a[1].match(/^\s*(\S+)\s+([^{]+?)\s*(\{[\s\S]*)$/);assert(m,'Paste the date, the editor’s name, then the comparison');say('Recorded '+compare(a[0],m[1],m[2],objects(m[3])[0],by))}
 else if(mode==='publish')say(publish(a[0],a[1]||'public/meanwhile/journal').map(f=>'Added '+f).join('\n')||'Nothing new to publish')
 else if(mode==='verify'){ // No folder given: check the site's copy, including its index.
  const site='public/meanwhile/journal',c=verify(a[0]||site+'/records')
  if(!a[0])assert.equal(readFileSync(site+'/entries.json','utf8'),index(site+'/records'),'entries.json does not match the records')
  say(`Verified ${c.days} days, ${c.submissions} entries, ${c.scores} scores`)}
 else throw Error('See JOURNAL.md for the commands')
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)main(process.argv.slice(2)).catch(e=>{console.error(e.message||e);process.exitCode=1})
