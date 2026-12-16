const E=require('ethers'),fs=require('fs'),c=require('./smart-contracts.json'),a=require('./addresses.json'),s=require('./order.json')
let i=new E.Interface(c.abi),n=Math.min(s.hours-s.maintenance-s.teaching,s.paidGBP/s.price)*10
let args=[E.id(s.order),a.creator_address_hash,n,Date.parse(s.asOf)/1000,E.keccak256(fs.readFileSync('order.json'))]
let methods=['manager','totalSupply','consumed','capacity','check','issue','used','decimals']
let req=methods.map((m,j)=>({jsonrpc:'2.0',id:j+1,method:'eth_call',params:[{to:a.hash,from:a.creator_address_hash,data:i.encodeFunctionData(m,j===4||j===5?args:j===6?[args[0]]:[])},'latest']}))
req.push({jsonrpc:'2.0',id:9,method:'eth_getTransactionReceipt',params:[a.creation_transaction_hash]})
fs.writeFileSync('calls.json',JSON.stringify(req))
fs.writeFileSync('proposal.json',JSON.stringify({chain:11155111,target:a.hash,method:'issue',args,methods,approval:'pending human wallet decision'},null,2))
console.log(args.join(','))
