'use strict'
const fs=require('node:fs'),A=require('node:assert/strict'),E=require('ethers')
const load=f=>JSON.parse(fs.readFileSync(f))
function input(utc){
 const raw=fs.readFileSync('scenario/g9.json'),d=JSON.parse(raw)
 const age=Date.parse(utc)-Date.parse(d.asOf)
 A(age>=0&&age<=86400000,'stale or future')
 A.deepEqual([d.member,d.kiln,d.units,d.source],['B','K1',80,'Simulated registrar and engineer'])
 A.deepEqual(d.slots.map(s=>s.slot),['G9A','G9B','G9C'])
 for(const s of d.slots) A(s.note.trim() && /^2027-01-\d\d$/.test(s.date))
 const page=load('evidence/independent/state12349462.json')
 const read=id=>Number(BigInt(page.find(r=>r.id===id).result))
 const before={balance:read(6),supply:read(1),consumed:read(2),free:1000-read(1)-read(2)}
 A.deepEqual(Object.values(before),[250,750,50,200])
 const base=load('local.json')
 A.equal(base.states.final.balances[1],before.balance)
 return {d,before,hash:E.keccak256(raw),holder:base.accounts[1],target:base.contract}
}
function intent(s,slot){
 const row=s.d.slots.find(v=>v.slot===slot)
 A(row && s.before.balance>=80,'slot or balance')
 return {chain:1337,target:s.target,holder:s.holder,method:'book',slot,booking:E.id('K1/'+row.date+'/B'),units:80,evidence:s.hash}
}
function check(s,decision){
 A.equal(decision.hash,s.hash)
 if(decision.action==='hold'){A.equal(decision.intent,null);return}
 A.equal(decision.action,'propose')
 A.deepEqual(decision.intent,intent(s,decision.intent.slot),'intent mismatch')
}
function command(argv,utc,out){
 const [action,slot,reason]=argv,s=input(utc)
 if(action==='read')return {asOf:s.d.asOf,block:12349462,rawTenths:s.before,slots:s.d.slots,hash:s.hash}
 const file=out+'/decision.json'
 if(action==='hold'||action==='propose'){
  const row={action,utc,hash:s.hash,reason:action==='hold'?slot:reason,intent:action==='hold'?null:intent(s,slot)}
  A(row.reason?.trim());fs.writeFileSync(file,JSON.stringify(row,null,2)+'\n',{flag:'wx'});return row
 }
 const decision=load(file);check(s,decision)
 if(action==='audit')return {digest:E.keccak256(fs.readFileSync(file)),authority:'none',status:decision.intent?'unsigned':'held'}
 A.equal(action,'reconcile')
 const r=load(out+'/receipt.json')
 A.deepEqual(r.intent,decision.intent);A.equal(r.status,1)
 A.deepEqual(r.before,s.before)
 A.deepEqual(r.after,{balance:170,supply:670,consumed:130,free:200})
 A.equal(r.event,'Booked')
 return {transaction:r.transactionHash,rawTenths:r.after,publicAction:false}
}
if(require.main===module){
 const argv=process.argv.slice(2),at=new Date().toISOString(),dir='g9-work'
 fs.mkdirSync(dir,{recursive:true})
 const result=command(argv,at,dir)
 const stdout=JSON.stringify(result,null,2)+'\n'
 fs.appendFileSync(dir+'/commands.jsonl',JSON.stringify({utc:at,argv:['node','lab/desk.cjs',...argv],exit:0,stdout})+'\n')
 process.stdout.write(stdout)
}
module.exports={input,intent,check,command}
