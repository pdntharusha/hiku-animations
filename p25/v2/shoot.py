import sys, base64, os, http.server, threading, functools
from playwright.sync_api import sync_playwright
frames=[int(x) for x in sys.argv[1].split(',')] if len(sys.argv)>1 and sys.argv[1]!='all' else None
out=sys.argv[2] if len(sys.argv)>2 else 'shots'; os.makedirs(out,exist_ok=True)
H=functools.partial(http.server.SimpleHTTPRequestHandler, directory=os.path.dirname(os.path.abspath(__file__)))
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8765),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
    pg=b.new_page(viewport={'width':1080,'height':1920}); pg.on('console',lambda m: print('console:',m.text) if m.type in('error','warning') else None)
    pg.on('pageerror',lambda e: print('PAGEERR',e))
    pg.goto('http://127.0.0.1:8765/index.html'); pg.wait_for_function('window.ready===true',timeout=60000)
    n=pg.evaluate('window.N'); frames=frames or list(range(n))
    for f in frames:
        d=pg.evaluate(f'(()=>{{window.renderFrame({f});return document.querySelector("canvas").toDataURL("image/png")}})()')
        open(f'{out}/f_{f:04d}.png','wb').write(base64.b64decode(d.split(',')[1]))
    b.close()
srv.shutdown(); print('ok',len(frames))
