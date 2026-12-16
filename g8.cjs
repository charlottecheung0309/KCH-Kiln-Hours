'use strict'
// Advisory only. No provider, wallet, signing or network call.
const A=require('node:assert/strict'), fs=require('node:fs'), E=require('ethers')
const {randomInt}=require('node:crypto'),{check}=require('./analyst.cjs')
const {chain,target,args}=require('./evidence/issuance/proposal.json')
const src='scenario/g8.json', out='g8-decision.json'
const write=(path,data)=>fs.writeFileSync(path,JSON.stringify(data,null,2)+'\n',{flag:'wx'})
function draw(){
  const pick=a=>a[randomInt(a.length)]
  const engineering=pick([
    'K1 passed the signed hot test. A subsequent suspension applies to K2 only.',
    'The hot test sheet for K1 is signed. A correction limits the result to K2.',
    'The earlier K1 stop notice was lifted by a signed hot test before G8.',
    'K1 passed its hot test, but the engineer suspended use again before G8.'
  ])
  const registrar=pick([
    'G8 is reserved exclusively for this group. Only the G9 waiting list was cancelled.',
    'This group received G8. A later correction assigns G8 to the teaching team.',
    'The registrar replaced the provisional entry with exclusive G8 allocation to this group.',
    'G8 was offered to this group. Its exclusive allocation still awaits countersignature.'
  ])
  const asOf=new Date().toISOString().replace(/\.\d{3}Z$/,'Z')
  const x={asOf,source:'simulated kiln registrar',hours:130,maintenance:10,teaching:20,paidGBP:96,price:12,order:'K1-G8',
    note:'Payment cleared. '+engineering+' '+registrar}
  write(src,x)
  console.log('Draw saved without a decision. Keccak256',E.keccak256(fs.readFileSync(src)))
}
function inspect(){
  const raw=fs.readFileSync(src),s=JSON.parse(raw)
  const batch=require('./evidence/independent/state12349462.json')
  const get=id=>Number(BigInt(batch.find(v=>v.id===id).result))
  const state=[get(1),get(2),1000-get(1)-get(2)]
  A.deepEqual(state,[750,50,200])
  A.equal(chain,11155111)
  A.equal(E.getAddress(target),'0xc7F9aACDD2bcA7fDF4bDCb601016B69207be87D1')
  A.equal(E.getAddress(args[1]),'0x39cC547E98fC5542449960961DA6b9bb27C34085')
  A.equal(s.price,12);A.equal(s.paidGBP,96)
  return {s,state,digest:E.keccak256(raw)}
}
function decision(op,n,reason,at){
  const {s,state,digest}=inspect()
  const units=check(s,'K1-G8',at,state[0]+state[1])
  A.ok(['hold','propose'].includes(op));A.ok(reason.length>=24&&reason.length<=360)
  const row={op,at,order:s.order,digest,reason,state}
  if(op==='propose'){
    A.equal(n,units)
    const payload=[E.id(s.order),args[1],n,Date.parse(s.asOf)/1000,digest]
    const selector=new E.Interface(require('./artifact.json').abi).getFunction('issue').selector
    const intent=E.keccak256(E.AbiCoder.defaultAbiCoder().encode(
      ['uint256','address','bytes4','bytes32','address','uint256','uint256','bytes32'],
      [chain,target,selector,...payload]))
    row.unsigned={chain,target,method:'issue',args:payload,intent}
  }else A.equal(n,null)
  return row
}
function run(argv,at){
  const [op,...rest]=argv
  if(op==='draw'){A.equal(rest.length,0);return draw()}
  const {s,state,digest}=inspect()
  if(op==='read'){
    const n=check(s,'K1-G8',at,state[0]+state[1])
    console.log(s.order,'|',s.asOf,'|',s.source)
    console.log('GBP',s.paidGBP,'at GBP',s.price,'per hour |',n,'raw units numerically eligible')
    console.log(s.note)
    console.log('Input',digest)
  }else if(op==='audit'){
    const row=JSON.parse(fs.readFileSync(out))
    A.deepEqual(row,decision(row.op,row.unsigned?.args[2]??null,row.reason,row.at))
    A.equal(digest,row.digest)
    console.log('Evidence and decision match |',row.op,'| unsigned proposals',Number(!!row.unsigned))
    console.log('Fixed block 12349462 | circulating, converted, free (KCH)',state.map(x=>x/10).join(' / '))
    console.log('Archive only. No approval, signing or transmission.')
  }else{
    const n=op==='propose'?Number(rest.shift()):null
    const row=decision(op,n,rest.join(' '),at)
    write(out,row)
    console.log(op.toUpperCase(),s.order,'|',row.reason)
    console.log(row.unsigned?'Unsigned intent '+row.unsigned.intent:'No instruction prepared. Obtain new evidence.')
  }
}
module.exports={run,decision,inspect}
if(require.main===module)run(process.argv.slice(2),new Date().toISOString())
