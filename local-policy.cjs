'use strict'
// Additional control in the simulated manager's desk. Never represented as part of Kiln.sol.
const A=require('node:assert/strict'), E=require('ethers')
const {proposal,get}=require('./pair.cjs')
function screen(r,q,now) {
 A.equal(r.kiln,'K1');A.equal(r.slot,'G7')
 A.ok(r.operatingTest===true && r.exclusiveBooking===true && r.bankCleared===true,'release incomplete')
 A.equal(E.id(r.order),q.args[0],'unreleased order')
 const {s,units}=get(r.order)
 A.equal(s.asOf,r.asOf,'dated record mismatch')
 A.equal(s.paidGBP,r.amountGBP,'cash mismatch')
 A.equal(units,r.capacityUnits,'quantity mismatch')
 A.deepEqual(q,proposal(r.order,r.capacityUnits),'intent mismatch')
 A.ok(now>=q.args[3] && now-q.args[3]<=86400,'stale release')
}
function tests(r,q,now,other){
 const runs=[]
 function deny(change,reg,prop,at,reason){
  let observed='accepted'
  try{screen(reg,prop,at)}catch(e){observed=e.message.split('\n')[0]}
  A.equal(observed,reason,change); runs.push({change,expected:reason,observed})
 }
 screen(r,q,now)
 deny('Other order with equal funding',r,proposal(other,80),now,'unreleased order')
 deny('Sign-off missing',{...r,operatingTest:false},q,now,'release incomplete')
 deny('Provisional slot',{...r,exclusiveBooking:false},q,now,'release incomplete')
 deny('Partial payment',{...r,amountGBP:95},q,now,'cash mismatch')
 deny('Different chain',r,{...q,chain:11155111},now,'intent mismatch')
 deny('Stale register',r,q,q.args[3]+86401,'stale release')
 return runs
}
module.exports={screen,tests}
