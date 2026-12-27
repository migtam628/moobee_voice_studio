import json,base64,sys,subprocess,time
import numpy as np
from pathlib import Path
for name in sys.argv[1:]:
    print('Testing',Path(name).name,flush=True)
    worker=Path(__file__).resolve().parent/'app'/'worker.py'
    with subprocess.Popen([sys.executable,'-u',str(worker),name,'48000','0'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True) as p:
        try:
            meta=json.loads(p.stdout.readline())
            if not meta.get('ready'):raise RuntimeError(meta)
            n=meta['size']
            assert n==9600
            cost=[];peak=0
            for i in range(4):
                phase=(np.arange(n)+n*i)*2*np.pi*138/48000
                samples=(.09*np.sin(phase)+.05*np.sin(phase*2)+.02*np.sin(phase*4)).astype('<f4')
                print(json.dumps(dict(data=base64.b64encode(samples.tobytes()).decode())),file=p.stdin,flush=True)
                msg=json.loads(p.stdout.readline())
                if 'error' in msg:raise RuntimeError(msg['error'])
                out=np.frombuffer(base64.b64decode(msg['data']),dtype='<f4')
                assert len(out)==n and np.all(np.isfinite(out))
                peak=max(peak,np.abs(out).max())
                cost.append(msg['ms']);print('Block',i+1,msg['ms'],'ms',flush=True)
            assert peak>1e-5,'Model returned silence'
            print('MODEL_OK', Path(name).name, 'ms per 200 ms block',cost,'peak',round(float(peak),4),flush=True)
            if np.median(cost)>200:print('WARNING: slower than real time')
        finally:
            p.terminate()
