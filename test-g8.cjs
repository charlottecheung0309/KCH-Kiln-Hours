'use strict'
// Replay only the three documented local actions. Never evaluate shell text from the archive.
const A=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path')
const review=require('./g8.cjs'),r=require('./evidence/g8.json')
const root=process.cwd(),dir=fs.mkdtempSync(path.join(os.tmpdir(),'kch-g8-'))
const log=console.log
try{
  fs.mkdirSync(path.join(dir,'scenario'))
  fs.copyFileSync('scenario/g8.json',path.join(dir,'scenario/g8.json'))
  process.chdir(dir)
  const src=review.inspect(),x=r.decision
  A.equal(r.supervisor.disposition,'maintain hold')
  A.equal(src.digest,x.digest);A.equal(x.op,'hold')
  A.ok(Date.parse(src.s.asOf)<=Date.parse(r.commitUTC))
  const events=r.events.filter(e=>e.type==='commandExecution')
  const sequence=[['read'],['hold',x.reason],['audit']]
  A.equal(events.length,sequence.length)
  for(const [i,e] of events.entries()){
    A.deepEqual(e.argv,['node','g8.cjs',...sequence[i]])
    A.ok(Date.parse(e.utc)>Date.parse(i?events[i-1].end:r.commitUTC))
    A.ok(Date.parse(e.utc)<=Date.parse(e.end))
    A.equal(e.exit,0);A.equal(e.stderr,'')
    if(i===1)A.ok(x.at>=e.utc&&x.at<=e.end)
    const lines=[]
    console.log=(...a)=>lines.push(a.join(' '))
    review.run(sequence[i],i===1?x.at:e.utc)
    console.log=log
    A.equal(lines.join('\n')+'\n',e.stdout)
  }
  const row=()=>JSON.parse(fs.readFileSync('g8-decision.json'))
  A.deepEqual(row(),x)
  const attempt=['propose','80','Control test for a second recommendation']
  A.throws(()=>review.run(attempt,x.at),{code:'EEXIST'})
  A.throws(()=>review.decision('propose',79,x.reason,x.at),{code:'ERR_ASSERTION',actual:79,expected:80})
  A.throws(()=>review.decision('hold',null,x.reason,new Date(Date.parse(src.s.asOf)+86401000).toISOString()),/stale/)
  fs.writeFileSync('scenario/g8.json',JSON.stringify({...src.s,note:'Changed after the decision'}))
  A.throws(()=>review.run(['audit'],x.at),{code:'ERR_ASSERTION'})
  A.deepEqual(row(),x)
  log('G8 replay matched all three outputs and the recorded hold. Overwrite, changed amount, stale input and altered evidence refused.')
  log('Fixed decision replay only. No new model choice or authorisation.')
}finally{console.log=log;process.chdir(root);fs.rmSync(dir,{recursive:true,force:true})}
