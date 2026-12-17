'use strict'
const E=require('ethers'),A=require('node:assert/strict'),fs=require('node:fs')
const variant=require('./variant.cjs')()
async function run(){
 const results={scope:'Local variant only. Ganache 1337. All units are tenths. Negative calls are simulations.',
   runtimeInput:E.keccak256(variant.bytecode),checks:[],states:[]}
 await require('./fixture.cjs')(variant,async({p,c,a,B,C,tx,state,timestamp})=>{
   const order=(tag,n)=>[E.id(tag),a[0],n,timestamp,E.id('simulated register '+tag)]
   async function snap(stage){
     const r=await state(),reserved=Number(await c.reserved())
     A(reserved>=0 && reserved<=r.free)
     results.states.push({stage,...r,reserved,available:r.free-reserved})
   }
   async function refused(name,expected,f){
     let observed='success';const before=await state(),lock=await c.reserved()
     try{await f()}catch(e){observed=e.reason}
     A.equal(observed,expected,name);A.deepEqual(await state(),before);A.equal(await c.reserved(),lock)
     results.checks.push({name,expected,observed})
   }
   const x=order('local-large',160),y=order('local-small',80),z=order('local-final',120)
   const hx=await c.check(...x)
   await snap('opening')
   await tx(c.approveIssue(...x));await snap('lock 16')
   await refused('same order twice','locked',()=>c.approveIssue.staticCall(...x))
   await refused('8 exceeds 4 free','reserved',()=>c.approveIssue.staticCall(...y))
   await refused('early release by holder','active',()=>B.release.staticCall(x[0]))
   // One synthetic label, two independent business domains. Both remain valid.
   await tx(B.book(x[0],80)); A.equal(await c.used(x[0]),false)
   A.equal(await c.bookings(a[1],x[0]),true); A.equal(await c.bookings(a[2],x[0]),false)
   A.equal(await c.approved(hx),true)
   await refused('repeat holder booking','booking',()=>B.book.staticCall(x[0],80))
   await C.book.staticCall(x[0],80)
   await snap('B converts 8 with separate booking register')
   const point=await p.send('evm_snapshot',[])
   const issued=await tx(C.issue(...x))
   A.equal(await c.approved(hx),false); A.equal(await c.reserved(),0n);A.equal(await c.used(x[0]),true)
   await refused('repeat issued order','request',()=>C.issue.staticCall(...x))
   results.separateIssue=issued.hash
   await snap('branch I / issue still succeeds')
   A.equal(await p.send('evm_revert',[point]),true)
   await tx(c.release(x[0]));A.equal(await c.approved(hx),false)
   await refused('revoked order','request',()=>c.issue.staticCall(...x))
   await refused('double release','absent',()=>c.release.staticCall(x[0]))
   await snap('branch II / cancel 16')
   await tx(c.approveIssue(...y));await tx(c.approveIssue(...z));A.equal(await c.reserved(),200n)
   await tx(C.issue(...y));await snap('issue 8 while 12 reserved')
   await p.send('evm_setTime',[(timestamp+86401)*1000]);await p.send('evm_mine',[])
   await refused('past deadline','date',()=>c.issue.staticCall(...z))
   await tx(B.release(z[0])); A.equal(await c.reserved(),0n)
   await snap('holder clears expired 12')
   A.equal((await state()).free,120)
 })
 const file='evidence/tests/reservations.json'
 if(process.argv[2]==='record')fs.writeFileSync(file,JSON.stringify(results,null,2)+'\n',{flag:'wx'})
 else A.deepEqual(results,JSON.parse(fs.readFileSync(file)))
 console.log('Local variant | 16 reserved, 8 refused before issue. Separate booking and issue passed.')
 console.log('Manager cancellation and holder expiry release passed. '+results.checks.length+' refusals matched.')
}
run().catch(e=>{console.error(e);process.exitCode=1})
