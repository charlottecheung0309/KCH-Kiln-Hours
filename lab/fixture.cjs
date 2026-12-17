'use strict'
// Isolated in-memory replica, no node endpoint and no real signing material.
const E=require('ethers'),A=require('node:assert/strict'),fs=require('node:fs')
module.exports=async function fixture(artifact,run){
 const s=require('../schedule.json'), timestamp=Date.parse(s.asOf)/1000
 const provider=require('ganache').provider({logging:{quiet:true},wallet:{deterministic:true},
   chain:{chainId:1337,time:new Date((timestamp+600)*1000)},miner:{timestampIncrement:1}})
 try{
  const p=new E.BrowserProvider(provider); p.pollingInterval=15
  A.equal((await p.getNetwork()).chainId,1337n)
  const signers=await Promise.all([0,1,2,3].map(i=>p.getSigner(i)))
  const a=signers.map(s=>s.address)
  const c=await new E.ContractFactory(artifact.abi,artifact.bytecode,signers[0]).deploy()
  const tx=async t=>{const r=await(await t).wait();A.equal(r.status,1);return r}
  const B=c.connect(signers[1]),C=c.connect(signers[2])
  const first=[E.id(s.order),a[0],800,timestamp,E.keccak256(fs.readFileSync('schedule.json'))]
  await tx(c.deploymentTransaction());await tx(c.approveIssue(...first));await tx(B.issue(...first))
  for(let i=1;i<=3;i++)await tx(c.transfer(a[i],[0,250,200,150][i]))
  await tx(c.book(E.id('slot-01'),50))
  async function state(){
    const [balance,supply,consumed]=(await Promise.all([c.balanceOf(a[1]),c.totalSupply(),c.consumed()])).map(Number)
    A.equal((await Promise.all(a.map(w=>c.balanceOf(w)))).reduce((x,v)=>x+v,0n),BigInt(supply))
    return {balance,supply,consumed,free:1000-supply-consumed}
  }
  A.deepEqual(await state(),{balance:250,supply:750,consumed:50,free:200})
  return await run({p,c,a,B,C,tx,state,timestamp})
 }finally{await provider.disconnect()}
}
