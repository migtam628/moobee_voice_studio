// Test Electron main-process controller against a temporary echo worker.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict')
const {EventEmitter}=require('node:events')
const home=fs.mkdtempSync(path.join(os.tmpdir(),'mb-test-'))
const root=path.join(home,'Library/Application Support/MooBeeAI/v3')
const app=new EventEmitter();app.getPath=()=>home
const win={webContents:new EventEmitter()}
const Module=require('module'),orig=Module._load
Module._load=function(id,...args){return id==='electron'?{}:orig.call(this,id,...args)}
// Keep the real subprocess, pipes and cancellation portable across hosts.
const cp=require('node:child_process'),spawn=cp.spawn
cp.spawn=(program,args,opts)=>{
 assert.equal(program,path.join(root,'env-arm64/bin/python'))
 return spawn(process.execPath,['-e',`
 console.log(JSON.stringify({ready:true,size:9600}))
 require('node:readline').createInterface({input:process.stdin}).on('line',line=>{
  console.log(JSON.stringify({data:JSON.parse(line).data}))
 })
 `],opts)
}
let local
require('./app/local')(app,win,{handle:(_,fn)=>local=(cmd,a)=>fn(null,cmd,a)})
cp.spawn=spawn;Module._load=orig
fs.writeFileSync(path.join(root,'voices/test.pth'),'')
;(async()=>{
 const opts={rate:48000,pitch:0,name:'test.pth'}
 assert.ok((await local('start',{...opts,name:'../test.pth'})).error)
 assert.ok((await local('start',opts)).ready)
 const audio=new Float32Array(9600).fill(.25)
 assert.deepEqual((await local('block',{audio})).audio,audio)
 const prev=local('start',opts)
 await local('stop')
 assert.ok((await prev).error)
 console.log('Worker IPC, file selection and cancellation OK')
})().finally(()=>{app.emit('before-quit');fs.rmSync(home,{recursive:true})})
