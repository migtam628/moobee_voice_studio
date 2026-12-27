const presets=[["Clean","Natural",0,0,0],["Feminine","Natural",4,33,0],["Masculine","Natural",-4,-27,0],["Bass","Deep",-7,-52,0],["Robot","Sci-fi",0,18,72],["Demon","Deep",-9,-25,29],["Alien","Sci-fi",6,42,121],["Radio","Radio",0,55,0],["Chipmunk","Cartoon",10,23,0],["Narrator","Deep",-2,-18,0],["Pixie","Cartoon",7,47,0],["Cyborg","Sci-fi",-3,32,94],["Dispatch","Radio",2,25,7],["Titan","Deep",-12,-35,0],["Helium","Cartoon",12,50,0],["Submarine","Radio",-5,-22,13],["Sunrise","Natural",2,26,0],["Android","Sci-fi",3,0,48],["Phantom","Deep",-6,-40,8],["Arcade","Cartoon",8,60,39],["Drone","Sci-fi",-1,8,150],["Pilot","Radio",-2,48,0],["Velvet","Natural",-1,-33,0],["Glitch","Sci-fi",5,14,173]]
const el=id=>document.getElementById(id)
const buttons=[],bars=[]
let active=4
function paint(node,i){
 const x=[53,158,261,365,469][i%5],y=[55,160,264,367,470][Math.floor(i/5)]
 node.style.backgroundSize='514.71% 514.71%'
 node.style.backgroundPosition=(x-51)/423*100+'% '+(y-51)/423*100+'%'
}
function select(i){
 active=(i+presets.length)%presets.length
 const [name,cat,pitch,tone,ring]=presets[active]
 el('voice').textContent=name
 el('settings').textContent=cat+' · '+(pitch>0?'+':'')+pitch+' st · '+(ring?ring+' Hz modulation':'Tone '+tone+'%')
 el('number').textContent=String(active+1).padStart(2,'0')+' / 24'
 paint(el('face'),active)
 buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===active)))
 bars.forEach((v,k)=>{v.style.height=(5+Math.abs(Math.sin(k*.16+active)*Math.cos(k*.75+active*.26))*100)+'px';v.style.opacity=.35+.6*Math.abs(Math.sin(k*.23+active))})
}
for(let j=0;j<77;j++)bars.push(el('wave').appendChild(document.createElement('i')))
presets.forEach(([name],i)=>{
 const b=document.createElement('button');b.title=name;b.setAttribute('aria-label',name)
 const s=document.createElement('span');s.className='thumb';paint(s,i);b.append(s)
 b.onclick=()=>select(i);buttons.push(b);el('bank').append(b)
})
el('prev').onclick=()=>select(active-1)
el('next').onclick=()=>select(active+1)
select(4)
const slides=[
 ['studio','Voice library','Choose a preset, adjust the sound and save a copy. Click the screenshot for full size.'],
 ['models','AI models','Choose a model and transposition to create a local voice profile.'],
 ['icons','Artwork','Use one of 34 illustrations or choose your own photo.'],
 ['soundboard','Soundboard','Play clips into your call. Mic mute leaves the soundboard active.'],
 ['routing','Discord setup','Example routing with a USB microphone, BlackHole 2ch and headphones.']
]
slides.forEach(([file,label,copy],idx)=>{
 const b=document.createElement('button')
 b.textContent=label;b.setAttribute('aria-pressed',String(idx===0))
 b.onclick=()=>{
  Array.from(el('tabs').children).forEach(x=>x.setAttribute('aria-pressed',String(b===x)))
  el('shot').src=el('enlarge').href='images/'+file+'.jpg'
  el('shot').alt=label+' in MooBee Voice Studio';el('caption').textContent=copy
 }
 el('tabs').append(b)
})
el('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(el('cmd').textContent);el('copy').textContent='Copied'}
 catch{const r=document.createRange();r.selectNodeContents(el('cmd'));window.getSelection().removeAllRanges();window.getSelection().addRange(r);el('copy').textContent='Select & copy'}
 setTimeout(()=>el('copy').textContent='Copy',2200)
}
