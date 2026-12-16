'use strict'
// Offline content check against the Git blob identifiers retrieved at the baseline commit.
const fs=require('node:fs'),crypto=require('node:crypto'),A=require('node:assert/strict')
const {files,commit}=require('./evidence/baseline/manifest.json')
for(const [name,record] of Object.entries(files)){
 const data=fs.readFileSync(record.includedAs)
 const hash=crypto.createHash('sha1').update('blob '+data.length+'\x00').update(data).digest('hex')
 A.equal(hash,record.blob,name)
}
A.equal(Object.keys(files).length,34)
console.log('Baseline:',Object.keys(files).length,'Git blobs checked against saved IDs for',commit)
