'use strict'
// Offline verification of the archived, independently retrieved Sepolia responses.
const A=require('node:assert/strict'),E=require('ethers')
const abi=new E.Interface(require('./artifact.json').abi)
const q=require('./analyst.cjs').proposal('COOP-1216',800)
const {target,args,intent}=q,who=args[1].toLowerCase(),token=target.toLowerCase()
const read=(name,id)=>require('./evidence/'+name+'.json').find(x=>x.id===id)
const rpc=(n,id)=>read('independent/'+n,id).result
const prior=(f,id)=>read('issuance/'+f,id).result
const list=require('./evidence/independent/transactions.json')
const saved=[prior('results',9),require('./failed.json').result,prior('approvalResults',12),prior('receiptResults',22),
  ...[0,1,2,3].map(i=>read('distribution/receipts',i).result)]
const router=new E.Interface(['function redeemDelegations(bytes[],bytes32[],bytes[])'])
const outer='0xdb9b1e94b5b69df7e401ddbede43491141047db3'
const logs=[]
A.equal(BigInt(rpc('network',1)),11155111n)
A.equal(rpc('network',4),'0x')
A.equal(rpc('network',5),rpc('network',3))
A.equal(rpc('txs',1).input,require('./artifact.json').bytecode)
A.equal(rpc('receipts',1).contractAddress,token)
A.equal(E.getCreateAddress({from:who,nonce:rpc('txs',1).nonce}),target)
for(let i=0;i<8;i++){
 const t=rpc('txs',i+1),r=rpc('receipts',i+1)
 A.deepEqual(r,saved[i]); A.equal(r.transactionHash,list[i].hash)
 A.equal(t.hash,r.transactionHash); A.equal(t.from,who); A.equal(t.from,r.from)
 A.equal(t.to,r.to); A.equal(r.blockHash,t.blockHash); A.equal(Number(r.blockNumber),list[i].block)
 A.equal(r.status,i===1?'0x0':'0x1')
 if([1,2,3,7].includes(i)){
   A.equal(t.to,outer)
   const [,modes,payload]=router.decodeFunctionData('redeemDelegations',t.input)
   A.equal(modes.length,1); A.equal(modes[0],E.ZeroHash); A.equal(payload.length,1)
   const payloadData=i===7?abi.encodeFunctionData('book',[E.id('slot-01'),50]):
     abi.encodeFunctionData(i===3?'issue':'approveIssue',args)
   A.equal(payload[0],E.solidityPacked(['address','uint256','bytes'],[target,0,payloadData]))
 } else if(i>0) A.equal(t.to,token)
 logs.push(...r.logs.filter(l=>l.address===token))
}
A.deepEqual(logs,rpc('network',6))
A.equal(saved[1].transactionHash,'0xc10ec15088a2325cf3f2cc69267b4d835f382d4fbabd979ddb261826ffbe913f')
A.equal(saved[1].logs.length,0)
const fail=require('./evidence/independent/inner1.json').items.find(x=>x.to.hash===target)
A.equal(fail.transaction_hash,saved[1].transactionHash); A.equal(fail.success,false)
A.equal(fail.error,'Out of gas')
const events=logs.map(l=>abi.parseLog(l))
A.deepEqual(events.map(e=>e.name),['Approved','Transfer','Issued','Transfer','Transfer','Transfer','Transfer','Booked'])
A.deepEqual([...events[0].args],[args[0],intent])
A.deepEqual([...events[1].args],[E.ZeroAddress,args[1],800n])
A.deepEqual([...events[2].args],[args[0],args[1],800n])
A.equal(prior('results',5),intent)
A.match(read('issuance/results',6).error.message,/approval/)
A.equal(BigInt(prior('approvalResults',11)),1n)
A.equal(BigInt(prior('mintResults',11)),0n)
A.equal(BigInt(prior('mintResults',2)),800n)
const batches=require('./evidence/independent/state-call-parameters.json')
for (const [b,supply,flag,spent,verdict] of [[12346170,0,0,0,'approval'],[12346243,0,1,0,'OK'],[12346291,800,0,1,'request']]){
 const file='state'+b
 A.deepEqual([1,3,4].map(id=>Number(rpc(file,id))),[supply,flag,spent])
 const p=batches[b].params[9]
 A.equal(p[0],'eth_call');A.equal(p[1][0].data,abi.encodeFunctionData('issue',args))
 A.equal(Number(p[1][1]),b); A.equal(E.getAddress(p[1][0].to),target)
 const response=read('independent/'+file,10)
 if(verdict==='OK')A.equal(response.result,'0x')
 else A.equal(response.error.message,'execution reverted: '+verdict)
}
console.log('Sepolia archive  |  8 receipts agree, 8 KCH events, exact deployed input')
console.log('12,346,170  |  issue simulation rejected: approval')
console.log('12,346,196  |  separate mined failure: inner call out of gas')
console.log('12,346,243  |  manager approval, zero supply, issue simulation succeeds')
console.log('12,346,291  |  800 units minted, approval spent, repeat rejected: request')
console.log('Approved intent',intent)
