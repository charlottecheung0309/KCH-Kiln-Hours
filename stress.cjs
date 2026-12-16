'use strict'
// All amounts in pence. A refund can fall before a firing or after all costs are sunk.
const A=require('node:assert/strict')
const price=9600, fixed=30000, gross=10*price
const results=[1470,2205].map(power=>{
 const variable=power+4000, contribution=price-variable
 const delivered=10*contribution-fixed
 const early=8*contribution-fixed, late=delivered-2*price
 A.equal(early-late,2*variable)
 return {power,contribution,delivered,early,late}
})
A.deepEqual(results.map(r=>[r.delivered,r.early,r.late]),[[11300,3040,-7900],[3950,-2840,-15250]])
A.equal(gross,96000)
const buffer=2*price, fee=200, value=10000, extra=3000, wage=2000
const surplus=(prob,recovery)=>prob*value/100+(100-prob)*recovery/100-price-fee
A.equal(surplus(98,0),0);A.equal(surplus(90,0),-800);A.equal(surplus(90,price),160)
const minutes=extra*60/wage
A.equal(minutes,90)
console.log('Illustrative pool   |   10 sales at GBP 96   |   2 refunds = GBP '+buffer/100)
console.log('Power use            All served        Early refund        Late refund')
for(const [i,r] of results.entries())console.log([['50%','75%'][i].padEnd(20),...[r.delivered,r.early,r.late].map(x=>(x/100).toFixed(2).padEnd(19))].join(' '))
console.log('Early: avoid variable costs. Late: labour and energy already spent.')
console.log('A ring-fenced GBP 192 covers two refunds, not the full GBP 960 claim.')
console.log('GBP 30 extra ledger cost at GBP 20 per hour needs 90 minutes saved.')
console.log('At 90% delivery and GBP 2 fee, full recovery changes -8 to +1.60 GBP.')
