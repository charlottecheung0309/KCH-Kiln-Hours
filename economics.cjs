'use strict'
// Illustrative, calculated in pence. There is no bank input.
const A=require('node:assert/strict')
const allocation=[20,25,20,15], price=1200,cycle=8,overhead=30000,labour=4000
const hours=allocation.reduce((a,b)=>a+b,0)
const demand=require('./evidence/issuance/order.json')
A.equal(hours*price,demand.paidGBP*100)
A.equal(price,demand.price*100)
const solo=allocation.reduce((n,x)=>n+Math.floor(x/cycle),0)
const pooled=Math.floor(hours/cycle)
A.deepEqual([solo,pooled],[8,10])
const scenarios=[0.5,0.75].map(duty=>{
 const kWh=15*cycle*duty
 const energy=Math.round(kWh*24.5)
 const contribution=price*cycle-labour-energy
 return {duty,kWh,energyPence:energy,contributionPence:contribution,breakEvenCycles:Math.ceil(overhead/contribution),
 profitTenCyclesPence:contribution*pooled-overhead,profitEightCyclesPence:contribution*solo-overhead}
})
A.deepEqual(scenarios.map(s=>s.profitTenCyclesPence),[11300,3950])
A.deepEqual(scenarios.map(s=>s.profitEightCyclesPence),[3040,-2840])
A.deepEqual(scenarios.map(s=>s.breakEvenCycles),[8,9])
const surplus=[[100,100,0],[100,90,0],[100,98,2],[80,100,0]].map(([fee,prob,gas])=>fee*prob-price*cycle-gas*100)
A.deepEqual(surplus,[400,-600,0,-1600])
console.log('Illustrative economics, pence:',JSON.stringify({solo,pooled,scenarios,surplus}))

// A full refund after all eight hours have been worked costs the whole sale price.
// The buyer's fee goes to a third party. The extra ledger cost is outside fixed costs.
const ledger=3000, cycles=pooled, paid=price*cycle, saleTotal=cycles*paid
const heavy=scenarios[1], sunk=overhead+cycles*(labour+heavy.energyPence)
const profit=(successes,extra)=>successes*paid-sunk-extra
A.deepEqual([profit(10,0),profit(10,ledger),profit(9,ledger)],[3950,950,-8650])
const required=(sunk+ledger)/saleTotal
A.equal(Math.round(required*10000),9901)
A.ok(profit(9.9,ledger)<0 && profit(9.902,ledger)>0)
const fee=200, outside=10000
const buyerSaving=(9*outside+paid)/10-paid-fee
A.equal(buyerSaving,160)
console.log('KCH | 75% power | ten attempted cycles | full refund on late failure')
console.log('Ten delivered, before ledger: GBP '+(profit(10,0)/100).toFixed(2))
console.log('Ten delivered, after ledger:  GBP '+(profit(10,ledger)/100).toFixed(2))
console.log('Nine delivered, after ledger: GBP '+(profit(9,ledger)/100).toFixed(2))
console.log('At 90% delivery, expected saving per buyer: GBP '+(buyerSaving/100).toFixed(2))
console.log('Expected supplier break-even: '+(sunk+ledger)/100+' / '+saleTotal/100+' = '+(100*required).toFixed(2)+'% (rounded).')

// DESNZ QEP 3.4.2, 2026 Q2. Rates below are hundredths of a penny.
// Use the report's one-decimal all-sector benchmark. Round energy at pool level.
const bands=require('./scenario/power.json')
const margins=bands.rates.map(({label,rate})=>{
 const profitPence=scenarios.map(({kWh})=>
   saleTotal-overhead-ledger-cycles*labour-Math.round(kWh*cycles*rate/100))
 return {label,profitPence}
})
A.deepEqual(margins.map(r=>r.profitPence),[[8300,950],[5846,-2731],[-16,-11524]])
const budget=saleTotal-overhead-ledger-cycles*labour
const ceiling=budget/(heavy.kWh*cycles)
const customerLimit=outside-fee
A.equal(ceiling.toFixed(2),'25.56')
const minPence=margins.map(r=>Math.ceil((saleTotal-r.profitPence[1])/cycles))
A.deepEqual(minPence,[9505,9874,10753])
A.deepEqual(minPence.map(n=>n<=customerLimit),[true,false,false])
console.log('Ten deliveries, including GBP 30 ledger | 50% and 75% load, GBP')
margins.forEach(r=>console.log(r.label,r.profitPence.map(n=>(n/100).toFixed(2)).join(' / ')))
console.log('75% load | tariff ceiling',ceiling.toFixed(2),'p/kWh. Buyer cap GBP',customerLimit/100)
console.log('Supplier minimum penny prices:',minPence.map(v=>(v/100).toFixed(2)).join(', '))
