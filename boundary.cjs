'use strict'
const {strict:A}=require('node:assert')
const fs=require('node:fs'),E=require('ethers')
const {check}=require('./analyst.cjs')
async function extend(c,p,holders,other){
 const current=async()=>({
   supply:Number(await c.totalSupply()),booked:Number(await c.consumed()),
   balances:(await Promise.all(holders.map(x=>c.balanceOf(x)))).map(Number)
 })
 const before=await current()
 const now=Number(BigInt((await p.send('eth_getBlockByNumber',['latest',false])).timestamp))
 const raw=fs.readFileSync('scenario/cleared-local.json'),src=JSON.parse(raw)
 const amount=check(src,src.order,new Date(now*1000).toISOString(),before.supply+before.booked)
 const args=[E.id(src.order),holders[0],amount,Date.parse(src.asOf)/1000,E.keccak256(raw)]
 const tests=[]
 async function probe(label,expected,fn){
   let observed='allowed'
   try {await fn()} catch(e) {observed=e.revert?.name==='ERC20InsufficientBalance' ? e.revert.name : (e.reason || e.code)}
   A.equal(observed,expected,label); A.deepEqual(await current(),before)
   tests.push({label,expected,observed,accountingUnchanged:true})
 }
 const call=(n,ts=now,who=holders[0],evidence=args[4])=>()=>c.check(args[0],who,n,ts,evidence)
 await probe('Exactly 24 hours','allowed',call(160,now-86400))
 await probe('One second too old','date',call(160,now-86401))
 await probe('Future timestamp','date',call(160,now+1))
 await probe('No evidence','date',call(160,now,holders[0],E.ZeroHash))
 await probe('Other recipient','recipient',call(160,now,holders[1]))
 await probe('No units','mandate',call(0))
 await probe('Above per-order limit','mandate',call(801))
 await probe('Exactly 20 h headroom','allowed',call(200))
 await probe('20.1 h exceeds headroom','capacity',call(201))
 await probe('Duplicate booking','booking',()=>c.book.staticCall(E.id('slot-01'),10))
 await probe('Too few credits','ERC20InsufficientBalance',()=>c.book.staticCall(E.id('extra-slot'),151))
 await probe('Different caller, no approval','approval',()=>other.issue.staticCall(...args))
 // A separate counterfactual. A paid queue can be overcommitted even if the cap holds.
 const snapshot=await p.send('evm_snapshot',[])
 try{
   const orders=[16,8].map(hours=>({id:'QUEUE-'+hours,paidGBP:12*hours,hours,rate:12,asOf:now,simulated:true}))
   const payload=orders.map(s=>[E.id(s.id),holders[0],s.hours*10,s.asOf,E.keccak256(E.toUtf8Bytes(JSON.stringify(s)))])
   const consents=[]
   for(const q of payload){
     const intent=await c.check(...q)
     const receipt=await(await c.approveIssue(...q)).wait()
     A.equal(receipt.status,1);A.equal(await c.approved(intent),true)
     consents.push({intent,transaction:receipt.hash})
   }
   A.deepEqual(await current(),before)
   const first=await(await other.issue(...payload[0])).wait()
   A.equal(first.status,1)
   const post=await current()
   let observed='accepted'
   try{await other.issue.staticCall(...payload[1])}catch(e){observed=e.reason}
   A.equal(observed,'capacity');A.deepEqual(await current(),post)
   A.equal(await c.used(payload[1][0]),false)
   A.equal(await c.approved(consents[0].intent),false)
   A.equal(await c.approved(consents[1].intent),true)
   A.equal(post.supply,910);A.equal(post.booked,50)
   const priority={scope:'Isolated Ganache branch, simulated payments and approvals, quantities in tenths except hours and GBP. Second issue is an unmined simulation.',
     orders,consents,firstIssue:first.hash,openingFree:(1000-before.supply-before.booked)/10,
     remainingFree:(1000-post.supply-post.booked)/10,second:{expected:'capacity',observed,approvalStillSet:true,requestUsed:false,unallocatedGBP:orders[1].paidGBP}}
   A.equal(priority.second.unallocatedGBP,96)
   fs.writeFileSync('priority.json',JSON.stringify(priority,null,2)+'\n')
   console.log('Separate queue: 20 h free, 16 h and 8 h approved. First issue left 4 h. Second refused: capacity. GBP 96 still owed.')
 }finally{
   A.equal(await p.send('evm_revert',[snapshot]),true)
   A.deepEqual(await current(),before)
 }
 const digest=await c.check(...args)
 const approve=await(await c.approveIssue(...args)).wait()
 A.equal(approve.status,1);A.equal(await c.approved(digest),true)
 const issued=await(await other.issue(...args)).wait()
 A.equal(issued.status,1);A.equal(await c.approved(digest),false)
 const after=await current()
 A.deepEqual(after,{supply:910,booked:50,balances:[310,250,200,150]})
 const report={scope:'Separate extension of in-memory Ganache 1337. Simulated consent. Raw tenths.',before,now,tests,args,digest,
 approveReceipt:approve,issueReceipt:issued,after,free:1000-after.booked-after.supply}
 fs.writeFileSync('extended.json',JSON.stringify(report,(_,v)=>typeof v==='bigint'?String(v):v,2))
 console.log('Local boundary checks:',tests.length,'passed. Cleared alternate round: +16 KCH.')
}
module.exports=extend
if(require.main===module){
 const d=require('./extended.json')
 console.log('LOCAL ONLY  |  Ganache 1337  |  expected / actual')
 for(const t of d.tests)console.log(t.label.padEnd(32),t.expected,'/',t.observed)
 console.log('Separate cleared round: +16 KCH. Supply 91, booked 5, free 4.')
}
