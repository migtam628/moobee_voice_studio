const fs=require('node:fs'),path=require('node:path'),{spawn}=require('node:child_process'),readline=require('node:readline')
module.exports=(app,win,ipc)=>{
 const {dialog,shell}=require('electron')
 const root=path.join(app.getPath('home'),'Library','Application Support','MooBeeAI','v3')
 const voices=path.join(root,'voices'),python=path.join(root,'env-arm64','bin','python')
 fs.mkdirSync(voices,{recursive:true})
 const list=()=>fs.readdirSync(voices,{withFileTypes:true}).filter(f=>f.isFile()&&(/\.pth$/i.test(f.name)||(/\.npz$/i.test(f.name)&&fs.existsSync(path.join(voices,f.name.slice(0,-4)+'.json'))))).map(f=>f.name)
 let child,pending,ready,timer
 const finish=msg=>{clearTimeout(timer);const p=pending;pending=null;p?.(msg)}
 const stop=()=>{const old=child;child=null;ready=false;finish({error:'Stopped'});old?.kill()}
 app.on('before-quit',stop);win.webContents.on('render-process-gone',stop)
 win.webContents.on('did-start-loading',stop)
 ipc.handle('local',async(_,cmd,arg={})=>{
  if(cmd==='stop'){stop();return true}
  if(cmd==='folder')return shell.openPath(voices)
  if(cmd==='import'){
   const d=await dialog.showOpenDialog(win,{properties:['openFile'],filters:[{name:'RVC v2',extensions:['pth','npz']}]})
   if(!d.canceled){
    const f=d.filePaths[0],to=path.join(voices,path.basename(f))
    if(fs.existsSync(to))throw Error('That name already exists')
    if(/\.npz$/i.test(f))await fs.promises.copyFile(f.slice(0,-4)+'.json',to.slice(0,-4)+'.json',fs.constants.COPYFILE_EXCL)
    await fs.promises.copyFile(f,to,fs.constants.COPYFILE_EXCL)
   }
  }
  if(['list','import'].includes(cmd))return {installed:fs.existsSync(python)&&fs.existsSync(path.join(root,'ready-arm64')),names:list()}
  if(cmd==='start'){
   stop()
   if(!list().includes(arg.name)||!Number.isInteger(arg.rate)||arg.rate<8000||arg.rate>192000||!Number.isInteger(arg.pitch)||Math.abs(arg.pitch)>12)return {error:'Check your model, sample rate and pitch'}
   const p=child=spawn(python,['-u',path.join(__dirname,'worker.py'),path.join(voices,arg.name),String(arg.rate),String(arg.pitch)],{cwd:root,env:{...process.env,PYTHONNOUSERSITE:'1',PYTHONPATH:path.join(root,'engine'),OMP_NUM_THREADS:'2'}})
   const fail=e=>{if(child===p){finish({error:e});stop()}}
   let tail=''
   p.stderr.on('data',b=>{tail=(tail+b).slice(-350)})
   p.on('error',()=>fail('Run setup-ai.sh on this Mac'))
   p.stdin.on('error',()=>fail('AI pipe closed'))
   p.on('exit',()=>fail(tail||'AI worker exited'))
   readline.createInterface({input:p.stdout}).on('line',line=>{
    if(child!==p)return
    try{const m=JSON.parse(line)
     if(m.error)return fail(m.error)
     if(m.ready)ready=true
     if(m.data){const b=Buffer.from(m.data,'base64');m.audio=new Float32Array(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));delete m.data}
     finish(m)
    }catch{fail('Invalid inference response')}
   })
   return new Promise(resolve=>{pending=resolve;timer=setTimeout(()=>fail('Model loading timed out'),300000)})
  }
  if(cmd==='block'){
   if(!child||!ready||pending||!(arg.audio instanceof Float32Array)||arg.audio.length>40000)return {error:'Worker unavailable'}
   const data=Buffer.from(arg.audio.buffer,arg.audio.byteOffset,arg.audio.byteLength).toString('base64')
   return new Promise(resolve=>{pending=resolve;timer=setTimeout(()=>{finish({error:'Inference timeout'});stop()},9000)
    child.stdin.write(JSON.stringify({data,reset:!!arg.reset})+'\n')})
  }
 })
}
