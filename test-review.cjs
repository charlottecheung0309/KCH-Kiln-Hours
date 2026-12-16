'use strict'
const A=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process')
const {inspect,check,proposal}=require('./analyst.cjs')
const {s,at,committed}=inspect('R2-INSPECTION')
A.equal(check(s,s.order,at,committed),160) // Numeric eligibility only
A.throws(()=>check({...s,price:0},s.order,at,committed))
A.throws(()=>check({...s,asOf:'2026-02-30T00:00:00Z'},s.order,at,committed))
A.throws(()=>check({...s,note:''},s.order,at,committed))
A.throws(()=>check({...s,paidGBP:240},s.order,at,committed))
A.throws(()=>proposal('COOP-1216',790))
const events=require('./evidence/review/session-excerpt.json').events
const commands=events.filter(e=>e.type==='commandExecution' && e.exitCode===0)
A.deepEqual(commands.map(c=>require('./evidence/review/'+c.clip).argv[2]),['read','hold','propose','reconcile'])
for(const cmd of commands){
 const clip=require('./evidence/review/'+cmd.clip),argv=clip.argv
 A.equal(argv[0],'node'); A.equal(argv[1],'analyst.cjs')
 const output=cp.execFileSync(process.execPath,argv.slice(1),{encoding:'utf8'}).replaceAll('\r\n','\n')
 const expected=clip.terminalChunks.map(q=>q[2]).join('')
 A.equal(output,expected.replaceAll('\r\n','\n'))
 A.ok(cmd.output.text.startsWith(expected))
}
console.log('Four successful recorded tool outputs reproduced. The agent decision is held fixed.')
console.log('Round two is numerically eligible for 160 units. The analyst withheld it.')
