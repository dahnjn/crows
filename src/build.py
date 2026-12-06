"""Joins the source pieces into two self-contained pages:
  ../index.html  the 1-player game, against three computer farms
  ../live.html   the online game for a class, each team on its own screen
Run from anywhere:  python3 src/build.py"""
import os, base64
here=os.path.dirname(os.path.abspath(__file__))
rd=lambda *p: open(os.path.join(here,*p)).read()
parts=['main1.js','helpers.js','plotgen.js','main1b.js','cpu.js','crowlogic.js','royals.js','main2.js','paint.js','drawlib.js','main3.js']
def gif(n):
    f=os.path.join(here,'assets',n)
    return 'data:image/gif;base64,'+base64.b64encode(open(f,'rb').read()).decode() if os.path.exists(f) else None
# optional countdown clips, one per round: src/assets/cd-1.gif to cd-5.gif
cl=[gif('cd-%d.gif'%i) for i in range(1,6)]
clips='const CDCLIP='+('['+','.join('"%s"'%c for c in cl)+'];' if all(cl) else 'null;')
game='\n'.join(rd(p) for p in parts)
top='<!doctype html>\n<html lang="en">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'+rd('head.html')+'\n'
def page(name,pre,js):
    open(os.path.join(here,'..',name),'w').write(top+pre+'<script>\n{\n'+js+'\n}\n</script>\n')
    print('wrote',name)
page('index.html','',clips+'\nconst LIVE=null,LIVELINK="live.html";\n'+game)
# PeerJS (MIT) connects the screens; qrcode-generator (MIT) draws the join codes
libs=''.join('<script>\n'+rd('vendor',f).replace('</script','<\\/script')+'\n</script>\n' for f in ['peerjs.min.js','qrcode.js'])
page('live.html',libs,clips+'\nconst LIVELINK=null;\n'+rd('live.js')+'\n'+game)
