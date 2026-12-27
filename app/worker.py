"""Single voice per process. Newline-delimited JSON on private stdin/stdout."""
import base64, json, os, sys, time, resource, pathlib
wire=sys.stdout
sys.stdout=sys.stderr
import numpy as np
from scipy.signal import resample_poly

def send(**data):
    print(json.dumps(data,allow_nan=False),file=wire,flush=True)

def run(proc,rate,target,mx):
    size=round(proc.block*rate/16000)
    send(ready=True,size=size)
    for line in sys.stdin:
        packet=json.loads(line)
        started=time.monotonic();cpu=time.process_time()
        if packet.get('reset'): proc.reset()
        raw=np.frombuffer(base64.b64decode(packet['data']),dtype='<f4')
        if len(raw)!=size: raise ValueError("Bad frame length")
        x=resample_poly(raw,16000,rate)[:proc.block]
        out=proc.process_block(x)
        y=resample_poly(out,rate,target)[:size]
        if len(y)!=size or not np.isfinite(y).all(): raise ValueError("Invalid model output")
        mem=getattr(mx,'get_active_memory',lambda:0)()
        send(data=base64.b64encode(np.clip(y,-1,1).astype('<f4').tobytes()).decode(),
             ms=round((time.monotonic()-started)*1000),gpu=round(mem/1048576),
             cpu=round(100*(time.process_time()-cpu)/max(.001,time.monotonic()-started)),ram=round(resource.getrusage(resource.RUSAGE_SELF).ru_maxrss/1048576))
if __name__=='__main__':
    try:
        os.environ['TORCH_FORCE_WEIGHTS_ONLY_LOAD']='1'
        import mlx.core as mx
        if sys.platform=='darwin': mx.set_default_device(mx.gpu)
        print("MLX device",mx.default_device(),flush=True)
        from rvc_mlx_rt.engine.rvc_engine import RVCEngine
        from rvc_mlx_rt.realtime.stream import StreamProcessor
        model,rate,pitch=sys.argv[1:]
        engine=RVCEngine.from_model(model,f0_method='rmvpe')
        proc=StreamProcessor(engine,block_ms=200,crossfade_ms=40,extra_ms=300,
            f0_up_key=int(pitch),index_rate=0.,filter_radius=3)
        proc.process_block((.03*np.sin(np.arange(proc.block)*.09)).astype(np.float32))
        proc.reset()
        run(proc,int(rate),engine.tgt_sr,mx)
    except Exception as e:
        send(error=(type(e).__name__+' '+str(e))[:240])
        sys.exit(1)
