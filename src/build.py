"""Joins the source pieces into one self-contained page: ../index.html
Run from anywhere:  python3 src/build.py"""
import os
here=os.path.dirname(os.path.abspath(__file__))
parts=['main1.js','helpers.js','plotgen.js','main1b.js','cpu.js','crowlogic.js','main2.js','paint.js','drawlib.js','main3.js']
js='\n'.join(open(os.path.join(here,p)).read() for p in parts)
html=open(os.path.join(here,'head.html')).read()+'\n<script>\n{\n'+js+'\n}\n</script>\n'
open(os.path.join(here,'..','index.html'),'w').write(html)
print('wrote index.html')
