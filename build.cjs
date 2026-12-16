const fs=require('fs'),solc=require('solc')
const out=JSON.parse(solc.compile(JSON.stringify({language:'Solidity',sources:{'Kiln.sol':{content:fs.readFileSync('Kiln.sol','utf8')}},settings:{evmVersion:'shanghai',outputSelection:{'*':{'*':['abi','evm.bytecode.object','evm.deployedBytecode.object']}}}}),{import:p=>({contents:fs.readFileSync('node_modules/'+p.replace('contracts@5.2.0','contracts'),'utf8')})}))
if(!out.contracts)throw Error(JSON.stringify(out.errors))
const k=out.contracts['Kiln.sol'].Kiln
fs.writeFileSync('artifact.json',JSON.stringify({abi:k.abi,bytecode:'0x'+k.evm.bytecode.object,compiler:solc.version()}))
