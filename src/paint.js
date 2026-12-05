
/* ---------- watercolour: soft washes with pooled edges on textured paper ---------- */
let paperPat=null,paperURL='';
function makePaper(){const n=320,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');
 const lo=document.createElement('canvas');lo.width=lo.height=20;const lx=lo.getContext('2d'),li=lx.createImageData(20,20);
 for(let i=0;i<400;i++){const v=255-R()*22;li.data[i*4]=v;li.data[i*4+1]=v-2;li.data[i*4+2]=v-8;li.data[i*4+3]=255}lx.putImageData(li,0,0);
 x.imageSmoothingEnabled=true;x.drawImage(lo,0,0,20,20,-16,-16,n+32,n+32);
 const im=x.getImageData(0,0,n,n),d=im.data;for(let i=0;i<d.length;i+=4){const g=(R()-.5)*16;d[i]+=g;d[i+1]+=g;d[i+2]+=g}x.putImageData(im,0,0);
 x.lineCap='round';for(let i=0;i<260;i++){const px=R()*n,py=R()*n,a=R()*6.28,l=3+R()*10;x.strokeStyle=`rgba(${R()<.5?'120,100,70':'255,255,250'},${.05+R()*.07})`;x.lineWidth=.5+R()*.6;x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+Math.cos(a+.5)*l*.5,py+Math.sin(a+.5)*l*.5,px+Math.cos(a)*l,py+Math.sin(a)*l);x.stroke()}
 paperPat=ctx.createPattern(c,'repeat');try{paperURL=c.toDataURL('image/png')}catch(e){}}
/* a wobbly blob; sq>0 pushes it toward a rounded square, the way a brush fills a tile */
function blob(x,cx,cy,rx,ry,seed,jit,sq){const n=20,P=[];
 for(let i=0;i<n;i++){const a=i/n*6.2832,ca=Math.cos(a),sa=Math.sin(a);let k=1;
  if(sq){const p=2+sq*4;k=1/Math.pow(Math.pow(Math.abs(ca),p)+Math.pow(Math.abs(sa),p),1/p)}
  k*=1+(hr(seed,i,77)-.5)*2*jit+(hr(seed,i>>1,91)-.5)*jit;P.push([cx+ca*rx*k,cy+sa*ry*k])}
 x.beginPath();const m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];let s=m(P[n-1],P[0]);x.moveTo(s[0],s[1]);
 for(let i=0;i<n;i++){const q=m(P[i],P[(i+1)%n]);x.quadraticCurveTo(P[i][0],P[i][1],q[0],q[1])}x.closePath()}
/* layered translucent fills, then a darker rim where the pigment pools */
function wash(x,cx,cy,rx,ry,col,seed,o={}){const a=o.a??.3,L=o.layers??3,jit=o.jit??.08,sq=o.sq??0;x.fillStyle=col;
 for(let i=0;i<L;i++){x.globalAlpha=a;const dx=(hr(seed,i,5)-.5)*rx*.12,dy=(hr(seed,i,6)-.5)*ry*.12,sh=1-i*.07;blob(x,cx+dx,cy+dy,rx*sh,ry*sh,seed+i*31,jit,sq);x.fill()}
 if(o.edge!==0){x.globalAlpha=o.edge??.32;x.strokeStyle=col;x.lineWidth=Math.min(rx,ry)*(o.ew??.08);blob(x,cx,cy,rx,ry,seed,jit,sq);x.stroke()}
 if(o.gran){x.fillStyle=o.gc||col;for(let i=0;i<o.gran;i++){x.globalAlpha=.12+hr(seed,i,9)*.18;const u=(hr(seed,i,11)-.5)*1.7*rx,v=(hr(seed,i,12)-.5)*1.7*ry;x.beginPath();x.arc(cx+u,cy+v,.006+hr(seed,i,13)*.012,0,7);x.fill()}}
 x.globalAlpha=1}
const SOILC=['#9c6a3c','#a8763f','#91633a','#ab7c47'];
/* impressionist dabs: short soft strokes laid side by side, the way a painted sky or meadow is built up */
function dab(x,cx,cy,rx,ry,rot,col,a){x.globalAlpha=a;x.fillStyle=col;x.save();x.translate(cx,cy);x.rotate(rot);x.beginPath();x.ellipse(0,0,rx,ry,0,0,7);x.fill();x.restore();x.globalAlpha=1}
const MEADOW=['#d9e88f','#a3d189','#7fc2a4','#f0e07a','#bfe0b9','#6aa865','#94c96f','#e9f2a8'];
/* a painted sky for the page: blues and teals with warm yellow dabs and a soft sun, kept pale behind the text */
let skyURL='';
function makeSky(){try{const w=900,h=640,c=document.createElement('canvas');c.width=w/2;c.height=h/2;const x=c.getContext('2d');x.scale(.5,.5);
 const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#cfe9ee');g.addColorStop(.6,'#e3f1df');g.addColorStop(1,'#f4efd6');x.fillStyle=g;x.fillRect(0,0,w,h);
 const sg=x.createRadialGradient(w*.72,h*.2,0,w*.72,h*.2,w*.42);sg.addColorStop(0,'rgba(255,240,150,.85)');sg.addColorStop(.35,'rgba(255,236,160,.35)');sg.addColorStop(1,'rgba(255,240,180,0)');x.fillStyle=sg;x.fillRect(0,0,w,h);
 const P=['#bfe3ef','#d7eecb','#fff0a6','#b6dcd8','#f6e6b2','#cde7f0','#e7f3c4','#a9d6e6'];
 for(let i=0;i<900;i++){const px=R()*w,py=R()*h,dS=Math.hypot(px-w*.72,py-h*.2),warm=dS<w*.22&&R()<.7;
  dab(x,px,py,10+R()*26,5+R()*9,(R()-.5)*.5,warm?['#fff0a0','#ffe58a','#fff6c8'][(R()*3)|0]:P[(R()*P.length)|0],.25+R()*.3)}
 skyURL=c.toDataURL('image/jpeg',.82)}catch(e){}}
function renderTerrainTo(cvs,view){const x=cvs.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cvs.width,cvs.height);
 const s=SZ/view.w;x.setTransform(DPR*s,0,0,DPR*s,-view.x*DPR*s,-view.y*DPR*s);
 const X0=-M-2,Y0=-M-2,WW=W+2*M+4;
 const bg=x.createLinearGradient(X0,Y0,X0+WW,Y0+WW);bg.addColorStop(0,'#c9dc8c');bg.addColorStop(.5,'#a6cb87');bg.addColorStop(1,'#86b99a');x.fillStyle=bg;x.fillRect(X0,Y0,WW,WW);
 const vis=(r,c)=>c+1>view.x-1&&c<view.x+view.w+1&&r+1>view.y-1&&r<view.y+view.w+1;
 /* the meadow, built from a few thousand soft dabs */
 for(let i=0;i<2600;i++){const cx=X0+hr(i,1,13)*WW,cy=Y0+hr(i,2,13)*WW;if(!vis(cy,cx))continue;
  dab(x,cx,cy,.12+hr(i,3,13)*.3,.05+hr(i,4,13)*.08,(hr(i,5,13)-.5)*.7,MEADOW[(hr(i,6,13)*MEADOW.length)|0],.22+hr(i,7,13)*.3)}
 /* golden lanes between the farms */
 for(let r=0;r<W;r++)for(let c=0;c<W;c++)if(plot.g[r][c]==='path'&&vis(r,c)){const sd=r*W+c;wash(x,c+.5,r+.5,.62,.62,'#e6c983',sd+5000,{a:.34,layers:2,edge:0,sq:1.5,jit:.08});
  for(let k=0;k<5;k++)dab(x,c+hr(r,c,k+200),r+hr(r,c,k+210),.12+hr(r,c,k+220)*.12,.04+hr(r,c,k+230)*.04,(hr(r,c,k+240)-.5)*.6,['#f5e2a6','#d9b46c','#efd18a'][k%3],.35)}
 /* warm afternoon light from the top left */
 const sun=x.createRadialGradient(-1,-1,0,-1,-1,W*1.05);sun.addColorStop(0,'rgba(255,238,140,.5)');sun.addColorStop(.5,'rgba(255,236,150,.16)');sun.addColorStop(1,'rgba(255,236,150,0)');x.fillStyle=sun;x.fillRect(X0,Y0,WW,WW);
 /* each farm: a dark bed of earth inside a square painted border in the team colour */
 for(let t=0;t<4;t++){const[r0,c0]=FO[t];x.lineJoin='miter';
  x.fillStyle='#6e4c2f';x.fillRect(c0-.12,r0-.12,N+.24,N+.24);
  x.globalAlpha=.3;x.strokeStyle=TEAMC[t];x.lineWidth=.3;x.strokeRect(c0-.2,r0-.2,N+.4,N+.4);
  x.globalAlpha=.85;x.lineWidth=.06;x.strokeRect(c0-.14,r0-.14,N+.28,N+.28);
  x.globalAlpha=.35;x.lineWidth=.025;x.strokeRect(c0-.3,r0-.3,N+.6,N+.6);x.globalAlpha=1}
 for(let r=0;r<W;r++)for(let c=0;c<W;c++){const v=plot.g[r][c];if(v==='path'||!vis(r,c))continue;const sd=r*W+c,cx=c+.5,cy=r+.5;
  const base=v==='soil'?SOILC[(hr(r,c,21)*4)|0]:'#86bd67';x.fillStyle=base;blob(x,cx,cy,.46,.46,sd+11,.02,3);x.fill();
  if(v==='soil'){wash(x,cx,cy,.48,.48,lerpC(base,'#c79a5e',.35),sd,{a:.4,sq:3,jit:.025,edge:.4,ew:.05,gran:9,gc:'#5e3f22'});
   x.strokeStyle='rgba(74,46,24,.22)';x.lineWidth=.03;x.lineCap='round';for(let k=0;k<4;k++){const yy=r+.18+k*.21+(hr(r,c,k+50)-.5)*.03;x.beginPath();x.moveTo(c+.1,yy);x.quadraticCurveTo(cx,yy+(hr(r,c,k+60)-.5)*.05,c+.9,yy);x.stroke()}
   for(let k=0;k<3;k++)dab(x,c+.15+hr(r,c,k+70)*.7,r+.15+hr(r,c,k+80)*.7,.09,.035,(hr(r,c,k+90)-.5)*.5,'#e0b47a',.3);continue}
  wash(x,cx,cy,.48,.48,'#a9d27f',sd,{a:.35,sq:3,jit:.03,edge:.3,ew:.05});
  for(let k=0;k<6;k++)dab(x,c+.1+hr(r,c,k+100)*.8,r+.1+hr(r,c,k+110)*.8,.08+hr(r,c,k+120)*.06,.03,(hr(r,c,k+130)-.5)*.6,MEADOW[k%MEADOW.length],.35);
  if(v==='rock'){const rad=.29+hr(r,c,5)*.06;wash(x,cx+.06,cy+.07,rad,rad*.85,'#5b5466',sd+3,{a:.18,layers:1,edge:0});wash(x,cx,cy,rad,rad*.85,'#a59cb4',sd+1,{a:.55,jit:.12,edge:.55,ew:.12,gran:6,gc:'#5c5468'});wash(x,cx-.07,cy-.08,rad*.5,rad*.4,'#e4def0',sd+2,{a:.6,layers:2,edge:0,jit:.15});dab(x,cx+.08,cy+.08,rad*.35,rad*.15,.4,'#7f9cc4',.3)}
  if(v==='tree'){wash(x,cx+.08,cy+.1,.44,.4,'#3d4a2c',sd+3,{a:.2,layers:1,edge:0});wash(x,cx,cy,.45,.45,'#3f7a3e',sd+1,{a:.55,jit:.14,edge:.55,ew:.1,gran:9,gc:'#1f4423'});
   for(let k=0;k<9;k++){const a=hr(r,c,k+140)*6.28,d=hr(r,c,k+150)*.3;dab(x,cx-.06+Math.cos(a)*d,cy-.06+Math.sin(a)*d,.09,.06,a,k%3?'#7fb24f':'#d6e77d',.55)}
   for(let k=0;k<4;k++){const a=hr(r,c,k+160)*6.28,d=hr(r,c,k+170)*.3;dab(x,cx+Math.cos(a)*d,cy+Math.sin(a)*d,.04,.04,0,k%2?'#f3c6e0':'#fffbe0',.6)}}
  if(v==='pond'){wash(x,cx,cy,.44,.42,'#4fa9bf',sd+1,{a:.55,jit:.1,edge:.6,ew:.1});wash(x,cx-.05,cy-.06,.25,.19,'#bfeeed',sd+2,{a:.6,layers:2,edge:0,jit:.12});
   for(let k=0;k<5;k++)dab(x,cx+(hr(r,c,k+180)-.5)*.5,cy+(hr(r,c,k+190)-.5)*.5,.07,.02,0,'#ffffff',.5);
   x.fillStyle='#5f9a52';for(const[ox,oy]of[[.2,.18],[-.22,.16]]){x.beginPath();x.arc(cx+ox,cy+oy,.07,.4,5.9);x.lineTo(cx+ox,cy+oy);x.fill()}}}}
const terr={};
const viewKey=v=>v.w>=W?'w':String(FO.findIndex(([r0,c0])=>Math.abs(v.x-(c0-.6))<.01&&Math.abs(v.y-(r0-.6))<.01));
function terrFor(view){const k=viewKey(view);if(!terr[k]){const c=document.createElement('canvas');c.width=cv.width;c.height=cv.height;renderTerrainTo(c,view);terr[k]=c}return terr[k]}
function renderTerrain(){for(const k in terr)delete terr[k]}
