'use strict'
const E=require('ethers'),A=require('node:assert/strict')
const contract=require('./evidence/issuance/proposal.json').target
const abi=new E.Interface(require('./artifact.json').abi)
const rows=require('./evidence/independent/transactions.json')
const all=require('./evidence/independent/network.json').find(r=>r.id===6).result
const batches=require('./evidence/independent/state-call-parameters.json')
// Distinct request blocks can return byte-identical results. Keep every block's request.
const pages=require('./evidence/independent/state-index.json')
A.deepEqual(Object.keys(pages),Object.keys(batches))
const response=block=>require('./evidence/independent/'+pages[block])
for(const [block,entry] of Object.entries(batches)){
 for(const [method,params] of entry.params){
  A.equal(method,'eth_call');A.equal(Number(params[1]),Number(block))
 }
 A.equal(response(block).length,entry.params.length)
}
A.deepEqual(response(12346196),response(12346170))
A.deepEqual(response(12349634),response(12349462))
const calc=new Map(), addresses=batches[12349462].actions.slice(4,8).map(a=>E.getAddress(a[1]))
A.equal(new Set(addresses).size,4)
let minted=0n,consumed=0n
console.log('Sepolia | historical reads in KCH | M = manager')
console.log('Block       Action               M    B    C    D  Supply  Burned  Free')
for(const [i,t] of rows.entries()){
 for(const log of all.filter(l=>l.transactionHash===t.hash)){
   A.equal(E.getAddress(log.address),contract)
   const ev=abi.parseLog(log)
   if(ev.name!=='Transfer') continue
   const [from,to,n]=ev.args
   if(from===E.ZeroAddress) minted+=n
   else calc.set(from,calc.get(from)-n)
   if(to===E.ZeroAddress) consumed+=n
   else calc.set(to,(calc.get(to)||0n)+n)
 }
 const balances=addresses.map(a=>calc.get(a)||0n)
 const amounts=[...balances,minted-consumed,consumed,1000n-minted]
 if(i>0){
   const batch=response(t.block)
   const result=id=>BigInt(batch.find(r=>r.id===id).result)
   A.deepEqual([5,6,7,8,1,2].map(result),amounts.slice(0,6))
 }
 console.log(t.block+'    '+t.action.padEnd(17)+amounts.map((n,j)=>String(Number(n)/10).padStart([5,5,5,5,8,8,6][j])).join(''))
}
A.equal(minted,800n);A.equal(consumed,50n)
A.equal([...calc.values()].filter(x=>x>0n).length,4)
console.log('Event reconstruction matches fixed-block calls after each action.')
