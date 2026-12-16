'use strict'
// Replay recorded choices in an isolated working directory. No commands are executed from a log.
const A=require('node:assert/strict'),cp=require('node:child_process'),fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const log=require('./evidence/paired/log.json'), session=require('./evidence/paired/session.json')
const captured='./evidence/paired/'
const referred=require(captured+'K1-62.json'), prepared=require(captured+'K1-47.json')
const seq=[
 ['approval.cjs'],['ledger.cjs'],['booking.cjs'],['pair.cjs','read'],
 ['pair.cjs','hold','K1-62',referred.reason],['pair.cjs','propose','K1-47','80',prepared.reason],
 ['run.cjs','propose','800','--paired'],['pair.cjs','reconcile'],['stress.cjs']
]
const calls=session.events.filter(e=>e.type==='commandExecution')
A.equal(log.length,9);A.equal(calls.length,9)
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'kch-pair-'))
function run(argv) {
 const [file,...args]=argv
 return cp.spawnSync(process.execPath,[path.resolve(file),...args],{cwd:tmp,encoding:'utf8',timeout:60000})
}
try{
 fs.mkdirSync(path.join(tmp,'evidence','issuance'),{recursive:true})
 fs.copyFileSync('evidence/issuance/order.json',path.join(tmp,'evidence','issuance','order.json'))
 fs.copyFileSync('schedule.json',path.join(tmp,'schedule.json'))
 for(const [i,argv] of seq.entries()){
  const entry=log[i]
  A.deepEqual(entry.argv,['node',...argv]);A.equal(entry.exit,0)
  A.equal(calls[i].exitCode,0);A.ok(calls[i].output.text.includes(entry.stdout))
  A.ok(Date.parse(entry.utc)<=Date.parse(entry.end))
  if(i) A.ok(Date.parse(entry.utc)>Date.parse(log[i-1].end))
  const r=run(argv);A.equal(r.status,0,r.stderr)
  A.equal(r.stdout.replaceAll('\r\n','\n'),entry.stdout)
 }
 for(const f of ['K1-47.json','K1-62.json','result.json']){
  const actual=JSON.parse(fs.readFileSync(path.join(tmp,'pair-work',f)))
  A.deepEqual(actual,require(captured+f),f)
 }
 const double=run(['pair.cjs','propose','K1-62','80','Attempt to overwrite this held decision.'])
 A.notEqual(double.status,0);A.match(double.stderr,/EEXIST/)
 A.deepEqual(JSON.parse(fs.readFileSync(path.join(tmp,'pair-work','K1-62.json'))),referred)
 const result=require(captured+'result.json')
 A.equal(result.unusedHold,referred.id);A.equal(result.controls.length,6);A.equal(result.tests.length,7)
 console.log('Paired review: 9 captured outputs, both decision files and complete local receipts reproduced.')
 console.log('7 contract rejections + 6 off-chain refusals. A held record could not be overwritten.')
 console.log('Recorded analyst choices were supplied to replay. No new model decision or public transaction.')
}finally{fs.rmSync(tmp,{recursive:true,force:true})}
