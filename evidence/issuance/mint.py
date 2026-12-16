import json,subprocess
def rpc(q,f):
 json.dump(q,open(f+'Calls.json','w'))
 subprocess.run(['curl','-fsS','--max-time','15','https://ethereum-sepolia-rpc.publicnode.com','-H','Content-Type: application/json','--data-binary','@'+f+'Calls.json','-o',f+'Results.json'],check=True)
 return {x['id']:x.get('result') for x in json.load(open(f+'Results.json'))}
def call(i,m,p):return dict(id=i,jsonrpc='2.0',method=m,params=p)
q=[x for x in json.load(open('approvalCalls.json')) if x['id'] in [2,11]]
a=json.load(open('proposal.json'))
q+=[call(20,'eth_getTransactionByBlockNumberAndIndex',[hex(12346291),hex(99)]),call(21,'eth_call',[dict(to=a['target'],data='0x70a08231'+a['args'][1][2:].lower().zfill(64)),'latest'])]
r=rpc(q,'mint');print(r[2],r[11],r[21]);h=r[20]['hash'];print(h)
t=rpc([call(22,'eth_getTransactionReceipt',[h])],'receipt')[22];print(t['status'],[(l['topics'],l['data']) for l in t['logs'] if l['address']==a['target'].lower()])
