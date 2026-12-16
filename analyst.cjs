// Read-only tools. Case selection and the meaning of a note are left to the analyst.
'use strict'
const fs = require('node:fs')
const assert = require('node:assert/strict')
const E = require('ethers')
const manager = '0x39cC547E98fC5542449960961DA6b9bb27C34085'
const target = '0xc7F9aACDD2bcA7fDF4bDCb601016B69207be87D1'
const fixtures = {
  'COOP-1216': ['evidence/issuance/order.json',12346170,'2026-12-16T00:16:00Z'],
  'R2-INSPECTION': ['scenario/round2.json',12349462,'2026-12-16T12:30:00Z']
}
function inspect(id) {
  assert(Object.hasOwn(fixtures,id),'unknown case')
  const [file,block,at] = fixtures[id], bytes = fs.readFileSync(file)
  const s = JSON.parse(bytes), state = require('./evidence/independent/state'+block+'.json')
  const units = i => Number(BigInt(state.find(q=>q.id===i).result))
  const committed = units(1)+units(2)
  return {s,block,at,committed,digest:E.keccak256(bytes)}
}
function check(s,id,at,committed) {
  assert.deepEqual(Object.keys(s).sort(),['asOf','hours','maintenance','note','order','paidGBP','price','source','teaching'])
  assert.equal(s.order,id)
  assert.equal(s.source,'simulated kiln registrar')
  assert(typeof s.note==='string' && s.note.trim().length,'missing note')
  for (const k of ['hours','maintenance','teaching','paidGBP','price']) {
    assert(Number.isSafeInteger(s[k]) && s[k]>=0 && s[k]<=1000000,'invalid '+k)
  }
  assert(s.price>0 && s.paidGBP>0 && s.hours>=s.maintenance+s.teaching,'invalid money or calendar')
  assert(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(s.asOf),'timestamp')
  const stamp = Date.parse(s.asOf)
  assert(Number.isFinite(stamp) && new Date(stamp).toISOString()===s.asOf.replace('Z','.000Z'),'timestamp')
  const age=Date.parse(at)-stamp
  assert(age>=0 && age<=86400000,'stale or future evidence')
  assert.equal(s.paidGBP*10%s.price,0,'unsupported fraction')
  const paid=s.paidGBP*10/s.price
  const free=Math.min(1000,(s.hours-s.maintenance-s.teaching)*10)-committed
  const releasable=Math.floor(free/80)*80
  assert(paid>0 && paid%80===0 && paid<=800 && paid<=releasable,'escalate partial allocation')
  return paid
}
function proposal(id,n){
  const {s,at,committed,digest}=inspect(id)
  assert.equal(n,check(s,id,at,committed),'amount mismatch')
  const args=[E.id(id),manager,n,Date.parse(s.asOf)/1000,digest]
  const abi=new E.Interface(require('./artifact.json').abi)
  const intent=E.keccak256(E.AbiCoder.defaultAbiCoder().encode(
    ['uint256','address','bytes4','bytes32','address','uint256','uint256','bytes32'],
    [11155111,target,abi.getFunction('issue').selector,...args]))
  if(id==='COOP-1216'){
    const prior=require('./evidence/issuance/proposal.json')
    assert.equal(prior.target,target);assert.equal(prior.method,'issue');assert.equal(prior.chain,11155111)
    assert.deepEqual(args,prior.args)
  }
  return {chain:11155111,target,method:'issue',args,intent}
}
function cli([op,id,...rest]){
  if(op==='read'){
    for(const key of Object.keys(fixtures)){
      const {s,block,committed,at}=inspect(key)
      console.log(key,'|',s.asOf,'|',s.source)
      console.log('Review point',at,'| block',block,'| committed',committed/10,'h')
      console.log('Hours',s.hours,'less maintenance',s.maintenance,'and teaching',s.teaching)
      console.log('Payment GBP',s.paidGBP,'at GBP',s.price,'per hour')
      console.log(s.note+'\n')
    }
    return
  }
  if(op==='hold'){
    const view=inspect(id)
    assert(rest.join(' ').trim().length>=12,'explain referral')
    console.log('HOLD |',id,'| no issue proposed')
    console.log(rest.join(' '));console.log('Evidence',view.digest)
    console.log('No signing or transaction. Headroom stays at',(1000-view.committed)/10,'KCH.')
    return
  }
  if(op==='propose'){
    assert.equal(rest.length,1)
    const q=proposal(id,Number(rest[0]))
    console.log('PROPOSAL |',id,'|',q.args[2],'units |',q.args[2]/10,'KCH')
    console.log('Sepolia',q.chain,'|',q.method,'|',q.target)
    console.log('Recipient',q.args[1]);console.log('Dated',q.args[3])
    console.log('Request ',q.args[0]);console.log('Evidence',q.args[4]);console.log('Intent  ',q.intent)
    if(id==='COOP-1216') console.log('Exact match to archived proposal. Historical review only.')
    console.log('STOP | manager consent required. No signing or transaction.')
    return
  }
  if(op==='reconcile'){require('./approval.cjs');require('./verify.cjs');return}
  throw Error('Expected read, hold, propose or reconcile')
}
module.exports={inspect,check,proposal}
if(require.main===module) cli(process.argv.slice(2))
