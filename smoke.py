from playwright.sync_api import sync_playwright
import os,subprocess,atexit
with sync_playwright() as p:
 server=subprocess.Popen(['node','-e',"require('./app/serve')(console.log)"],stdout=subprocess.PIPE,text=True)
 atexit.register(server.terminate)
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM','/tmp/chromium'),args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
 t=b.new_page(viewport={'width':1190,'height':820})
 t.set_default_timeout(4000)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('dialog',lambda d:d.accept())
 t.add_init_script("""window.calls=0;window.studio={load:async()=>null,save:async()=>{},listen:f=>window.key=f,state:()=>{},keys:async()=>[],permission:async()=>true,local:async(cmd,arg)=>{
 if(cmd==='list')return {installed:true,names:['VCTK-F.pth','VCTK-M.pth']}
 if(cmd==='start')return {ready:true,size:Math.round(arg.rate*.2)}
 if(cmd==='block'){calls++;return {audio:arg.audio,ms:12,gpu:300,ram:600}}
 }}""")
 t.goto(server.stdout.readline().strip())
 t.click('#scan');t.wait_for_timeout(500);t.select_option('#out',index=0);t.click('#start')
 t.locator('#status',has_text='LIVE').wait_for()
 t.evaluate('window.original=session.stream')
 for i in range(24):t.locator('#voices button').nth(i).click()
 for i in range(2):
  t.click('#ai');t.locator('#localList button').nth(i).click()
  t.select_option('#slot',str(i+1));t.click('#assign')
  t.locator('#localStatus',has_text='inference').wait_for()
 t.evaluate("key('2')");assert t.inner_text('#now')=='VCTK-F'
 t.click('#mute');t.wait_for_timeout(350)
 count=t.evaluate('calls');t.wait_for_timeout(400);assert count==t.evaluate('calls')
 t.click('#mute');t.locator('#localStatus',has_text='inference').wait_for()
 t.evaluate("key('1')");assert t.inner_text('#now')=='Clean'
 assert t.evaluate('session.stream===original && session.stream.active')
 t.click('#start');assert t.inner_text('#status')=='OFF'
 assert not errors,errors
 print('Simulated audio routes, 24 effects, AI profile switching and mute passed')
 for system,send,receive in [('win32','CABLE Input','CABLE Output'),('linux','MooBee_Send','MooBee_Mic')]:
  u=b.new_page(viewport={'width':1190,'height':820})
  u.on('pageerror',lambda e:errors.append(str(e)))
  u.on('dialog',lambda d:d.accept())
  u.add_init_script("""window.studio={os:'%s',mlx:false,load:async()=>null,save:async()=>{},listen:()=>{},state:()=>{},keys:async()=>[],permission:async()=>true}
  const list=navigator.mediaDevices.enumerateDevices.bind(navigator.mediaDevices)
  navigator.mediaDevices.enumerateDevices=async()=> (await list()).map(d=>({
   kind:d.kind,deviceId:d.deviceId,label:d.kind==='audiooutput'?'%s':d.label
  })).concat([{kind:'audioinput',label:'%s',deviceId:'test-return'}])"""%(system,send,receive))
  u.goto(t.url)
  u.click('#scan')
  u.locator('#msg',has_text='Discord microphone').wait_for()
  assert u.locator('#out option:checked').inner_text()==send
  assert receive not in u.inner_text('#mic')
  u.click('#start')
  u.locator('#status',has_text='LIVE').wait_for()
  assert u.is_enabled('#checkBH')
  u.click('#ai')
  assert u.is_visible('#connect') and not u.is_visible('#import')
  u.click('#models .close')
  u.click('#start')
  assert not errors, errors
  u.close()
  print(system,'simulated cable and external model controls passed')
