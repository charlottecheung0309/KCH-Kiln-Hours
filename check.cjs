global.ethers=require('ethers')
global.window=global;global.localStorage={};global.confirm=()=>true
global.ethereum=require('ganache').provider({chain:{chainId:11155111},logging:{quiet:true}})
global.fetch=async()=>({json:()=>require('./artifact.json')})
const msg={}
ethereum.request({method:'eth_accounts'}).then(acc=>{
global.document={querySelector:()=>msg,querySelectorAll:()=>[],getElementById:k=>({value:acc['xyz'.indexOf(k)+1]})}
eval(require('fs').readFileSync('desk.html','utf8').split('<script>')[1].split('</script>')[0]+
';(async()=>{for(let op of "connect deploy prepare approve issue send send send book".split(" ")){await step(op);if(!msg.textContent.startsWith("{")){console.log(op,msg.textContent);process.exit(1)}}const A=require("node:assert/strict");A.equal(log.latest.supply,"750");A.equal(log.latest.booked,"50");A.deepEqual(Object.values(log.latest.balances),["150","250","200","150"]);A.equal(log.history.length,7);console.log("Mock wallet: seven local receipts and four balances checked.");process.exit()})()')
})
