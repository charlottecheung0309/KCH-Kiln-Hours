const fs=require('fs'),E=require('ethers'),assert=require('assert'),k=require('./artifact.json')
if(process.argv[2]=='inspect'){
 const r=require('./local.json')
 console.log(r.states,r.tests,r.proposal,r.approved)
 process.exit()
}
const s=require('./schedule.json'), time=Date.parse(s.asOf)/1000
const save=r=>fs.writeFileSync('local.json',JSON.stringify(r,(_,v)=>typeof v=='bigint'?String(v):v,2))
async function run(){
 const n=Number(process.argv[3])
 assert(process.argv[2]=='propose' && n===Math.min(s.hours-s.maintenance-s.teaching,s.paidGBP/s.price)*10 && n===800)
 const g=require('ganache').provider({logging:{quiet:true},wallet:{deterministic:true},chain:{chainId:1337,time:new Date((time+600)*1000)},miner:{timestampIncrement:1}})
 const p=new E.BrowserProvider(g);p.pollingInterval=25
 const w=await p.getSigner(),a=(await p.send('eth_accounts',[])).slice(0,4)
 const c=await new E.ContractFactory(k.abi,k.bytecode,w).deploy()
 const r={network:'local Ganache 1337',contract:c.target,accounts:a,receipts:{},states:{},tests:[]}
 async function tx(tag,t){let receipt=await(await t).wait();assert.equal(receipt.status,1);r.receipts[tag]=receipt}
 await tx('deploy',c.deploymentTransaction())
 async function state(tag){
 const balances=await Promise.all(a.map(async x=>Number(await c.balanceOf(x))))
 const supply=Number(await c.totalSupply()),booked=Number(await c.consumed())
 assert.equal(balances.reduce((x,y)=>x+y),supply)
 assert(supply+booked<=1000)
 r.states[tag]={balances,supply,booked,free:1000-supply-booked}
 }
 const args=[E.id(s.order),a[0],n,time,E.keccak256(fs.readFileSync('schedule.json'))]
 const intent=await c.check(...args)
 r.proposal={chain:1337,target:c.target,method:'issue',args,intent}
 await state('before')
 async function reject(name,expected,call){
 let actual
 try{await call()}catch(e){actual=e.reason}
 assert.equal(actual,expected);r.tests.push({name,expected,actual})
 }
 await reject('no consent','approval',()=>c.issue.staticCall(...args))
 const other=c.connect(await p.getSigner(1))
 await reject('wrong signer','manager',()=>other.approveIssue.staticCall(...args))
 await reject('old schedule','date',()=>c.check(args[0],a[0],n,time-90000,args[4]))
 await state('rejected')
 await tx('simulatedManager',c.approveIssue(...args))
 assert(await c.approved(intent));r.approved=intent
 await reject('changed amount','approval',()=>c.issue.staticCall(args[0],a[0],790,time,args[4]))
 await tx('issue',other.issue(...args))
 await state('issued')
 await reject('repeat','request',()=>c.issue.staticCall(...args))
 for(let i=1;i<4;i++){await tx('sale'+i,c.transfer(a[i],[0,250,200,150][i]));await state('sale'+i)}
 await tx('book',c.book(E.id('slot-01'),50));await state('final')
 await reject('resell spent time','capacity',()=>c.check(E.id('new'),a[0],250,time,args[4]))
 assert.deepEqual(r.states.final.balances,[150,250,200,150])
 save(r);console.log('local.json written');
 if(process.argv.includes('--paired')) await require('./simulate-manager.cjs')(c,p,a,other)
 else if(process.argv.includes('--extended')) await require('./boundary.cjs')(c,p,a,other)
 await g.disconnect()
}
run().catch(e=>{console.error(e);process.exit(1)})
