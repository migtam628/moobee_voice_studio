const base='http://127.0.0.1:18888'
async function request(path,options={}){
 const response=await fetch(base+path,{...options,signal:AbortSignal.timeout(options.body?30000:4500),redirect:'error'})
 if(!response.ok)throw Error('VCClient HTTP '+response.status)
 return response.json()
}
async function info(){
 const data=await request('/info')
 if(!Array.isArray(data.modelSlots))throw Error('Unsupported local API')
 const slots=data.modelSlots.flatMap((m,i)=>{
 const id=Number(m?.slotIndex??i)
 return m?.name&&Number.isInteger(id)&&id>=0&&id<1000?[{id,name:String(m.name).slice(0,50)}]:[]
 })
 return {slots,current:Number(data.modelSlotIndex)%1000}
}
async function switchTo(id){
 if(!Number.isInteger(id)||!(await info()).slots.some(m=>m.id===id))throw Error('Unknown model')
 const form=new FormData()
 form.set('key','modelSlotIndex');form.set('val',String(id))
 await request('/update_settings',{method:'POST',body:form})
 const result=await info()
 if(result.current!==id)throw Error('Switch not confirmed')
 return result
}
module.exports={info,switchTo}
