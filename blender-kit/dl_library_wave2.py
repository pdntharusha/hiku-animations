# Mizo asset library downloader (CC0 only). Runs on the PC with Blender's python.
import io, urllib.request, re, json, os, zipfile, time, html, traceback
ROOT=r'D:\MizoStudio\assets\library'
os.makedirs(ROOT,exist_ok=True); os.makedirs(ROOT+r'\_zips',exist_ok=True)
STATUS=ROOT+r'\dl_status2.json'
UA={'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130 Safari/537.36'}
KEEP={'.glb','.gltf','.bin','.fbx','.obj','.mtl','.blend','.png','.jpg','.jpeg','.tga','.txt','.md','.hdr','.dae','.ktx2'}
st={'done':{},'fail':{},'skip':{},'cur':None,'t0':time.time()}
def save():
    with open(STATUS,'w') as fh: json.dump(st,fh,indent=1)
def get(u,ref=None,binary=False):
    h=dict(UA)
    if ref: h['Referer']=ref
    d=urllib.request.urlopen(urllib.request.Request(u,headers=h),timeout=120).read()
    return d if binary else d.decode('utf8','ignore')
def extract(zpath,dest):
    n=0;skipped=0
    with zipfile.ZipFile(zpath) as z:
        for i in z.infolist():
            nm=i.filename.replace('\\','/')
            if i.is_dir() or '..' in nm or nm.startswith('/') or '__MACOSX' in nm: continue
            ext=os.path.splitext(nm)[1].lower()
            if ext=='.zip':  # nested zip: pull out and extract too
                n+=extract(io.BytesIO(z.read(i)),dest); continue
            if ext not in KEEP: skipped+=1; continue
            out=os.path.join(dest,*nm.split('/'))
            os.makedirs(os.path.dirname(out),exist_ok=True)
            with open(out,'wb') as fh: fh.write(z.read(i))
            n+=1
    return n
def job(name,fetch):
    if os.path.exists(os.path.join(ROOT,name,'_OK')): st['done'][name]='cached'; return
    st['cur']=name; save()
    try:
        info=fetch()
        st['done'][name]=info
        os.makedirs(os.path.join(ROOT,name),exist_ok=True)
        
        with open(os.path.join(ROOT,name,'_OK'),'w') as fh: fh.write(json.dumps(info))
    except Exception as e:
        st['fail'][name]=str(e)[:200]
    save()
def dl(url,zname,ref=None):
    zp=os.path.join(ROOT,'_zips',zname)
    if not os.path.exists(zp):
        data=get(url,ref,True); 
        with open(zp,'wb') as fh: fh.write(data)
    return zp
# ---- Kenney (kenney.nl, CC0 stated on each page) ----
KENNEY=['car-kit','nature-kit','city-kit-suburban','city-kit-commercial','city-kit-roads','city-kit-industrial',
 'furniture-kit','train-kit','watercraft-kit','fantasy-town-kit','castle-kit','pirate-kit','space-kit','food-kit',
 'holiday-kit','graveyard-kit','survival-kit','mini-market','toy-car-kit','modular-buildings']
def kenney(slug):
    def f():
        page='https://kenney.nl/assets/'+slug
        h=get(page)
        if 'CC0 licensed' not in h: raise Exception('licence not CC0 on page')
        did=re.search(r"data-download-id='([0-9a-f]+)'",h).group(1)
        u=json.loads(get('https://kenney.nl/download-link/'+did,ref=page))['url']
        zp=dl(u,'kenney_'+slug+'.zip',ref=page)
        n=extract(zp,os.path.join(ROOT,'kenney_'+slug.replace('-','_')))
        return {'src':page,'lic':'CC0','files':n,'mb':round(os.path.getsize(zp)/1e6,1)}
    return f
# ---- KayKit (GitHub, CC0 LICENSE) ----
KAYKIT=['KayKit-City-Builder-Bits-1.0','KayKit-Dungeon-Remastered-1.0','KayKit-Medieval-Hexagon-Pack-1.0','KayKit-Prototype-Bits-1.0']
def kaykit(repo):
    def f():
        base='https://github.com/KayKit-Game-Assets/'+repo
        lic=''
        for br in ['main','master']:
            for ln in ['LICENSE','LICENSE.txt','License.txt','LICENSE.md']:
                try: lic=get('https://raw.githubusercontent.com/KayKit-Game-Assets/%s/%s/%s'%(repo,br,ln)); brn=br; break
                except Exception: pass
            if lic: break
        if not lic: h=get(base); lic='CC0' if 'CC0' in h else ''; brn='main'
        if 'CC0' not in lic and 'Creative Commons Zero' not in lic and 'CC0' not in get(base): raise Exception('licence not confirmed')
        zp=None
        for br in [brn,'main','master']:
            try: zp=dl(base+'/archive/refs/heads/%s.zip'%br,repo+'.zip'); break
            except Exception: pass
        if not zp: raise Exception('zip not found')
        n=extract(zp,os.path.join(ROOT,'kaykit_'+repo.split('KayKit-')[1].lower().replace('-','_').replace('.','')))
        return {'src':base,'lic':'CC0','files':n,'mb':round(os.path.getsize(zp)/1e6,1)}
    return f
# ---- Quaternius etc on opengameart (licence field must be CC0) ----
OGA=['stylized-nature-megakit','medieval-village-megakit','fantasy-props-megakit','lowpoly-cars','lowpoly-public-transport',
 'lowpoly-buildings-pack','lowpoly-house-interior-pack','lowpoly-textured-trees','low-poly-nature-pack-1','lowpoly-nature-pack',
 'lowpoly-crops-pack','low-poly-food-pack','lowpoly-spaceships-pack','sci-fi-essentials-kit','lowpoly-medieval-buildings',
 'lowpoly-survival-pack','universal-animation-library','universal-animation-library-2','lowpoly-posed-humans','lowpoly-rpg-pack']
def oga(slug):
    def f():
        page='https://opengameart.org/content/'+slug
        h=get(page)
        lic=re.findall(r'field-name-field-art-licen[cs]e.*?</div>\s*</div>',h,re.S)
        lictxt=re.sub('<[^>]+>',' ',lic[0]) if lic else ''
        if 'CC0' not in lictxt: raise Exception('licence not CC0: '+lictxt.strip()[:80])
        files=sorted(set(re.findall(r'href="(https://opengameart\.org/sites/default/files/[^"]+\.zip)"',h)))
        if not files: raise Exception('no zip')
        n=0;mb=0
        for u in files:
            zn='oga_'+slug+'__'+html.unescape(u.split('/')[-1]).replace('%20','_')
            zp=dl(u,zn,ref=page); mb+=os.path.getsize(zp)/1e6
            n+=extract(zp,os.path.join(ROOT,'quaternius_'+slug.replace('-','_')))
        return {'src':page,'lic':'CC0','files':n,'mb':round(mb,1),'zips':len(files)}
    return f
# ---- Poly Haven skies (CC0) ----
def polyhaven():
    ids=json.loads(get('https://api.polyhaven.com/assets?t=hdris&c=skies'))
    pick=sorted(ids, key=lambda k:-ids[k].get('download_count',0))[:10]
    d=os.path.join(ROOT,'polyhaven_skies'); os.makedirs(d,exist_ok=True); got=[]
    for k in pick:
        fl=json.loads(get('https://api.polyhaven.com/files/'+k))
        u=fl['hdri']['2k']['hdr']['url']
        p=os.path.join(d,k+'_2k.hdr')
        if not os.path.exists(p): open(p,'wb').write(get(u,binary=True))
        got.append(k)
    return {'src':'https://polyhaven.com/hdris/skies','lic':'CC0','files':len(got),'ids':got}

KENNEY2=['retro-urban-kit','racing-kit','platformer-kit','building-kit','conveyor-kit','factory-kit','mini-arena','mini-dungeon',
 'prototype-kit','market-kit','retro-medieval-kit','hexagon-kit','mini-characters-1','animated-characters-3','blocky-characters',
 'cube-pets','tower-defense-kit','minigolf-kit','city-kit','furniture-pack','space-station-kit','marble-kit','coaster-kit','pirate-pack',
 'nature-pack','fantasy-ui-borders','modular-space-kit','christmas-kit','halloween-kit','weapon-pack','sports-pack','mini-skate']
OGA2=['4-trees-3-clouds-and-2-bushes','5-low-poly-trees','animated-animales-low-poly','animated-characters-pack','animated-fish',
 'animated-human-low-poly','animated-lowpoly-robot','animated-mech-pack','fantasy-low-poly-trees-and-bushes','furniture-low-poly',
 'low-poly-cars-0','low-poly-desert-assets','low-poly-furniture-1','low-poly-houses','low-poly-medieval-weapons','low-poly-pirate-pack',
 'low-poly-rpg-pack','low-poly-space-assets','low-poly-spaceships','lowpoly-animated-knight','lowpoly-animated-monsters','lowpoly-buildings',
 'lowpoly-medieval-village-pack','lowpoly-modular-dungeon','lowpoly-modular-dungeon-pack','lowpoly-modular-sci-fi-environments',
 'lowpoly-modular-street-pack','lowpoly-rpg','lowpoly-rpg-characters','lowpoly-ship-pack','modular-sci-fi-megakit','textured-cute-monster-pack']
for s in KENNEY2:
    if 'ui' in s or 'weapon' in s: continue
    job('kenney_'+s.replace('-','_'),kenney(s))
for s in OGA2: job('quaternius_'+s.replace('-','_'),oga(s))
st['cur']='FINISHED'; st['secs']=round(time.time()-st['t0']); save()
