const $=id=>document.getElementById(id),say=s=>{ $('msg').textContent=s;if($('sounds').open)$('clipmsg').textContent=s }
const os=window.studio?.os||'darwin', profile=audioProfile(os)
const mlx=window.studio?.mlx??true
$('checkBH').textContent='Test '+profile.send
say('Refresh devices and choose '+profile.send+' for Discord.')
if(os!=='darwin'){
 $('hint').textContent=$('hint').textContent.replaceAll('⌘ ⌥ ',profile.keys)
 if(os==='linux')$('hint').textContent=$('hint').textContent.replace('Closing keeps audio running','Close to quit')
 $('externalRoute').textContent='Start a compatible VCClient on port 18888. Send its output to a second virtual cable. Choose the recording end of that cable as Source, select Clean and send to '+profile.send+'.'
}
if(!mlx){
 $('aiTitle').textContent='External AI voices'
 $('localNote').textContent='Local MLX requires Apple Silicon. Use an external converter or choose a built-in effect.'
 $('shift').parentElement.hidden=true
 $('shift').parentElement.style.display='none'
 for(const id of ['formats','import','folder','rescan'])$(id).hidden=true
 $('externalRoute').parentElement.open=true
}
const library=[
 ['Clean','Natural',0,0,0],['Feminine','Natural',4,33,0],['Masculine','Natural',-4,-27,0],
 ['Bass','Deep',-7,-52,0],['Robot','Sci-fi',0,18,72],['Demon','Deep',-9,-25,29],
 ['Alien','Sci-fi',6,42,121],['Radio','Radio',0,55,0],['Chipmunk','Cartoon',10,23,0],
 ['Narrator','Deep',-2,-18,0],['Pixie','Cartoon',7,47,0],['Cyborg','Sci-fi',-3,32,94],
 ['Dispatch','Radio',2,25,7],['Titan','Deep',-12,-35,0],['Helium','Cartoon',12,50,0],
 ['Submarine','Radio',-5,-22,13],['Sunrise','Natural',2,26,0],['Android','Sci-fi',3,0,48],
 ['Phantom','Deep',-6,-40,8],['Arcade','Cartoon',8,60,39],['Drone','Sci-fi',-1,8,150],
 ['Pilot','Radio',-2,48,0],['Velvet','Natural',-1,-33,0],['Glitch','Sci-fi',5,14,173]
].map(([name,cat,pitch,tone,ring],id)=>({name,cat,id,pitch,tone,ring,band:cat==='Radio',gain:100}))
const defaults=()=>({bank:structuredClone(library),slots:[0,1,2,3,4,5,6,7,8],active:0,accent:'#f9c667',next:library.length})
let prefs=defaults(),active=0,last=0,cursor=0,tab='All',session=null,busy=false,muted=false,revision=0
const clips=new Set(),get=id=>prefs.bank.find(v=>v.id===id)
function button(parent,label,fn){
 const b=document.createElement('button');b.textContent=label;b.onclick=fn;$(parent).append(b);return b
}
function save(){
 prefs.active=active
 if(window.studio)studio.save(prefs).catch(()=>say('Cannot save settings.'))
 else localStorage.mb=JSON.stringify(prefs)
}
const labels=library.map(v=>v.name).concat(['Waveform','Studio F','Studio M','Digital','Lilac','Amber','Emerald','Indigo','Storyteller','Violet'])
const photos={}
function automatic(v){
 if(v.id>=0&&v.id<library.length)return v.id
 const name=(v.name+' '+(v.model||'')).toLowerCase().replace(/[_.-]+/g,' ')
 const match=library.find(x=>new RegExp('\\b'+x.name.toLowerCase()+'\\b').test(name))
 if(match)return match.id
 const tags=[[5,'devil|monster|evil'],[6,'extraterrestrial|martian'],[18,'ghost|spirit|shadow'],[10,'fairy|elf'],[7,'broadcast|walkie'],[3,'deep|subwoofer'],[4,'bot|mechanical'],[9,'story|announcer'],[12,'operator|dispatcher'],[19,'game|gamer'],[23,'distortion|static']]
 for(const [id,tag] of tags)if(new RegExp('\\b('+tag+')\\b').test(name))return id
 if(/\b(vctk f|fp\d+|female|woman|girl|lady|soprano)\b/.test(name))return v.shift===9?28:v.shift===5?29:v.shift<0?30:25
 if(/\b(vctk m|mp\d+|male|man|guy|tenor|baritone)\b/.test(name))return v.shift===-9?33:v.shift===-5?32:v.shift>0?31:26
 if(v.model)return 27
 return Number.isInteger(v.parentArt)?v.parentArt:24
}
function artIndex(v){return Number.isInteger(v.icon)&&labels[v.icon]?v.icon:automatic(v)}
function tile(i){
 const ai=i>=25,j=ai?i-25:i,n=ai?3:5
 const x=j%n,y=Math.floor(j/n)
 const [left,top,w,h]=rects[i]||[x/n,y/n,1/n,1/n]
 return '<span aria-hidden="true" class="avatar '+(ai?'people':'effects')+'" style="background-size:'+100/w+'% '+100/h+'%;background-position:'+100*left/(1-w)+'% '+100*top/(1-h)+'%"></span>'
}
const rects=labels.map((_,i)=>{const ai=i>=25,k=ai?i-25:i,n=ai?3:5,x=(ai?[89,262,434]:[53,158,261,365,469])[k%n],y=(ai?[89,261,436]:[55,160,264,367,470])[Math.floor(k/n)],r=ai?81:51;return [(x-r)/525,(y-r)/525,r*2/525,r*2/525]})
function avatar(id){
 const v=get(id)
 if(v.photo&&/^data:image\/webp;base64,[a-zA-Z0-9+/=]+$/.test(photos[id]))return '<img class="avatar" alt="" src="'+photos[id]+'">'
 return tile(artIndex(v))
}
let editing
function picker(){
 editing=active
 const v=get(editing)
 $('targetName').textContent=v.name
 $('iconError').textContent=''
 $('choices').replaceChildren()
 labels.forEach((name,i)=>{
  const b=button('choices',name,()=>setIcon(i))
  b.insertAdjacentHTML('afterbegin',tile(i));b.title=name
  b.classList.toggle('picked',!v.photo&&artIndex(v)===i)
 })
 $('icons').showModal()
}
function setIcon(i){
 const v=get(editing)
 if(!v)return
 delete v.photo
 if(i===null)delete v.icon
 else v.icon=i
 save();render();$('icons').close()
}
$('portrait').onclick=picker
$('autoIcon').onclick=()=>setIcon(null)
$('uploadIcon').onclick=()=>$('photo').click()
$('photo').onchange=async()=>{
 const f=$('photo').files[0],id=editing
 $('photo').value=''
 if(!f)return
 try{
  if(!['image/png','image/jpeg','image/webp'].includes(f.type)||f.size>10*1024*1024)throw Error('Choose a PNG, JPG or WebP under 10 MB.')
  const img=await createImageBitmap(f),size=Math.min(img.width,img.height)
  const c=document.createElement('canvas');c.width=c.height=256
  c.getContext('2d').drawImage(img,(img.width-size)/2,(img.height-size)/2,size,size,0,0,256,256);img.close()
  const data=c.toDataURL('image/webp',.9)
  if(id!==editing||!$('icons').open)return
  if(window.studio?.photo)await studio.photo(id,data)
  else localStorage.setItem('pic'+id,data)
  photos[id]=data;get(id).photo=true
  save();render();$('icons').close()
 }catch(e){$('iconError').textContent=e.message}
}
function render(){
 $('tabs').replaceChildren()
 for(const cat of ['All','AI','★ Favorites','Natural','Deep','Sci-fi','Cartoon','Radio','Custom']){
 button('tabs',cat,()=>{tab=cat;render()}).classList.toggle('chosen',cat===tab)}
 $('voices').replaceChildren()
 const matches=prefs.bank.filter(v=>(tab==='All'||v.cat===tab||tab==='★ Favorites'&&v.fav)&&v.name.toLowerCase().includes($('search').value.trim().toLowerCase()))
 $('count').textContent=matches.length+' voices'
 for(const v of matches){
 const b=button('voices',v.name,()=>choose(v.id))
 b.title=v.name;b.insertAdjacentHTML('afterbegin',avatar(v.id)+(v.fav?'<em>★</em>':''))
 b.classList.toggle('chosen',v.id===active)
 }
 if(!matches.length)$('voices').textContent='No matches'
 const v=get(active)
 $('portrait').innerHTML=avatar(active)+'<span class="editTag">Edit icon</span>';$('name').textContent=$('now').textContent=v.name
 $('fav').textContent=v.fav?'★':'☆'
 $('desc').textContent=v.cat+'  ·  '+(v.band?'Narrow band':'Full band')+'  ·  Auto-saved'
 $('remove').hidden=!['AI','Custom'].includes(v.cat)
 $('quick').replaceChildren();$('slot').replaceChildren()
 prefs.slots.forEach((id,i)=>{
 const name=get(id).name,b=button('quick',name,()=>choose(id,i));b.title=profile.keys+(i+1)+' · '+name
 b.insertAdjacentHTML('afterbegin','<b>'+(i+1)+'</b>'+avatar(id))
 b.classList.toggle('chosen',i===cursor&&active===id)
 $('slot').add(new Option(profile.keys+(i+1)+'  ·  '+name,i))
 })
 $('slot').value=String(Math.max(0,cursor));$('back').disabled=last===active
}
const fields=[['pitch','Pitch',-12,12,' st'],['tone','Tone',-80,80,'%'],['ring','Modulation',0,180,' Hz'],['gain','Mic level',0,160,'%']]
for(const [id,name,min,max,unit] of fields){
 const l=document.createElement('label')
 l.innerHTML=name+'<output id="'+id+'Value"></output><input type="range" id="'+id+'" min="'+min+'" max="'+max+'">'
 $('sliders').append(l)
 $(id).oninput=()=>{get(active)[id]=+$(id).value;$(id+'Value').textContent=$(id).value+unit;update();save()}
}
function choose(id,index=prefs.slots.indexOf(id)){
 if(!get(id))return
 if(active!==id)last=active
 active=id;cursor=index
 for(const [key,,,,unit] of fields){$(key).value=get(id)[key];$(key+'Value').textContent=get(id)[key]+unit}
 $('band').checked=get(id).band
 render();if(session)selectAI(session);update(true);save()
}
$('search').oninput=render
$('band').onchange=()=>{get(active).band=$('band').checked;update(true);render();save()}
$('fav').onclick=()=>{get(active).fav=!get(active).fav;render();save()}
$('assign').onclick=()=>{const i=+$('slot').value;prefs.slots[i]=active;choose(active,i)}
$('reset').onclick=()=>{const v=get(active);Object.assign(v,library[active]||v.base);choose(active,cursor)}
$('copy').onclick=()=>{
 const name=$('custom').value.trim()
 if(!name||prefs.bank.some(v=>v.name.toLowerCase()===name.toLowerCase()))return say('Enter a unique voice name.')
 if(prefs.bank.length>=124)return say('100 custom voice limit reached.')
 const {pitch,tone,ring,band,gain}=get(active),base={pitch,tone,ring,band,gain},id=prefs.next++
 prefs.bank.push({...base,base,id,name,cat:'Custom',parentArt:artIndex(get(active)),model:get(active).model,shift:get(active).shift});$('custom').value='';$('search').value='';tab='Custom';choose(id)
}
$('remove').onclick=()=>{
 if(!['AI','Custom'].includes(get(active).cat)||!confirm('Delete this custom voice and reset its slots?'))return
 prefs.slots=prefs.slots.map((id,i)=>id===active?i:id);prefs.bank=prefs.bank.filter(v=>v.id!==active)
 active=last=0;tab='All';choose(0)
}
function cycle(delta){const i=(cursor<0?(delta<0?8:0):(cursor+delta+9)%9);choose(prefs.slots[i],i)}
$('next').onclick=()=>cycle(1);$('prev').onclick=()=>cycle(-1);$('back').onclick=()=>choose(last)
$('accent').oninput=()=>{prefs.accent=$('accent').value;document.documentElement.style.setProperty('--a',prefs.accent);save()}
$('board').onclick=()=>$('sounds').showModal()
let gen=0
const line=t=>$('localStatus').textContent=t
async function scanAI(cmd='list'){
 try{
  const {installed,names}=await studio.local(cmd)
  $('localList').replaceChildren()
  $('localNote').textContent=installed?'Choose a model to create or select its voice. First load converts weights locally.':'Run setup-ai.sh to enable MLX. Your effects still work.'
  for(const model of names){
   const b=button('localList',model,()=>{
    const shift=+$('shift').value
    let v=prefs.bank.find(x=>x.model===model&&x.shift===shift&&x.cat==='AI')
    if(!v){
     const name=model.replace(/\.(npz|pth)$/i,'')+(shift?' '+(shift>0?'+':'')+shift:'')
     const base={pitch:0,tone:0,ring:0,gain:100,band:false}
     v={...base,base,name,id:prefs.next++,model,shift,cat:'AI'}
     prefs.bank.push(v)
    }
    tab='AI';$('search').value='';choose(v.id);$('models').close()
   })
   b.insertAdjacentHTML('afterbegin',tile(automatic({name:model,model})));b.disabled=!installed
  }
 }catch(e){$('localNote').textContent=e.message}
}
$('ai').onclick=()=>{$('models').showModal();if(mlx)scanAI()}
$('import').onclick=()=>scanAI('import')
$('folder').onclick=()=>studio.local('folder')
$('rescan').onclick=()=>scanAI()
function clearAI(s){
 if(!s?.bridge)return
 s.token=++gen
 s.bridge.port.onmessage=null
 s.bridge.port.postMessage({token:s.token})
 if(s.aiKey)studio.local('stop').catch(()=>{})
 s.aiKey=null
 line('')
}
async function selectAI(s,retry=0){
 const v=get(active),key=v.model?JSON.stringify([v.model,v.shift,muted]):''
 if(!retry&&s.aiKey===key)return
 clearAI(s)
 s.aiKey=key
 const token=s.token,valid=()=>session===s&&s.token===token
 s.input.disconnect()
 s.bridge.disconnect()
 // Reset both effect histories on transitions so dry audio cannot bleed into AI.
 for(const l of s.lanes){l.level.disconnect();l.fx.disconnect()}
 s.src.disconnect()
 s.lanes=[lane(s),lane(s)];s.index=0;s.first=true
 if(!key){s.input.connect(s.src);return}
 if(muted){line('AI muted');return}
 s.input.connect(s.bridge);s.bridge.connect(s.src)
 const fail=err=>{
  if(!valid())return
  clearAI(s)
  s.aiKey=key
  const mark=s.token
  line('AI silent · '+err+(retry?' · Choose another voice and switch back.':' · Retrying once…'))
  if(!retry)setTimeout(()=>{if(session===s&&s.token===mark)selectAI(s,1).then(()=>update())},1300)
 }
 try{
  line('Loading '+v.name+' · Mic held silent')
  const meta=await studio.local('start',{name:v.model,rate:s.ctx.sampleRate,pitch:v.shift})
  if(!valid())return
  if(!meta.ready)throw Error(meta.error||'Worker unavailable')
  let pending=false,drops=0,reset=false
  line('MLX ready · '+v.name)
  s.bridge.port.onmessage=async({data:d})=>{
   if(!valid()||d.token!==token)return
   if(pending){drops++;reset=true;return}
   pending=true
   try{
    const tick=performance.now(),job=studio.local('block',{audio:d.audio,reset})
    reset=false
    const m=await job
    if(!valid())return
    if(m.error||m.audio?.length!==meta.size)throw Error(m.error||'Unexpected audio size')
    s.bridge.port.postMessage({token,audio:m.audio})
    line('MLX · '+m.ms+' ms inference · '+Math.round(performance.now()-tick)+' ms round trip · 200 ms blocks · '+m.cpu+'% CPU · '+m.gpu+' MB MLX · '+m.ram+' MB peak RAM · '+drops+' dropped')
   }catch(e){fail(e.message)}finally{pending=false}
  }
  s.bridge.port.postMessage({token,size:meta.size})
 }catch(e){fail(e.message)}
}

document.querySelectorAll('.close').forEach(b=>b.onclick=()=>b.closest('dialog').close())
async function models(id){
 $('connect').disabled=true;$('modelList').replaceChildren();$('result').textContent='Waiting for VCClient…'
 try{
 const data=await studio.models(id)
 $('result').textContent=data.slots.length?'Select a model to switch VCClient.':'No named model slots found.'
 for(const m of data.slots)button('modelList',m.name,()=>models(m.id)).classList.toggle('chosen',m.id===data.current)
 }catch{$('result').textContent='Cannot confirm model state. Check VCClient and its local API.'}
 finally{$('connect').disabled=false}
}
$('connect').onclick=()=>models()
function lane(s){
 const {ctx}=s,fx=new AudioWorkletNode(ctx,'mb-voice',{outputChannelCount:[1],channelCount:1,channelCountMode:'explicit'})
 const hp=ctx.createBiquadFilter(),lp=ctx.createBiquadFilter(),dist=ctx.createWaveShaper(),level=ctx.createGain()
 hp.type='highpass';level.gain.value=0
 s.src.connect(fx).connect(hp).connect(lp).connect(dist).connect(level).connect(s.vol)
 return {fx,hp,lp,dist,level}
}
function update(swap=false){
 if(!session)return
 const s=session,{ctx,vol}=s,v=get(active),t=ctx.currentTime
 if(swap)s.index=1-s.index
 const {fx,hp,lp,dist}=s.lanes[s.index]
 fx.port.postMessage({pitch:v.pitch,tone:v.tone,ring:v.ring})
 hp.frequency.value=v.band?450:45
 lp.frequency.value=v.band?3200:Math.min(20000,ctx.sampleRate*.46)
 if(swap||s.first)dist.curve=v.band?Float32Array.from({length:513},(_,i)=>.65*Math.tanh(3*(i/256-1))):null
 s.first=false
 s.lanes.forEach((l,i)=>l.level.gain.setTargetAtTime(i===s.index?1:0,t,.006))
 if(muted){vol.gain.cancelScheduledValues(t);vol.gain.setValueAtTime(0,t)}
 else vol.gain.setTargetAtTime(v.gain/100,t,.006)
 $('mute').textContent=muted?'Unmute mic':'Mute mic'
 state(muted?'Muted':'Live')
}
function state(s){$('status').textContent=s.toUpperCase();window.studio?.state(s)}
function unmonitor(s){
 if(s?.audio){s.audio.pause();s.audio.srcObject=null;s.audio=null}
 $('monitor').classList.remove('chosen');$('monitor').textContent='Hear myself';$('phones').disabled=false
}
$('monitor').onclick=async()=>{
 const s=session
 if(!s)return
 if(s.audio)return unmonitor(s)
 const id=$('phones').value
 if(!id||id===$('out').value)return say('Choose separate headphones for monitoring.')
 if(!confirm('Monitor through '+$('phones').selectedOptions[0].text+'? Use headphones at low volume.'))return
 const a=s.audio=new Audio();a.volume=.45;$('phones').disabled=true
 try{
 await a.setSinkId(id)
 if(s.audio!==a)return
 a.srcObject=s.tap.stream;await a.play()
 if(s.audio===a){$('monitor').classList.add('chosen');$('monitor').textContent='Monitor on'}
 }catch{if(s.audio===a){unmonitor(s);say('Monitoring unavailable. Check your headphones.')}}
}
function release(s){
 clearAI(s)
 if(!s)return
 for(const a of [s.send,s.audio])if(a){a.pause();a.srcObject=null}
 for(const stream of [s.stream,s.tap?.stream,s.returnStream])stream?.getTracks().forEach(t=>t.stop())
 s.ctx?.close().catch(()=>{})
}
async function route(s,device){
 const {ctx}=s
 if(s.direct){
  if(ctx.sinkId!==device)throw Error('Direct output device mismatch')
  s.meter.connect(ctx.destination)
  return
 }
 // Same media path as Hear myself. The graph has no audible default-device output.
 const a=s.send=new Audio()
 await a.setSinkId(device)
 if(a.sinkId!==device)throw Error('Output device mismatch')
 a.srcObject=s.tap.stream
 a.onerror=()=>{if(session===s)stop('Output playback failed. Try alternate direct output.')}
 await a.play()
 if(a.paused)throw Error('Output did not start. Try alternate direct output.')
}
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
async function checkReturn(s){
 const dev=(await navigator.mediaDevices.enumerateDevices()).find(d=>d.kind==='audioinput'&&profile.input.test(d.label)&&d.deviceId!=='default')
 if(!dev)throw Error(profile.receive+' missing. '+profile.help)
 const ctx=s.ctx
 if(session!==s)return
 const stream=await navigator.mediaDevices.getUserMedia({audio:{deviceId:{exact:dev.deviceId},echoCancellation:false,noiseSuppression:false,autoGainControl:false}})
 s.returnStream=stream
 let source,analyser
 try{
 if(session!==s)return
 if(stream.getAudioTracks()[0].getSettings().deviceId!==dev.deviceId)throw Error('Could not verify the virtual input.')
 source=ctx.createMediaStreamSource(stream)
 analyser=ctx.createAnalyser();analyser.fftSize=4096;analyser.smoothingTimeConstant=0
 source.connect(analyser) // No return connection to the mixer.
 const bins=new Float32Array(analyser.frequencyBinCount)
 const level=f=>{
 const i=Math.round(f*analyser.fftSize/ctx.sampleRate)
 return Math.max(bins[i-1],bins[i],bins[i+1])
 }
 await wait(350)
 let hits=0
 for(const f of [731,1291]){
 if(session!==s)return
 const tone=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime
 tone.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.075,t+.025)
 g.gain.setValueAtTime(.075,t+.62);g.gain.linearRampToValueAtTime(0,t+.65)
 tone.connect(g).connect(s.mix);tone.start(t);tone.stop(t+.66)
 let frames=0
 for(let n=0;n<14;n++){
 await wait(60)
 if(session!==s)return
 analyser.getFloatFrequencyData(bins)
 const peak=level(f)
 if(peak>-65&&peak>level(f-126)+14&&peak>level(f+126)+14)frames++
 }
 if(frames>=3)hits++
 tone.disconnect();g.disconnect()
 }
 return hits
 }finally{
 source?.disconnect();analyser?.disconnect()
 stream.getTracks().forEach(t=>t.stop());s.returnStream=null
 }
}
$('checkBH').onclick=async()=>{
 const s=session
 if(!s||s.testing||!confirm('Leave any calls first. Two short test tones will be sent to the virtual cable even if your mic is muted. Continue?'))return
 s.testing=true;$('checkBH').disabled=true
 const report=$('report')
 report.textContent='Listening for two tones through the virtual cable…'
 try{
 const n=await checkReturn(s)
 if(session===s)report.textContent=n===2?'PASS · 2/2 tones returned through the virtual cable. Try Discord Mic Test.':
 'CHECK · '+n+'/2 tones returned. '+(s.direct?profile.help:'Stop audio, enable alternate direct output, restart audio and retest.')
 }catch(e){if(session===s)report.textContent='Test error · '+e.message}
 finally{s.testing=false;if(session===s)$('checkBH').disabled=false}
}
function cut(){for(const c of clips)c.stop();clips.clear()}
function lock(v){for(const id of ['scan','mic','out','direct'])$(id).disabled=v}
function stop(reason){
 $('checkBH').disabled=true;$('report').textContent=''
 revision++;unmonitor(session);$("monitor").disabled=true;cut();release(session);session=null;muted=false
 $('start').textContent='Start audio';$('start').classList.remove('live')
 $('mute').disabled=true;$('mute').textContent='Mute mic'
 $('level').style.width='0';lock(busy);state('Off');say(reason||'Audio stopped.')
}
async function scan(){
 lock(true)
 try{
 if(window.studio && !await studio.permission())throw Error('Allow microphone access in System Settings → Privacy & Security.')
 const probe=await navigator.mediaDevices.getUserMedia({audio:true})
 probe.getTracks().forEach(t=>t.stop())
 const devices=await navigator.mediaDevices.enumerateDevices()
 for(const id of ['mic','out','phones']){
  const el=$(id),{items,preferred}=profile.choices(devices,id)
  el.replaceChildren(...items.map(d=>new Option(d.label||d.kind,d.deviceId)))
  if(preferred)el.value=preferred
  else if(id==='out')el.selectedIndex=-1
 }
 say($('out').value?'Discord microphone → '+profile.receive+'. Check devices before starting.':profile.send+' missing. '+profile.help+' Or choose headphones for preview.')
 }catch(e){say(e.message)}finally{lock(false)}
}
$('scan').onclick=scan
async function start(){
 if(busy||(!session&&$('scan').disabled))return
 if(session)return stop()
 if(!$('mic').value||!$('out').value)return say('Refresh devices and select a microphone and output first.')
 const dest=$('out').selectedOptions[0].text
 if(os==='darwin'&&profile.aux.test(dest)||$('mic').selectedOptions[0].text===dest)return say('Select a separate output for Discord.')
 if(!profile.out.test(dest)&&!confirm('Preview on '+dest+'? Use headphones at low volume to avoid feedback.'))return
 const token=++revision,s={}
 busy=true;lock(true);$('start').disabled=true
 try{
 s.direct=$('direct').checked
 const device=$('out').value
 s.ctx=new AudioContext({latencyHint:'interactive',sinkId:s.direct?device:{type:'none'}})
 const ctx=s.ctx
 if(s.direct)await ctx.setSinkId(device)
 await ctx.audioWorklet.addModule('voice.js')
 s.stream=await navigator.mediaDevices.getUserMedia({audio:{deviceId:{exact:$('mic').value},echoCancellation:false,noiseSuppression:false,autoGainControl:false,channelCount:1}})
 await ctx.resume()
 if(token!==revision){release(s);return}
 s.stream.getAudioTracks()[0].onended=()=>{if(session===s)stop('Microphone disconnected.')}
 ctx.onsinkchange=()=>{if(s.direct&&session===s&&ctx.sinkId!==$('out').value)stop('Output changed. Refresh devices.')}
 s.vol=ctx.createGain();s.vol.gain.value=0
 s.mix=ctx.createDynamicsCompressor();s.mix.threshold.value=-8;s.mix.ratio.value=12
 s.meter=ctx.createAnalyser();s.meter.fftSize=1024
 s.input=ctx.createMediaStreamSource(s.stream)
 s.src=ctx.createGain()
 s.bridge=new AudioWorkletNode(ctx,'mb-ai',{outputChannelCount:[1],channelCount:1,channelCountMode:'explicit'})
 s.lanes=[lane(s),lane(s)];s.index=0;s.first=true
 s.tap=ctx.createMediaStreamDestination();s.meter.connect(s.tap)
 $('monitor').disabled=false
 s.vol.connect(s.mix).connect(s.meter)
 await route(s,device)
 if(token!==revision){release(s);return}
 $('checkBH').disabled=!profile.out.test(dest)
 session=s;selectAI(s);update()
 $('mute').disabled=false;$('start').textContent='Stop audio';$('start').classList.add('live')
 say((s.direct?'Direct · ':'Media · ')+dest+' · '+ctx.sampleRate+' Hz')
 const samples=new Float32Array(1024)
 function draw(){
 if(session!==s)return
 s.meter.getFloatTimeDomainData(samples)
 let peak=0;for(const x of samples)peak=Math.max(peak,Math.abs(x))
 $('level').style.width=Math.min(100,Math.sqrt(peak)*110)+'%'
 requestAnimationFrame(draw)}
 draw()
 }catch(e){release(s);stop(e.message)}finally{busy=false;lock(!!session);$('start').disabled=false}
}
$('start').onclick=start
$('mute').onclick=()=>{muted=!muted;selectAI(session);update()}
navigator.mediaDevices.ondevicechange=()=>{if(session||busy)stop('Audio devices changed. Refresh and restart.')}
function play(data){
 if(!session)return say('Start audio before playing a clip.')
 const {ctx,mix}=session,src=ctx.createBufferSource(),g=ctx.createGain()
 if(Array.isArray(data)){
 const n=Math.floor(ctx.sampleRate*.135),b=ctx.createBuffer(1,n*data.length,ctx.sampleRate),a=b.getChannelData(0)
 data.forEach((hz,j)=>{for(let i=0;i<n;i++)a[n*j+i]=Math.sin(2*Math.PI*hz*i/ctx.sampleRate)*Math.sin(Math.PI*i/n)*.52})
 src.buffer=b
 }else src.buffer=data
 g.gain.value=.45;src.connect(g).connect(mix);clips.add(src);src.onended=()=>clips.delete(src);src.start()
}
for(const [name,notes] of [['Chime',[659,988]],['Level up',[523,659,784,1046]],['Oops',[330,247,196]],['Bleep',[880]]])button('pads','▶  '+name,()=>play(notes))
$('cut').onclick=cut
$('add').onclick=()=>session?$('files').click():say('Start audio first to import clips.')
$('files').onchange=async()=>{
 const s=session
 for(const file of $('files').files){
 if(session!==s||!s)break
 if(file.size>12000000||$('pads').children.length>=16){say('Limit of 12 imports, 12 MB each.');break}
 try{
 const b=await s.ctx.decodeAudioData(await file.arrayBuffer())
 if(b.duration>60)throw Error()
 button('pads','▶  '+file.name,()=>play(b))
 }catch{say('Use a supported clip up to 60 seconds long.')}
 }
 $('files').value=''
}
async function init(){
 const stored=window.studio?await studio.load():JSON.parse(localStorage.mb||'null')
 if(stored?.bank?.length&&stored.slots?.length===9)prefs=stored
 await Promise.all(prefs.bank.filter(v=>v.photo).map(async v=>{
  try{photos[v.id]=window.studio?.photo?await studio.photo(v.id):localStorage.getItem('pic'+v.id)}catch{}
 }))
 $('accent').value=prefs.accent;document.documentElement.style.setProperty('--a',prefs.accent)
 last=active=prefs.active;choose(active)
 window.studio?.listen(k=>{
 if(k==='0'||k==='stop')stop()
 else if(k==='M')$('mute').click()
 else if(k==='B')choose(last)
 else if(k==='Left'||k==='Right')cycle(k==='Right'?1:-1)
 else if(/^[1-9]$/.test(k))choose(prefs.slots[k-1],+k-1)
 })
 window.studio?.keys().then(keys=>{if(keys.length)$('hint').textContent='Unavailable shortcuts · '+profile.keys+keys.join(', ')})
}
init()
