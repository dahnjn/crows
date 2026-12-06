"""Joins the source pieces into one self-contained page: ../index.html
Run from anywhere:  python3 src/build.py"""
import os
here=os.path.dirname(os.path.abspath(__file__))
parts=['main1.js','helpers.js','plotgen.js','main1b.js','cpu.js','crowlogic.js','royals.js','main2.js','paint.js','drawlib.js','main3.js']
import base64
def gif(n):
    f=os.path.join(here,'assets',n)
    return 'data:image/gif;base64,'+base64.b64encode(open(f,'rb').read()).decode() if os.path.exists(f) else None
# optional countdown clips: put cd-early.gif (rounds 1-3) and cd-late.gif (rounds 4-5) in src/assets/
e,l=gif('cd-early.gif'),gif('cd-late.gif')
clips='const CDCLIP='+('{early:"%s",late:"%s"};'%(e,l) if e and l else 'null;')
js=clips+'\n'+'\n'.join(open(os.path.join(here,p)).read() for p in parts)
html='<!doctype html>\n<html lang="en">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'+open(os.path.join(here,'head.html')).read()+'\n<script>\n{\n'+js+'\n}\n</script>\n'
open(os.path.join(here,'..','index.html'),'w').write(html)
print('wrote index.html')
