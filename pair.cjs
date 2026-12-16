'use strict'
// Advice, not signing. This file has no provider, wallet, network client or signing key.
const A=require('node:assert/strict'),fs=require('node:fs'),E=require('ethers')
const {check}=require('./analyst.cjs')
const source=require('./scenario/pair.json'), base=require('./local.json')
const stamp='2026-12-15T12:10:08Z', target=base.contract, manager=base.accounts[0]
const abi=new E.Interface(require('./artifact.json').abi)
const work='pair-work', before=base.states.final, chain=1337
A.equal(target,'0xe78A0F7E598Cc8b0Bb87894B0F60dD2a88d6a8Ab')
A.equal(manager,'0x90f8bf6a479f320ead074411a4b0e7944ea8c9c1')
A.deepEqual(before,{balances:[150,250,200,150],supply:750,booked:50,free:200})
A.equal(source.length,2)
A.equal(new Set(source.map(x=>x.order)).size,2)
function get(id) {
 const s=source.find(x=>x.order===id)
 A.ok(s && /^K1-[0-9]{2}$/.test(id),'unknown order')
 const units=check(s,id,stamp,before.supply+before.booked)
 // Evidence is the exact UTF-8 output of JSON.stringify for this single parsed record.
 const digest=E.keccak256(E.toUtf8Bytes(JSON.stringify(s)))
 return {s,units,digest}
}
function proposal(id,n) {
 const {s,units,digest}=get(id)
 A.equal(n,units,'unfunded quantity')
 const args=[E.id(id),manager,n,Date.parse(s.asOf)/1000,digest]
 const intent=E.keccak256(E.AbiCoder.defaultAbiCoder().encode(
   ['uint256','address','bytes4','bytes32','address','uint256','uint256','bytes32'],
   [chain,target,abi.getFunction('issue').selector,...args]))
 return {chain,target,method:'issue',args,intent}
}
function record(op,id,units,reason) {
 const {digest}=get(id)
 A.ok(['hold','propose'].includes(op) && reason.length>=18 && reason.length<=220,'reason required')
 const row={op,id,reason,digest}
 if(op==='propose')row.proposal=proposal(id,units)
 fs.mkdirSync(work,{recursive:true})
 fs.writeFileSync(work+'/'+id+'.json',JSON.stringify(row,null,2)+'\n',{flag:'wx'})
 console.log(op.toUpperCase()+'   '+id+'   /   '+(row.proposal?(units/10)+' KCH  |  '+units+' raw units':'no proposal'))
 console.log(reason)
 console.log('Evidence   '+digest)
 if(row.proposal){
  console.log('Target     '+target+'   /   issue')
  console.log('Recipient  '+manager+'   /   manager')
  console.log('Intent     '+row.proposal.intent)
  console.log('STOP   Unsigned. Only the simulated manager may approve on chain 1337.')
 }else console.log('STOP   Referral recorded. No signing. No change to supply.')
}
function rows(){
 return source.map(s=>{
  const r=JSON.parse(fs.readFileSync(work+'/'+s.order+'.json'))
  A.equal(r.id,s.order);A.equal(r.digest,get(r.id).digest)
  A.ok(['hold','propose'].includes(r.op))
  if(r.op==='hold')A.ok(!Object.hasOwn(r,'proposal'))
  else A.deepEqual(r.proposal,proposal(r.id,get(r.id).units))
  return r
 })
}
function reconcile(){
 const r=JSON.parse(fs.readFileSync(work+'/result.json'))
 const choice=rows().find(x=>x.op==='propose')
 A.deepEqual(r.proposal,choice.proposal)
 const {intent,args}=r.proposal
 const event=(receipt,name)=>{
  A.equal(receipt.status,1);A.equal(receipt.to.toLowerCase(),target.toLowerCase())
  return receipt.logs.filter(l=>l.address.toLowerCase()===target.toLowerCase()).map(l=>abi.parseLog(l)).find(e=>e.name===name).args
 }
 A.deepEqual([...event(r.approval,'Approved')],[args[0],intent])
 A.deepEqual([...event(r.issue,'Issued')],[args[0],E.getAddress(manager),BigInt(args[2])])
 A.deepEqual([...event(r.issue,'Transfer')],[E.ZeroAddress,E.getAddress(manager),BigInt(args[2])])
 A.notEqual(r.approval.from,r.issue.from);A.equal(r.approval.from.toLowerCase(),manager)
 A.deepEqual(r.before,before);A.deepEqual(r.after,{balances:[230,250,200,150],supply:830,booked:50,free:120})
 A.deepEqual(r.approvalFlags,[false,true,false])
 A.equal(r.after.supply+r.after.booked+r.after.free,1000)
 console.log('Matched the unsigned tuple, approval digest and two local receipts.')
 console.log('Approval   '+r.approval.hash)
 console.log('Issue      '+r.issue.hash)
 console.log('Consent    false  >  true  >  false      |   separate relay account')
 console.log('KCH                 Supply    Converted    Free      M    B    C    D')
 console.log('Before                75          5         20      15   25   20   15')
 console.log('After                 83          5         12      23   25   20   15')
 console.log('Local check   83 + 5 + 12 = 100 h. Sepolia is unchanged.')
}
module.exports={get,proposal,rows,work,reconcile}
if(require.main===module){
 const [op,id,...rest]=process.argv.slice(2)
 if(op==='read'){
  console.log('Local alternatives   |   '+stamp+'   |   75 h outstanding + 5 h converted')
  for(const x of source){
   const {s,units}=get(x.order)
   console.log(s.order+'   '+s.asOf+'   '+s.source)
   console.log('GBP '+s.paidGBP+' / GBP '+s.price+' per h = '+units/10+' h    |    '+(s.hours-s.teaching-s.maintenance)+' h net ceiling    |    '+units+' units eligible')
   console.log(s.note)
  }
 }else if(op==='hold')record(op,id,null,rest.join(' '))
 else if(op==='propose')record(op,id,Number(rest[0]),rest.slice(1).join(' '))
 else if(op==='reconcile')reconcile()
 else throw Error('read | hold ID REASON | propose ID UNITS REASON | reconcile')
}
