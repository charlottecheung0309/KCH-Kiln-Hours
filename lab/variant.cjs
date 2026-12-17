'use strict'
// Compile a counterfactual in memory only. Keep Kiln.sol byte-identical to Sepolia.
// This is a small, exact-source patch for 0.8.28, not a migration.
const fs=require('node:fs'), A=require('node:assert/strict'),solc=require('solc')
module.exports=function variant(){
 let source=fs.readFileSync('Kiln.sol','utf8')
 const replace=(a,b)=>{A.equal(source.split(a).length,2,a);source=source.replace(a,b)}
 replace('contract Kiln is ERC20','contract LocalCapacity is ERC20')
 replace('mapping(bytes32 => bool) public approved;',`mapping(bytes32 => bool) public approved;
    mapping(address => mapping(bytes32 => bool)) public bookings;
    struct Lock { bytes32 intent; uint units; uint deadline; }
    mapping(bytes32 => Lock) public locks;
    uint public reserved;
    event Released(bytes32 indexed request, uint units);

    function release(bytes32 request) external {
        Lock memory old = locks[request];
        require(old.units != 0, "absent");
        require(msg.sender == manager || block.timestamp > old.deadline, "active");
        delete locks[request];
        delete approved[old.intent];
        reserved -= old.units;
        used[request] = true;
        emit Released(request, old.units);
    }`)
 replace('approved[intent] = true;',`require(locks[request].units == 0, "locked");
        require(totalSupply() + consumed + reserved + units <= capacity, "reserved");
        locks[request] = Lock(intent, units, dated + 86400);
        reserved += units;
        approved[intent] = true;`)
 replace('delete approved[intent];',`require(locks[request].intent == intent, "lock");
        reserved -= units;
        delete locks[request];
        delete approved[intent];`)
 replace('!used[booking]','!bookings[msg.sender][booking]')
 replace('used[booking] = true;', 'bookings[msg.sender][booking] = true;')
 const input={language:'Solidity',sources:{'LocalCapacity.sol':{content:source}},
   settings:{evmVersion:'shanghai',outputSelection:{'*':{'*':['abi','evm.bytecode.object']}}}}
 const out=JSON.parse(solc.compile(JSON.stringify(input),{import:p=>({contents:fs.readFileSync('node_modules/'+p.replace('contracts@5.2.0','contracts'),'utf8')})}))
 A.deepEqual((out.errors||[]).filter(e=>e.severity==='error'),[])
 const k=out.contracts['LocalCapacity.sol'].LocalCapacity
 return {source,abi:k.abi,bytecode:'0x'+k.evm.bytecode.object}
}
if(require.main===module)process.stdout.write(module.exports().source)
