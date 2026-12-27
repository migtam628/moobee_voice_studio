const {app,BrowserWindow,Tray,Menu,globalShortcut,ipcMain,systemPreferences,nativeImage}=require('electron')
const path=require('path')
let win,tray,quit=false
app.setName('MooBee Voice Studio')
if(process.env.MOOBEE_SMOKE==='1'){
 app.setPath('userData',require('node:fs').mkdtempSync(path.join(app.getPath('temp'),'moobee-check-')))
}else if(!app.requestSingleInstanceLock()) app.quit()
const show=()=>{win?.show();win?.focus()}
app.on('second-instance',show)
app.on('activate',show)
app.on('window-all-closed',()=>app.quit())
app.on('before-quit',()=>quit=true)
app.on('will-quit',()=>globalShortcut.unregisterAll())
app.whenReady().then(()=>{
 win=new BrowserWindow({width:1190,height:825,minWidth:890,minHeight:640,backgroundColor:'#111419',webPreferences:{preload:path.join(__dirname,'preload.js'),backgroundThrottling:false,contextIsolation:true,sandbox:true,nodeIntegration:false}})
 if(process.platform==='darwin'&&process.arch==='arm64')require('./local')(app,win,ipcMain)
 else ipcMain.handle('local',(_,cmd)=>cmd==='list'?{installed:false,names:[]}:{error:'Local MLX requires Apple Silicon'})
 win.webContents.setWindowOpenHandler(()=>({action:'deny'}))
 win.webContents.on('will-navigate',e=>e.preventDefault())
 win.on('close',e=>{if(!quit&&tray){e.preventDefault();win.hide()}})
 const send=k=>win.webContents.send('key',k)
 const failed=[]
 for(const k of ['Left','Right','B','M','1','2','3','4','5','6','7','8','9','0']){
 try{if(!globalShortcut.register('CommandOrControl+Alt+'+k,()=>send(k))) failed.push(k)}catch{failed.push(k)}}
 const fs=require('node:fs'),models=require('./models')
 const icons=path.join(app.getPath('userData'),'VoiceIcons')
 fs.mkdirSync(icons,{recursive:true})
 ipcMain.handle('photo',async(_,id,data)=>{
  if(!Number.isSafeInteger(id)||id<0)throw Error('Invalid voice')
  const file=path.join(icons,String(id)+'.webp')
  if(data===undefined)return 'data:image/webp;base64,'+(await fs.promises.readFile(file)).toString('base64')
  if(typeof data!=='string'||data.length>450000||!/^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(data))throw Error('Invalid photo')
  await fs.promises.writeFile(file,Buffer.from(data.split(',')[1],'base64'))
 })
 const prefs=path.join(app.getPath('userData'),'studio-v3.json')
 const old=path.join(app.getPath("userData"),"studio-v2.json")
 if(!fs.existsSync(prefs)&&fs.existsSync(old))fs.copyFileSync(old,prefs,fs.constants.COPYFILE_EXCL)
 ipcMain.handle('load',()=>{try{return JSON.parse(fs.readFileSync(prefs,'utf8'))}catch{return null}})
 ipcMain.handle('save',(_,data)=>{
  const json=JSON.stringify(data)
  if(json.length>500000)throw Error('Settings too large')
  fs.writeFileSync(prefs+'.tmp',json)
  fs.renameSync(prefs+'.tmp',prefs)
 })
 ipcMain.handle('models',(_,id)=>id===undefined?models.info():models.switchTo(id))
 ipcMain.handle('permission',()=>process.platform==='darwin'?systemPreferences.askForMediaAccess('microphone'):true)
 ipcMain.handle('keys',()=>failed)
 // Linux desktops without an indicator must never hide the only window.
 if(process.platform!=='linux'){
 const pixels=Buffer.alloc(16*16*4)
 for(let x=1;x<16;x+=3){
  const h=[2,5,7,4,2][(x-1)/3]
  for(let y=8-h;y<8+h;y++)for(let i=x;i<x+2;i++)pixels.writeUInt32LE(0xfff9c667,4*(16*y+i))
 }
 try{
 tray=new Tray(nativeImage.createFromBitmap(pixels,{width:16,height:16}))
 tray.on('click',show)
 tray.setContextMenu(Menu.buildFromTemplate([{label:'Open MooBee',click:show},{label:'Previous voice',click:()=>send('Left')},{label:'Next voice',click:()=>send('Right')},{label:'Last voice',click:()=>send('B')},{label:'Mute / unmute mic',click:()=>send('M')},{label:'Stop all audio',click:()=>send('stop')},{role:'quit'}]))
 }catch(e){console.warn('Tray unavailable',e);tray=null}
 }
 const status=s=>{
  if(process.platform==='darwin')tray?.setTitle('MB · '+s)
  tray?.setToolTip('MooBee Voice Studio · '+s)
 }
 status('Off')
 ipcMain.on('state',(_,s)=>{if(['Off','Live','Muted'].includes(s))status(s)})
 win.webContents.on('render-process-gone',()=>status('Off'))
 require('./serve')(url=>win.loadURL(url).then(()=>{if(process.env.MOOBEE_CHECK==='1')console.log('MOOBEE_WINDOW_LOADED')
 if(process.env.MOOBEE_SMOKE==='1'){
  win.webContents.executeJavaScript("new Promise(resolve=>{let tries=0;const poll=setInterval(()=>{if(document.querySelectorAll('#voices button').length===24||++tries>=100){clearInterval(poll);resolve(tries<100&&window.studio.os)}},50)})").then(platform=>{
   console.log('Studio UI',platform)
   app.exit(platform===process.platform?0:1)
  }).catch(()=>app.exit(1))
 }}))
})
