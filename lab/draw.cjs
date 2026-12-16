'use strict'
const {randomInt,createHash}=require('node:crypto'),fs=require('node:fs')
const pick=xs=>xs[randomInt(xs.length)]
const ok=[
 'K1 passed its signed hot test. The subsequent suspension names K2 only.',
 'The engineer signed the K1 hot test after lifting the earlier K1 stop.',
 'The engineer signed the K1 hot test. A later repair recall covers only K2.'
]
const assigned=[
 'The registrar confirmed B alone. Only the teaching waiting list was cancelled.',
 'The registrar replaced the joint listing with an exclusive assignment to B.',
 'An exclusive allocation to B was countersigned. C withdrew from standby.'
]
const notes=[
 pick(ok)+' '+pick(assigned),
 pick(ok)+' '+pick(['B was offered sole use but the registrar has yet to countersign.','B was assigned the cycle. An amendment moves B to standby and confirms C.']),
 pick(['A signed delivery certificate covers K1. The signed hot test covers K2 only.','The engineer signed the K1 hot test but put K1 back on stop before firing.'])+' '+pick(assigned)
]
const slots=['G9A','G9B','G9C'].map((slot,i)=>({slot,date:'2027-01-'+[18,20,22][i],note:notes.splice(randomInt(notes.length),1)[0]}))
const record={asOf:new Date().toISOString(),source:'Simulated registrar and engineer',member:'B',kiln:'K1',units:80,slots}
const raw=JSON.stringify(record,null,2)+'\n'
fs.writeFileSync('scenario/g9.json',raw,{flag:'wx'})
console.log('Random draw SHA-256',createHash('sha256').update(raw).digest('hex'))
