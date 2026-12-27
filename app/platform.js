// Shared between Chromium and the route tests. Match the two ends separately.
function audioProfile(os) {
 const mac=os==='darwin'
 const profiles={
  darwin:{send:'BlackHole 2ch',receive:'BlackHole 2ch',out:/BlackHole\s+2ch\b/i,input:/BlackHole\s+2ch\b/i,aux:/BlackHole\s+16ch\b/i,help:'Check Audio MIDI Setup.'},
  win32:{send:'CABLE Input',receive:'CABLE Output',out:/\bCABLE Input\b/i,input:/\bCABLE Output\b/i,aux:/\bCABLE-[AB] (Input|Output)\b/i,help:'Install VB-CABLE and check Windows Sound settings.'},
  linux:{send:'MooBee Send',receive:'MooBee Mic',out:/^MooBee[ _]Send\b/i,input:/^MooBee[ _]Mic\b/i,aux:/^Monitor of /i,help:'Run bash linux-audio.sh start, then refresh.'}
 }
 const p=profiles[os]
 if(!p)throw Error('Unsupported desktop platform')
 return {...p,keys:mac?'⌘ ⌥ ':'Ctrl+Alt+',choices(devices,id){
  const kind=id==='mic'?'audioinput':'audiooutput'
  const items=devices.filter(d=>d.kind===kind&&d.deviceId&&!['default','communications'].includes(d.deviceId))
   .filter(d=>id==='mic'?!p.input.test(d.label)&&!/^Monitor of MooBee[ _]Send/i.test(d.label):
     id==='phones'?!p.out.test(d.label)&&!p.aux.test(d.label):true)
  const preferred=items.find(d=>id==='out'?p.out.test(d.label):!p.aux.test(d.label))
  return {items,preferred:preferred?.deviceId}
 }}
}
if(typeof module!=='undefined')module.exports=audioProfile
