'use strict'
// Isolated extension of the existing in-memory tests only. Never called by pair.cjs.
const A=require('node:assert/strict'),fs=require('node:fs'),E=require('ethers')
const {rows,work}=require('./pair.cjs')
module.exports=async function(c,p,a,relay) {
 A.equal((await p.getNetwork()).chainId,1337n)
 const choices=rows(),active=choices.filter(x=>x.op==='propose')
 A.equal(active.length,1,'expected one recommendation in this worked example')
 const q=active[0].proposal, {intent,args}=q
 A.equal(c.target,q.target);A.equal(q.chain,1337);A.equal(q.method,'issue')
 A.equal(args[1],a[0]);A.equal(await c.check(...args),intent)
 const state=async()=>{
  const supply=Number(await c.totalSupply()),booked=Number(await c.consumed())
  const balances=(await Promise.all(a.map(x=>c.balanceOf(x)))).map(Number)
  A.equal(balances.reduce((s,n)=>s+n,0),supply)
  return {balances,supply,booked,free:1000-supply-booked}
 }
 const before=await state(), tests=[], approvalFlags=[await c.approved(intent)]
 async function reject(label,expected,call){
  const flags=[await c.approved(intent),await c.used(args[0])], snapshot=await state()
  let observed='allowed'
  try{await call()}catch(e){observed=e.reason}
  A.equal(observed,expected,label);A.deepEqual(await state(),snapshot)
  A.deepEqual([await c.approved(intent),await c.used(args[0])],flags)
  tests.push({label,expected,observed,unchanged:true})
  console.log(label.padEnd(31)+'  '+expected.padEnd(12)+'  '+observed)
 }
 console.log('Local Ganache 1337   |   simulated manager and separate relay')
 console.log('Control                          Expected      Observed')
 await reject('Consent absent','approval',()=>relay.issue.staticCall(...args))
 await reject('Wrong approving account','manager',()=>relay.approveIssue.staticCall(...args))
 // Simulated consent. These checks do not establish a genuine human signature.
 const reg=require('./scenario/release.json'),policy=require('./local-policy.cjs')
 const now=Number(BigInt((await p.send('eth_getBlockByNumber',['latest',false])).timestamp))
 const controls=policy.tests(reg,q,now,choices.find(x=>x.op==='hold').id)
 policy.screen(reg,q,now)
 const approval=await(await c.approveIssue(...args)).wait()
 approvalFlags.push(await c.approved(intent))
 const change=(i,value)=>()=>relay.issue.staticCall(...args.map((v,j)=>i===j?value:v))
 await reject('Evidence changed','approval',change(4,E.id('unapproved record')))
 await reject('Date changed by one second','approval',change(3,args[3]-1))
 await reject('Request substituted','approval',change(0,E.id('other order')))
 await reject('Quantity reduced','approval',change(2,79))
 const issue=await(await relay.issue(...args)).wait()
 approvalFlags.push(await c.approved(intent))
 await reject('Same issue replayed','request',()=>relay.issue.staticCall(...args))
 const after=await state()
 const held=choices.find(x=>x.op==='hold')
 A.equal(await c.used(E.id(held.id)),false)
 const result={scope:'Independent local branch. Ganache 1337. Simulated consent. Tenths of an hour.',proposal:q,approvalFlags,approval,issue,before,after,tests,controls,unusedHold:held.id}
 fs.writeFileSync(work+'/result.json',JSON.stringify(result,(_,v)=>typeof v==='bigint'?String(v):v,2)+'\n')
 console.log('7 contract rejections. 6 desk refusals. Local issue: +8 KCH.')
}
