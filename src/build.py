"""Joins the source pieces into one self-contained page: ../index.html
Run from anywhere:  python3 src/build.py"""
import os
here=os.path.dirname(os.path.abspath(__file__))
parts=['main1.js','helpers.js','plotgen.js','main1b.js','cpu.js','crowlogic.js','royals.js','main2.js','paint.js','drawlib.js','main3.js']
import base64
def gif(n):
    f=os.path.join(here,'assets',n)
    return 'data:image/gif;base64,'+base64.b64encode(open(f,'rb').read()).decode() if os.path.exists(f) else None
# optional countdown clips, one per round: src/assets/cd-1.gif to cd-5.gif
cl=[gif('cd-%d.gif'%i) for i in range(1,6)]
clips='const CDCLIP='+('['+','.join('"%s"'%c for c in cl)+'];' if all(cl) else 'null;')
js=clips+'\n'+'\n'.join(open(os.path.join(here,p)).read() for p in parts)
html='<!doctype html>\n<html lang="en">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'+open(os.path.join(here,'head.html')).read()+'\n<script>\n{\n'+js+'\n}\n</script>\n'
open(os.path.join(here,'..','index.html'),'w').write(html)
print('wrote index.html')
