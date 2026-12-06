"""Joins the source pieces into one self-contained page: ../index.html
Run from anywhere:  python3 src/build.py"""
import os
here=os.path.dirname(os.path.abspath(__file__))
parts=['main1.js','helpers.js','plotgen.js','main1b.js','cpu.js','crowlogic.js','royals.js','main2.js','paint.js','drawlib.js','main3.js']
js='\n'.join(open(os.path.join(here,p)).read() for p in parts)
html='<!doctype html>\n<html lang="en">\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'+open(os.path.join(here,'head.html')).read()+'\n<script>\n{\n'+js+'\n}\n</script>\n'
open(os.path.join(here,'..','index.html'),'w').write(html)
print('wrote index.html')
