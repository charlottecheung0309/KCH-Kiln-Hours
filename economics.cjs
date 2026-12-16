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
