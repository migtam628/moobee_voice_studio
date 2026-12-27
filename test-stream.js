const assert=require('node:assert/strict')
global.AudioWorkletProcessor=class{constructor(){this.port={postMessage:m=>this.sent=m}}}
global.registerProcessor=(n,c)=>global[n]=c
require('./app/voice')
const w=new global['mb-ai']()
const send=data=>w.port.onmessage({data})
const block=()=>{const y=new Float32Array(128);w.process([[new Float32Array(128).fill(.75)]],[[y]]);return y}
assert.ok(block().every(v=>!v))
send({token:1,size:256})
assert.ok(block().every(v=>!v));block();assert.equal(w.sent.audio.length,256)
send({token:1,audio:new Float32Array(256).fill(.25)})
assert.ok(block().every(v=>v===.25))
send({token:2});send({token:1,audio:new Float32Array(256).fill(.25)})
assert.ok(block().every(v=>!v))
console.log('Silence, framing, playback, stale audio rejection OK')
