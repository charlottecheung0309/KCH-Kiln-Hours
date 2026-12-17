'use strict'
const A=require('node:assert/strict'),E=require('ethers')
const who=require('../evidence/issuance/proposal.json').args[1].toLowerCase()
const rpc=(key,id)=>require('../evidence/independent/'+key+'.json').find(row=>row.id===id).result
// Distinguish the user's reported wallet action from what the account proves.
const hc=require('../evidence/independent/manager-code.json')
const auth=rpc('txs',2).authorizationList[0]
A.equal(rpc('txs',2).type,'0x4')
A.equal(Number(auth.chainId),11155111)
A.equal(E.verifyAuthorization({address:auth.address,chainId:BigInt(auth.chainId),nonce:BigInt(auth.nonce)},
 {r:auth.r,s:auth.s,yParity:Number(auth.yParity)}).toLowerCase(),who)
A.equal(hc.queries.length,5); A.equal(hc.results.length,5)
for(const [i,block] of [12346195,12346196,12346243,12346291,12349462].entries()){
 const q=hc.queries[i],data=hc.results.find(x=>x.id===q.id)
 A.deepEqual([q.method,q.params[0].toLowerCase(),Number(q.params[1])],['eth_getCode',who,block])
 A.equal(data.result,i?'0xef0100'+auth.address.slice(2):'0x')
}
for (const i of [3,4,8]) A.equal(rpc('txs',i).type,'0x2')
console.log('EIP-7702 | manager authorisation recovered. No code at 12346195. Delegate persisted at four later samples.')
