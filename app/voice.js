// Two overlapping variable-delay heads. Complementary raised cosine windows.
class Voice extends AudioWorkletProcessor {
 constructor(){
  super()
  this.buf=new Float32Array(16384)
  this.w=this.phase=this.mod=this.low=this.last=0
  this.p={pitch:0,tone:0,ring:0}
  this.port.onmessage=e=>this.p=e.data
 }
 read(t,span){
  const pos=this.w-2-t*span,i=Math.floor(pos),f=pos-i
  return this.buf[i&16383]*(1-f)+this.buf[(i+1)&16383]*f
 }
 process(inputs,outputs){
  const x=inputs[0][0],y=outputs[0][0],{pitch,tone,ring}=this.p
  const span=sampleRate*.042,step=(1-2**(pitch/12))/span
  const alpha=1-Math.exp(-2*Math.PI*1250/sampleRate)
  for(let i=0;i<y.length;i++){
   let v=x?x[i]:0
   this.buf[this.w]=v
   if(pitch){
    const a=this.phase,b=(a+.5)%1,g=.5-.5*Math.cos(2*Math.PI*a)
    v=g*this.read(a,span)+(1-g)*this.read(b,span)
    this.phase=(a+step+1)%1
   }
   this.w=(this.w+1)&16383
   this.low+=alpha*(v-this.low)
   v+=tone*.01*(v-1.4*this.low)
   if(ring){
    v*=.24+.76*Math.sin(this.mod*2*Math.PI)
    this.mod=(this.mod+ring/sampleRate)%1
   }
   y[i]=v
  }
  return true
 }
}
registerProcessor('mb-voice',Voice)

class AIStream extends AudioWorkletProcessor {
 constructor(){
  super()
  this.port.onmessage=({data:d})=>{
   if(d.audio){
    if(d.token===this.token&&this.queue.length<2)this.queue.push(d.audio)
   }else{
    this.token=d.token;this.queue=[];this.i=this.j=0
    this.buf=d.size?new Float32Array(d.size):null
   }
  }
 }
 process(inputs,outputs){
  const x=inputs[0][0],y=outputs[0][0]
  y.fill(0)
  if(!this.buf)return true
  for(let i=0;i<y.length;i++){
   this.buf[this.i++]=x?x[i]:0
   if(this.i===this.buf.length){
    this.port.postMessage({token:this.token,audio:this.buf})
    this.i=0
   }
   if(this.queue.length){
    y[i]=this.queue[0][this.j++]
    if(this.j===this.queue[0].length){this.queue.shift();this.j=0}
   }
  }
  return true
 }
}
registerProcessor('mb-ai',AIStream)
