'use strict'
// Counterfactual only. No supervisor approval exists for the unsigned recommendation.
// Fixed reviewer fields were written by the same assistant AFTER the draw.
const fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const E=require('ethers'),A=require('node:assert/strict'),desk=require('./desk.cjs')
const record=process.argv[2]==='simulate', dir=record?'g9-work':'evidence/g9'
const read=file=>JSON.parse(fs.readFileSync(dir+'/'+file+'.json'))
const decision=read('decision')
const decisionDigest='0x297c503b6e378ce2f7e618f1dff4939ce7d937e24dc0ba2946cd3511675e4fba'
const approved={kind:'simulated',member:'B',slot:'G9C',units:80,
 hash:'0xdf1059e84ce14bf3c2bb9555c5a324c781fbc716f9896acba4f24b80a04db131'}
const now=record?new Date().toISOString():read('receipt').checkedUTC
function gate(d,review,at){
 A(review?.kind==='simulated','no simulated review')
 const s=desk.input(at)
 A.equal(d.action,'propose','no proposal')
 A.equal(review.member,s.d.member,'member')
 A.equal(review.units,s.d.units,'amount')
 A.equal(review.hash,s.hash,'evidence')
 A.equal(review.slot,d.intent.slot,'slot')
 desk.check(s,d)
 A.deepEqual(d.intent,desk.intent(s,review.slot))
 return d.intent
}
async function run(){
 A.equal(E.keccak256(fs.readFileSync(dir+'/decision.json')),decisionDigest)
 A.throws(()=>gate(decision,null,now),/no simulated review/)
 for(const [k,v] of Object.entries({slot:'G9A',member:'C',units:81,hash:E.ZeroHash})){
  A.throws(()=>gate(decision,{...approved,[k]:v},now))
 }
 for(const [k,v] of Object.entries({target:E.ZeroAddress,method:'transfer',holder:E.ZeroAddress,chain:11155111,booking:E.ZeroHash,units:90,evidence:E.ZeroHash})){
  A.throws(()=>gate({...decision,intent:{...decision.intent,[k]:v}},approved,now),/intent mismatch/)
 }
 A.throws(()=>gate(decision,approved,new Date(Date.parse(desk.input(now).d.asOf)+86400001).toISOString()),/stale/)
 A.throws(()=>gate({...decision,action:'hold'},approved,now),/no proposal/)
 console.log('G9 | No human authorisation. Missing approval blocked. 14 negative checks matched.')
 const q=gate(decision,approved,now)
 const result=await require('./fixture.cjs')(require('../artifact.json'),async({c,a,B,tx,state})=>{
   A.equal(q.target,c.target); A.equal(E.getAddress(q.holder),a[1]); A.notEqual(a[1],a[0])
   const before=await state()
   A.deepEqual(before,desk.input(now).before)
   const r=await tx(B.book(q.booking,q.units))
   A.equal(r.from.toLowerCase(),q.holder); A.equal(r.to,q.target)
   const events=r.logs.map(l=>c.interface.parseLog(l))
   A.deepEqual(events.map(e=>e.name),['Transfer','Booked'])
   A.deepEqual([...events[0].args],[a[1],E.ZeroAddress,80n])
   A.deepEqual([...events[1].args],[q.booking,a[1],80n])
   const after=await state()
   A.deepEqual(after,{balance:170,supply:670,consumed:130,free:200})
   await A.rejects(B.book.staticCall(q.booking,q.units),e=>e.reason==='booking')
   A.deepEqual(await state(),after)
   return JSON.parse(JSON.stringify({scope:'Counterfactual only. Mock reviewer and local B. No human consent or actual service.',
     checkedUTC:now,fixture:approved,intent:q,before,after,event:'Booked',status:r.status,transactionHash:r.hash,receipt:r}))
 })
 if(record)fs.writeFileSync(dir+'/receipt.json',JSON.stringify(result,null,2)+'\n',{flag:'wx'})
 else{
  A.deepEqual(result,read('receipt'))
  const replay=fs.mkdtempSync(path.join(os.tmpdir(),'kiln-g9-'))
  const commands=fs.readFileSync(dir+'/commands.jsonl','utf8').trim().split('\n').map(JSON.parse)
  A.deepEqual(commands.map(r=>r.argv[2]),['read','propose','audit','reconcile'])
  fs.copyFileSync(dir+'/receipt.json',replay+'/receipt.json')
  for(const r of commands){
    A.deepEqual(r.argv.slice(0,2),['node','lab/desk.cjs']);A.equal(r.exit,0)
    const got=desk.command(r.argv.slice(2),r.utc,replay)
    A.equal(JSON.stringify(got,null,2)+'\n',r.stdout)
  }
  A.deepEqual(JSON.parse(fs.readFileSync(replay+'/decision.json')),decision)
  console.log('G9 | Four archived tool outputs and full Ganache receipt match.')
 }
 console.log('Local B only | 25 to 17, supply 75 to 67, converted 5 to 13, free 20. Duplicate refused.')
}
run().catch(e=>{console.error(e);process.exitCode=1})
