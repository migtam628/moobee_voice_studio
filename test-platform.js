const assert=require('node:assert/strict'),profile=require('./app/platform')
for(const [os,send,rec,aux] of [
 ['linux','MooBee_Send','MooBee_Mic','Monitor of MooBee_Send'],
 ['darwin','BlackHole 2ch (Virtual)','BlackHole 2ch (Virtual)','BlackHole 16ch'],
 ['win32','CABLE Input (VB-Audio Virtual Cable)','CABLE Output (VB-Audio Virtual Cable)','CABLE-A Output']
]){
 const p=profile(os)
 const devices=[['default','audiooutput',send],['aux','audioinput',aux],['in','audioinput',rec],['usb','audioinput','USB Mic'],['hp','audiooutput','Headphones'],['out','audiooutput',send]].map(([deviceId,kind,label])=>({deviceId,kind,label}))
 assert.equal(p.choices(devices,'out').preferred,'out')
 assert.equal(p.choices(devices.slice(0,-1),'out').preferred,undefined)
 assert.equal(p.choices(devices,'mic').preferred,'usb')
 assert(!p.choices(devices,'mic').items.some(d=>d.deviceId==='in'))
 assert.deepEqual(p.choices(devices,'phones').items.map(d=>d.deviceId),['hp'])
 assert(p.input.test(rec))
 assert(!p.input.test(aux))
 assert.equal(p.keys,os==='darwin'?'⌘ ⌥ ':'Ctrl+Alt+')
 console.log(os,'routing OK')
}
