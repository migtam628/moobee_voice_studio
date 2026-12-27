// Build for the host OS and CPU, never cross-copy native Electron binaries.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process')
const {version}=require('./package.json')
const runtime=require('electron')
const os=process.platform, mac=os==='darwin'
const dest=path.resolve('dist','MooBee-'+version+'-'+os+'-'+process.arch)
const name='MooBee Voice Studio'+(os==='win32'?'.exe':mac?' '+version+'.app/Contents/MacOS/Electron':'')
const exe=process.argv.includes('--installed')&&os==='linux'?'/opt/moobee-voice-studio/moobee-voice-studio':path.join(dest,name)
if(process.argv.includes('--check')){
 const output=execFileSync(exe,os==='linux'?['--ozone-platform=headless','--disable-gpu']:[],{
  env:{...process.env,MOOBEE_SMOKE:'1'},timeout:45000,encoding:'utf8'})
 console.log(output)
 if(!output.includes('Studio UI '+os))throw Error('Renderer did not confirm startup')
}else{
 fs.mkdirSync('dist',{recursive:true})
 fs.mkdirSync(dest) // Refuse to overwrite an existing build.
 if(mac){
  const dist=path.resolve(runtime,'../../../..')
  execFileSync('/bin/bash',['install.sh'],{stdio:'inherit',env:{...process.env,MOOBEE_BUNDLE:dest,MOOBEE_RUNTIME:dist}})
 }else{
  fs.cpSync(path.dirname(runtime),dest,{recursive:true})
  fs.renameSync(path.join(dest,path.basename(runtime)),exe)
  const resources=path.join(dest,'resources')
  fs.rmSync(path.join(resources,'default_app.asar'),{force:true})
  fs.cpSync('app',path.join(resources,'app'),{recursive:true,filter:f=>path.basename(f)!=='node_modules'})
  if(os==='linux')fs.copyFileSync('linux-audio.sh',path.join(dest,'linux-audio.sh'))
 }
 fs.accessSync(exe)
 console.log(exe)
}
