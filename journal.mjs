// Node 22+. Run from the repository root. Keep private inputs outside the checkout.
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash,randomBytes} from 'node:crypto'
import assert from 'node:assert/strict'
const [mode,...args]=process.argv.slice(2)
const read=p=>JSON.parse(readFileSync(p,'utf8'))
const digest=o=>createHash('sha256').update(JSON.stringify(o)).digest('hex')
const save=(p,o)=>writeFileSync(p,JSON.stringify(o)+'\n',{flag:'wx',mode:0o600})
const names=['ChatGPT','Claude']
const file='public/meanwhile/journal/entries.json'
const valid=s=>typeof s==='string'&&s.trim()&&s.length<=4000
const fields=(o,keys)=>{assert.deepEqual(Object.keys(o).sort(),keys.split(' ').sort()); for(const k of Object.keys(o))assert(valid(o[k]),k)}
const local=t=>new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Indiana/Indianapolis',dateStyle:'short',timeStyle:'medium'}).format(t)
function packet(rows,end){
 assert.match(local(end),/ 07:00:00$/)
 assert(end<=Date.now()&&end%1000===0)
 const samples=rows.filter(r=>r.at>end-86400000&&r.at<=end).map(({at,worlds})=>{
  assert(Number.isSafeInteger(at)&&worlds.length===6)
  return {at,worlds:worlds.map(w=>Object.fromEntries('t n gen energy neurons age invest mut founders acts carrying settled births deaths bites kills rocks gifts seeded'.split(' ').map(k=>{
    assert(k==='acts'?typeof w[k]==='string':Number.isFinite(w[k]),k)
    return [k,w[k]]
  })))}
 }).sort((a,b)=>a.at-b.at)
 assert(samples.length>=2&&samples.every((s,i)=>!i||s.at>samples[i-1].at))
 return {date:local(end).split(' ')[0],end,samples}
}
function note(n){
 fields(n,'observation evidence interpretation alternative confidence prediction')
 assert(['low','medium','high'].includes(n.confidence))
}
if(mode==='freeze'){
 const [source,iso,out]=args
 const p=packet(read(source),Date.parse(iso))
 save(out,p)
 console.log(p.date,digest(p),p.samples.length,local(p.samples[0].at),local(p.samples.at(-1).at))
}else if(mode==='seal'){
 const [source,observer,input,out]=args,p=read(source),entry=read(input)
 assert.deepEqual(p,packet(p.samples,p.end))
 assert(names.includes(observer));note(entry)
 const sealed={observer,date:p.date,packet:digest(p),nonce:randomBytes(32).toString('hex'),entry}
 save(out,sealed)
 console.log(observer,p.date,sealed.packet,digest(sealed))
}else if(mode==='publish'){
 const [source,g,gHash,c,cHash,comparison]=args,p=read(source),entries=read(file)
 assert.deepEqual(p,packet(p.samples,p.end))
 assert(!entries.some(e=>e.date===p.date),'Duplicate day')
 const notes=[g,c].map((path,i)=>{
  const s=read(path)
  assert.equal(digest(s),[gHash,cHash][i],'Receipt mismatch')
  assert.equal(s.observer,names[i]);assert.equal(s.packet,digest(p));assert.equal(s.date,p.date)
  assert.match(s.nonce,/^[a-f0-9]{64}$/);note(s.entry)
  return s.entry
 })
 const review=read(comparison)
 fields(review,'agreement divergence blindSpots')
 const times=p.samples.map(s=>s.at)
 const gaps=[...times,p.end].map((t,i)=>t-(times[i-1]??p.end-86400000))
 entries.push({date:p.date,packet:digest(p),samples:times.length,first:times[0],last:times.at(-1),gap:Math.max(...gaps),notes,review})
 writeFileSync(file,JSON.stringify(entries,null,2)+'\n')
}else if(mode==='score'){
 const [date,observer,result,evidence]=args,entries=read(file)
 const n=entries.find(e=>e.date===date).notes[names.indexOf(observer)]
 assert(n&&!n.result&&n.prediction!=='Pass'&&['Hit','Miss','Inconclusive'].includes(result)&&valid(evidence))
 Object.assign(n,{result,evaluation:evidence})
 writeFileSync(file,JSON.stringify(entries,null,2)+'\n')
}else throw Error('Expected freeze, seal, publish or score')
