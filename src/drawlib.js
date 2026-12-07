function lerpC(a,b,t){const p=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));const A=p(a),B=p(b);return`rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')})`}
function pebble(x,cx,cy,rad,r,c,k){x.beginPath();for(let i=0;i<9;i++){const a=i/9*6.283+hr(r,c,i+k)*.4,q=rad*(.82+hr(r,c,i+10+k)*.22),px=cx+Math.cos(a)*q,py=cy+Math.sin(a)*q*.88;i?x.lineTo(px,py):x.moveTo(px,py)}x.closePath()}
function order(r,c,n,k){const a=[];for(let i=0;i<n;i++)a.push([hr(r,c,k+i),i]);a.sort((p,q)=>p[0]-q[0]);const rk=Array(n);a.forEach((p,j)=>rk[p[1]]=j);return rk}
function drawCrop(x,r,c,cp){const C=CROPS[cp.t],n=left(cp),h=n/C.count,cx=c+.5,cy=r+.5,rk=order(r,c,C.count,500),on=i=>rk[i]<n;x.lineCap='round';
 if(cp.t==='corn'){wash(x,cx,cy,.44,.44,lerpC('#a8c455','#d8c690',1-h),r*97+c*13,{a:.42,layers:2,sq:.6,jit:.08,edge:.25});for(let k=0;k<9;k++){const i=k/3|0,j=k%3,px=c+.2+j*.3,py=r+.2+i*.3;
   if(on(k)){x.strokeStyle='#8db764';x.lineWidth=.035;x.beginPath();x.moveTo(px-.09,py+.07);x.quadraticCurveTo(px-.03,py,px,py-.02);x.moveTo(px+.09,py+.07);x.quadraticCurveTo(px+.03,py,px,py-.02);x.stroke();
    x.fillStyle='#e8c23a';rr(x,px-.032,py-.1,.064,.15,.032);x.fill();x.fillStyle='rgba(255,255,255,.35)';rr(x,px-.016,py-.085,.014,.1,.007);x.fill()}
   else{x.fillStyle='#c4cdb7';x.beginPath();x.arc(px,py,.025,0,7);x.fill()}}}
 else if(cp.t==='berries'){const B=[];const leaf=lerpC('#5f9f52','#c4c49a',1-h);
  for(let k=0;k<4;k++){const bx=c+.28+(k%2)*.44,by=r+.28+(k>>1)*.44;B.push([bx,by]);wash(x,bx,by,.19,.19,leaf,r*97+c*13+k,{a:.55,layers:2,jit:.14,edge:.45,ew:.1})}
  for(let i=0;i<27;i++){if(!on(i))continue;const[bx,by]=B[i%4],a=hr(r,c,i+80)*6.28,d=.02+Math.sqrt(hr(r,c,i+100))*.13,ex=bx+Math.cos(a)*d,ey=by+Math.sin(a)*d;
   x.fillStyle='#b8336a';x.beginPath();x.arc(ex,ey,.032,0,7);x.fill();x.fillStyle='rgba(255,255,255,.45)';x.beginPath();x.arc(ex-.01,ey-.01,.009,0,7);x.fill()}}
 else if(cp.t==='peanuts'||cp.t==='eggs')drawCrop2(x,r,c,cp,h,on,cx,cy);
 else{const ap=cp.t==='apples';wash(x,cx,cy,.42,.42,lerpC(ap?'#78a05e':'#93b46c','#d3cfae',(1-h)*.85),r*97+c*13,{a:.42,jit:.12,edge:.5,ew:.1,gran:6,gc:'#46612f'});
  wash(x,cx-.07,cy-.07,.27,.25,lerpC(ap?'#a9c77f':'#c2d88f','#e2dcc0',(1-h)*.85),r*97+c*13+5,{a:.45,layers:2,jit:.16,edge:.2});
  if(ap){for(let i=0;i<18;i++){if(!on(i))continue;const a=i*2.39996,d=.06+.27*Math.sqrt((i+.5)/18),fx=cx+Math.cos(a)*d,fy=cy+Math.sin(a)*d;
    x.fillStyle='#d8473a';x.beginPath();x.arc(fx,fy,.042,0,7);x.fill();x.fillStyle='rgba(255,255,255,.4)';x.beginPath();x.arc(fx-.013,fy-.013,.012,0,7);x.fill()}}
  else{for(let i=0;i<3;i++){if(!on(i))continue;const a=i*2.094+.5,d=.18,fx=cx+Math.cos(a)*d,fy=cy+Math.sin(a)*d;x.save();x.translate(fx,fy);x.rotate(a+1.5708);
    x.fillStyle='#d4c944';x.beginPath();x.arc(0,.035,.072,0,7);x.fill();x.beginPath();x.arc(0,-.035,.048,0,7);x.fill();
    x.strokeStyle='#6f7a5a';x.lineWidth=.016;x.beginPath();x.moveTo(0,-.08);x.lineTo(.01,-.115);x.stroke();x.restore()}}}}

function drawCrop2(x,r,c,cp,h,on,cx,cy){const sd=r*97+c*13;
 if(cp.t==='peanuts'){const leaf=lerpC('#5d9a4a','#c9c79c',(1-h)*.8);
  for(let k=0;k<5;k++){const a=k*1.2566+.3,px=cx+Math.cos(a)*.22,py=cy+Math.sin(a)*.22;wash(x,px,py,.15,.13,leaf,sd+k,{a:.5,layers:2,jit:.16,edge:.45,ew:.1})}
  wash(x,cx,cy,.13,.12,leaf,sd+9,{a:.5,layers:2,jit:.16,edge:.4,ew:.1});
  x.fillStyle='rgba(255,255,220,.35)';for(let k=0;k<6;k++){const a=hr(r,c,k+40)*6.28,d=.1+hr(r,c,k+41)*.2;x.beginPath();x.ellipse(cx+Math.cos(a)*d,cy+Math.sin(a)*d,.035,.018,a,0,7);x.fill()}
  for(let i=0;i<12;i++){if(!on(i))continue;const a=i*2.39996,d=.08+.3*Math.sqrt((i+.5)/12),fx=cx+Math.cos(a)*d,fy=cy+Math.sin(a)*d;
   x.save();x.translate(fx,fy);x.rotate(a*1.7);x.fillStyle='#d9b37a';x.beginPath();x.arc(-.028,0,.03,0,7);x.arc(.028,0,.03,0,7);x.fill();
   x.fillStyle='#c79a5c';x.beginPath();x.ellipse(0,0,.012,.022,0,0,7);x.fill();x.strokeStyle='rgba(140,100,50,.6)';x.lineWidth=.008;x.beginPath();x.arc(-.028,0,.03,0,7);x.moveTo(.058,0);x.arc(.028,0,.03,0,7);x.stroke();x.restore()}
  return}
 const st=Math.ceil(cp.hp/34);
 if(!cp.hen){wash(x,cx,cy,.3,.28,'#d2a457',sd,{a:.22,layers:2,jit:.14,edge:.35,ew:.08});x.strokeStyle='rgba(150,110,50,.55)';x.lineWidth=.02;x.setLineDash([.05,.05]);x.beginPath();x.arc(cx,cy,.2,0,7);x.stroke();x.setLineDash([]);return}
 wash(x,cx,cy,.3,.28,'#d2a457',sd,{a:.42,jit:.14,edge:.5,ew:.12,gran:6,gc:'#8a6428'});
 x.lineCap='round';x.lineWidth=.022;for(let i=0;i<16;i++){const a=i/16*6.283+hr(r,c,i+30)*.3,rr0=.16+hr(r,c,i+40)*.06;x.strokeStyle=i%3?'rgba(170,122,52,.75)':'rgba(240,210,140,.85)';
  x.beginPath();x.moveTo(cx+Math.cos(a)*rr0,cy+Math.sin(a)*rr0);x.quadraticCurveTo(cx+Math.cos(a+.3)*(rr0+.07),cy+Math.sin(a+.3)*(rr0+.07),cx+Math.cos(a+.55)*(rr0+.03),cy+Math.sin(a+.55)*(rr0+.03));x.stroke()}
 wash(x,cx,cy+.01,.15,.14,'#8f6a32',sd+3,{a:.35,layers:2,edge:0,jit:.1});
 if(st<=0){x.fillStyle='#f4ecda';for(const[ox,oy,ro]of[[-.06,.03,.6],[.07,-.02,-.9]]){x.save();x.translate(cx+ox,cy+oy);x.rotate(ro);x.beginPath();x.arc(0,0,.06,0,3.14);x.lineTo(-.06,0);x.fill();x.strokeStyle='rgba(120,100,70,.6)';x.lineWidth=.01;x.stroke();x.restore()}return}
 x.fillStyle='rgba(70,50,35,.22)';x.beginPath();x.ellipse(cx+.03,cy+.04,.1,.125,0,0,7);x.fill();
 x.fillStyle='#f7f0de';x.beginPath();x.ellipse(cx,cy,.1,.128,0,0,7);x.fill();
 x.fillStyle='rgba(205,185,150,.55)';x.beginPath();x.ellipse(cx+.03,cy+.03,.07,.095,0,0,7);x.fill();
 x.fillStyle='rgba(255,255,255,.8)';x.beginPath();x.ellipse(cx-.035,cy-.05,.025,.035,-.4,0,7);x.fill();
 if(st<=2){x.strokeStyle='#7d6c50';x.lineWidth=.012;x.lineJoin='round';x.beginPath();x.moveTo(cx-.08,cy-.02);x.lineTo(cx-.04,cy-.05);x.lineTo(cx-.01,cy);x.lineTo(cx+.03,cy-.04);x.lineTo(cx+.07,cy+.01);x.stroke()}
 if(st<=1){x.fillStyle='#f2b632';x.beginPath();x.ellipse(cx,cy-.02,.06,.07,0,0,7);x.fill();x.fillStyle='rgba(255,240,190,.7)';x.beginPath();x.arc(cx-.015,cy-.04,.015,0,7);x.fill()}}
function drawHen(x,h,shadow){x.save();x.translate(h.x+(shadow?.05:0),h.y+(shadow?.07:0));x.rotate(h.h);const bob=1+Math.sin(h.walk)*.04,fl=h.flap;
 const col=h.seed<33?['#fbf6ea','#e6dcc6']:h.seed<66?['#c8743d','#9c5428']:['#e8bc70','#c4934a'];
 if(shadow){x.fillStyle='rgba(70,50,35,.2)';x.beginPath();x.ellipse(0,0,.17,.13,0,0,7);x.fill();x.restore();return}
 x.scale(bob,1/bob);
 x.fillStyle=col[1];x.beginPath();x.moveTo(-.12,0);x.lineTo(-.24,-.07);x.lineTo(-.26,0);x.lineTo(-.24,.07);x.closePath();x.fill();
 for(const sg of[-1,1]){x.save();x.translate(-.02,sg*.07);x.rotate(sg*fl*1.1);x.fillStyle=col[1];x.beginPath();x.ellipse(-.02,sg*(.03+fl*.07),.1,.045+fl*.04,0,0,7);x.fill();x.restore()}
 x.fillStyle=col[0];x.beginPath();x.ellipse(-.02,0,.14,.1,0,0,7);x.fill();
 x.fillStyle='rgba(255,255,255,.35)';x.beginPath();x.ellipse(-.04,-.03,.07,.035,0,0,7);x.fill();
 const hx=.12+h.peck*.05;x.fillStyle=col[0];x.beginPath();x.arc(hx,0,.055,0,7);x.fill();
 x.fillStyle='#d6402f';for(let i=0;i<3;i++){x.beginPath();x.arc(hx-.03+i*.028,0,.02,0,7);x.fill()}
 x.fillStyle='#e8a53a';x.beginPath();x.moveTo(hx+.045,-.02);x.lineTo(hx+.1,0);x.lineTo(hx+.045,.02);x.fill();
 x.fillStyle='#2a1f1a';for(const sg of[-1,1]){x.beginPath();x.arc(hx+.02,sg*.033,.011,0,7);x.fill()}
 x.restore()}
function drawFootprint(x,s){
 /* the tiles a piece stands on get a bed of straw (a steel plate for robots), so they read as taken, not as bare soil */
 if(s.size==='R'){for(const[r,c]of(s.route&&s.route.length?s.route:s.cells)){const X=c+.06,Y=r+.06;
  x.fillStyle='rgba(60,42,20,.2)';rr(x,X+.02,Y+.04,.88,.88,.14);x.fill();x.fillStyle='#c9ced3';rr(x,X,Y,.88,.88,.14);x.fill();
  x.strokeStyle='rgba(90,104,116,.28)';x.lineWidth=.02;for(const g of[.29,.59]){x.beginPath();x.moveTo(X+g,Y+.04);x.lineTo(X+g,Y+.84);x.moveTo(X+.04,Y+g);x.lineTo(X+.84,Y+g);x.stroke()}
  x.fillStyle='rgba(70,84,96,.5)';for(const[px,py]of[[.1,.1],[.78,.1],[.1,.78],[.78,.78]]){x.beginPath();x.arc(X+px,Y+py,.022,0,7);x.fill()}
  x.strokeStyle='rgba(70,84,96,.6)';x.lineWidth=.03;rr(x,X,Y,.88,.88,.14);x.stroke()}}
 else if(s.cells&&s.cells.length){let r0=1e9,c0=1e9,r1=-1,c1=-1;for(const[r,c]of s.cells){r0=Math.min(r0,r);c0=Math.min(c0,c);r1=Math.max(r1,r);c1=Math.max(c1,c)}
  const X=c0+.05,Y=r0+.05,Wd=c1-c0+.9,Ht=r1-r0+.9,robot=s.size==='R';
  x.save();x.fillStyle='rgba(60,42,20,.22)';rr(x,X+.03,Y+.05,Wd,Ht,.16);x.fill();
  x.fillStyle=robot?'#c3c9cf':'#e6cf8f';rr(x,X,Y,Wd,Ht,.16);x.fill();x.clip();
  if(robot){x.strokeStyle='rgba(90,104,116,.35)';x.lineWidth=.02;for(let gx=X+.25;gx<X+Wd;gx+=.25){x.beginPath();x.moveTo(gx,Y);x.lineTo(gx,Y+Ht);x.stroke()}for(let gy=Y+.25;gy<Y+Ht;gy+=.25){x.beginPath();x.moveTo(X,gy);x.lineTo(X+Wd,gy);x.stroke()}
   x.fillStyle='rgba(70,84,96,.5)';for(const[px,py]of[[X+.1,Y+.1],[X+Wd-.1,Y+.1],[X+.1,Y+Ht-.1],[X+Wd-.1,Y+Ht-.1]]){x.beginPath();x.arc(px,py,.025,0,7);x.fill()}}
  else{const id=(s.id|0)+7;x.lineCap='round';
   for(let k=0;k<Math.round(26*Wd*Ht);k++){const px=X+hr(id,k,401)*Wd,py=Y+hr(id,k,402)*Ht,a=(hr(id,k,403)-.5)*.9+(k%2?0:Math.PI/2*.15),L=.12+hr(id,k,404)*.14;
    x.strokeStyle=k%3?'rgba(176,132,52,.55)':'rgba(255,240,190,.75)';x.lineWidth=.018;x.beginPath();x.moveTo(px-Math.cos(a)*L/2,py-Math.sin(a)*L/2);x.lineTo(px+Math.cos(a)*L/2,py+Math.sin(a)*L/2);x.stroke()}}
  x.restore();x.strokeStyle=robot?'rgba(70,84,96,.65)':'rgba(150,108,40,.7)';x.lineWidth=.035;rr(x,X,Y,Wd,Ht,.16);x.stroke()}
 if(!s.route)return;const P=s.route;

 x.strokeStyle='rgba(47,159,176,.75)';x.lineWidth=.05;x.lineCap='round';x.lineJoin='round';x.setLineDash([.1,.12]);x.beginPath();
 P.forEach(([r,c],i)=>i?x.lineTo(c+.5,r+.5):x.moveTo(c+.5,r+.5));if(s.loop)x.closePath();x.stroke();x.setLineDash([]);
 x.fillStyle='rgba(47,159,176,.85)';for(let i=0;i<P.length-(s.loop?0:1);i++){const a=P[i],b=P[(i+1)%P.length],mx=(a[1]+b[1])/2+.5,my=(a[0]+b[0])/2+.5,ang=Math.atan2(b[0]-a[0],b[1]-a[1]);
  x.save();x.translate(mx,my);x.rotate(ang);x.beginPath();x.moveTo(.08,0);x.lineTo(-.05,-.065);x.lineTo(-.05,.065);x.fill();x.restore()}
 if(charting===s.id){const e=P[P.length-1],p=.5+.5*Math.sin(sim.t*5);x.strokeStyle=`rgba(47,159,176,${.5+.5*p})`;x.lineWidth=3/S;rr(x,e[1]+.06,e[0]+.06,.88,.88,.12);x.stroke()}}
function drawSC(x,s){const D=SC[s.size],k=D.k;x.save();x.translate(s.x,s.y);
 if(D.brain==='robot'||!raidOn()){x.setLineDash([.1,.1]);x.lineWidth=1.3/S;x.strokeStyle=D.brain==='robot'?'rgba(47,159,176,.7)':'rgba(110,80,45,.4)';if(D.brain==='robot')x.lineDashOffset=-sim.t*.3;x.beginPath();x.arc(0,0,D.r,0,7);x.stroke();x.setLineDash([]);x.lineDashOffset=0}
 if(s.size==='R'){drawRobot(x,s);x.restore();return}
 x.fillStyle='rgba(0,0,0,.08)';x.beginPath();x.arc(.05,.06,.3*k,0,7);x.fill();
 if(s.size==='L'){x.fillStyle='#ecd27a';rr(x,-.38,-.28,.76,.56,.08);x.fill();x.strokeStyle='rgba(180,140,40,.35)';x.lineWidth=.02;for(let i=-2;i<=2;i++){x.beginPath();x.moveTo(-.34,i*.1);x.lineTo(.34,i*.1);x.stroke()}}
 x.save();x.rotate(s.axis?1.5708:0);
 x.strokeStyle='#5f6669';x.lineWidth=.06*k;x.lineCap='round';x.beginPath();x.moveTo(-.4*k,0);x.lineTo(.4*k,0);x.stroke();
 x.fillStyle='#d9543b';rr(x,-.24*k,-.08*k,.48*k,.16*k,.05*k);x.fill();
 x.strokeStyle='#e8c23a';x.lineWidth=.024*k;for(const sg of[-1,1])for(let j=-1;j<=1;j++){x.beginPath();x.moveTo(sg*.4*k,j*.015*k);x.lineTo(sg*.5*k,j*.06*k);x.stroke()}
 x.restore();
  /* a carved jack-o'-lantern head that turns to glare at the nearest bird, unless the King Crow has had it off */
 if(s.headless){x.fillStyle='#c9a24a';x.strokeStyle='#e8c76a';x.lineWidth=.02*k;x.beginPath();x.arc(0,0,.09*k,0,7);x.fill();
  for(let i=0;i<9;i++){const a=i/9*6.283;x.beginPath();x.moveTo(Math.cos(a)*.05*k,Math.sin(a)*.05*k);x.lineTo(Math.cos(a+.2)*.16*k,Math.sin(a+.2)*.16*k);x.stroke()}
  x.fillStyle='#6b5a3a';x.beginPath();x.arc(0,0,.035*k,0,7);x.fill();x.restore();
  if(s.head){x.save();x.translate(s.head.x,s.head.y);x.rotate(s.head.rot+2.4);drawPumpkin(x,.26*k,0,s.id,true);x.restore()}return}
 drawPumpkin(x,.26*k,s.look||0,s.id);
 x.restore()}
function qpt(p0,p1,p2,t){const u=1-t;return[u*u*p0[0]+2*u*t*p1[0]+t*t*p2[0],u*u*p0[1]+2*u*t*p1[1]+t*t*p2[1]]}
function drawPumpkin(x,rad,look,id,dead){const fl=dead?0:.78+.22*Math.sin(sim.t*11+id*3)*Math.sin(sim.t*7.3+id),lx=Math.cos(look),ly=Math.sin(look);
 x.save();x.rotate(lx*.12);
 x.fillStyle='rgba(70,50,35,.2)';x.beginPath();x.ellipse(rad*.14,rad*.2,rad*1.08,rad*.86,0,0,7);x.fill();
 x.scale(rad,rad);
 const ribs=[[-.5,.6,'#c45f1c'],[.5,.6,'#c45f1c'],[-.27,.74,'#dd7a27'],[.27,.74,'#dd7a27'],[0,.62,'#ea8c33']];
 for(const[ox,w,c]of ribs){x.fillStyle=c;x.beginPath();x.ellipse(ox,.02,w,.9,0,0,7);x.fill()}
 x.strokeStyle='rgba(150,64,14,.45)';x.lineWidth=.045;for(const ox of[-.5,-.2,.2,.5]){x.beginPath();x.ellipse(ox*.95,.02,Math.abs(ox)*.55+.06,.86,0,ox<0?1.75:-1.4,ox<0?4.5:1.4);x.stroke()}
 x.fillStyle='rgba(255,222,150,.35)';x.beginPath();x.ellipse(-.38,-.42,.26,.18,-.5,0,7);x.fill();
 x.strokeStyle='#4f5240';x.lineWidth=.17;x.lineCap='round';x.beginPath();x.moveTo(0,-.78);x.quadraticCurveTo(.02,-1.02,.2,-1.08);x.stroke();
 x.translate(lx*.13,ly*.07);
 const hole='#3a1a0a',glow=`rgba(255,${150+fl*60|0},60,${.55*fl})`;
 /* a scarecrow the King Crow took out gets carved X eyes */
 if(dead){x.strokeStyle=hole;x.lineCap='round';x.lineWidth=.15;for(const sg of[-1,1]){const ex=sg*.37,ey=-.1,r=.17;x.beginPath();x.moveTo(ex-r,ey-r);x.lineTo(ex+r,ey+r);x.moveTo(ex+r,ey-r);x.lineTo(ex-r,ey+r);x.stroke()}}
 else for(const sg of[-1,1]){x.save();x.scale(sg,1);x.beginPath();x.moveTo(.62,-.02);x.quadraticCurveTo(.64,-.36,.4,-.34);x.lineTo(.12,-.14);x.quadraticCurveTo(.08,.14,.32,.15);x.quadraticCurveTo(.6,.15,.62,-.02);x.closePath();
  x.fillStyle=hole;x.fill();x.clip();x.fillStyle=glow;x.beginPath();x.ellipse(.36,.1,.2,.12,0,0,7);x.fill();x.restore()}
 x.fillStyle=hole;for(const sg of[-1,1]){x.beginPath();x.ellipse(sg*.07,.22,.035,.075,sg*.35,0,7);x.fill()}
 const A=[-.7,.16],T=[0,.5],B=[.7,.16],L=[0,1.02];
 x.beginPath();x.moveTo(A[0],A[1]);x.quadraticCurveTo(T[0],T[1],B[0],B[1]);x.quadraticCurveTo(L[0],L[1],A[0],A[1]);x.closePath();x.fillStyle=hole;x.fill();
 x.save();x.clip();x.fillStyle=glow;x.beginPath();x.ellipse(0,.58,.5,.17,0,0,7);x.fill();
 x.fillStyle='#e48530';for(let i=1;i<8;i++){const t=i/8,[px,py]=qpt(A,T,B,t);x.fillRect(px-.045,py-.05,.09,.13)}
 for(let i=1;i<7;i++){const t=i/7,[px,py]=qpt(B,L,A,t);x.fillRect(px-.05,py-.1,.1,.14)}
 x.restore();x.restore()}
function drawRobot(x,s){const w=Math.sin(s.walk),mov=s.route&&s.route.length>1&&!s.cut&&!s.held;
 x.fillStyle='rgba(0,0,0,.08)';x.beginPath();x.ellipse(.06,.08,.3,.25,0,0,7);x.fill();
 x.rotate(s.hd);
 x.fillStyle='#3d4144';for(const sg of[-1,1]){const st=mov?w*sg*.12:0;rr(x,st-.08,sg*.11-.05,.17,.1,.03);x.fill()}
 for(const sg of[-1,1]){const sw=s.cut?sg*.7:mov?-w*sg*.25:Math.sin(sim.t*3)*.3;x.save();x.translate(0,sg*.2);x.rotate(sg*.2+sw);
  x.fillStyle='#9aa2a2';x.fillRect(-.018,0,.036,sg*.2);x.fillStyle='#d9543b';x.beginPath();x.moveTo(0,sg*.2);x.lineTo(-.15-Math.sin(sim.t*9+sg)*.04,sg*.27);x.lineTo(0,sg*.32);x.fill();x.restore()}
 x.fillStyle='#ffffff';rr(x,-.15,-.21,.3,.42,.09);x.fill();x.strokeStyle='#c9d0cc';x.lineWidth=.015;x.stroke();
 x.fillStyle='#2f9fb0';rr(x,-.1,-.05,.06,.1,.02);x.fill();
 x.fillStyle='#2b2e30';x.beginPath();x.arc(.03,0,.12,0,7);x.fill();
 if(s.cut){x.fillStyle='#55595b';x.beginPath();x.arc(.03,0,.026,0,7);x.fill();
  x.lineWidth=.022;x.lineCap='round';[['#d9543b',.06,.26],['#e8c23a',-.02,.32],['#2f9fb0',-.09,.22]].forEach(([col,oy,len],i)=>{const wv=Math.sin(sim.t*2+i)*.03;x.strokeStyle=col;x.beginPath();x.moveTo(-.12,oy*.6);x.quadraticCurveTo(-.12-len*.5,oy+wv,-.12-len,oy*1.8-wv);x.stroke()});
  if(Math.sin(sim.t*13+s.id*7)>.8){x.fillStyle='#ffe36a';x.beginPath();for(let i=0;i<8;i++){const a=i/8*6.283,r=i%2?.02:.06;x.lineTo(-.34+Math.cos(a)*r,.1+Math.sin(a)*r)}x.fill()}return}
 const eye=Math.sin(sim.t*2.2)*.5;x.fillStyle=`rgba(255,90,60,${.75+.25*Math.sin(sim.t*7)})`;x.beginPath();x.arc(.03+Math.cos(eye)*.075,Math.sin(eye)*.075,.026,0,7);x.fill()}
function drawBadge(x,s){return;const D=SC[s.size],w=.5,hh=.18,bx=s.x-w/2,by=s.y+(s.size==='L'?.6:s.size==='R'?.36:.4);
 x.save();x.fillStyle='rgba(255,255,255,.94)';rr(x,bx,by,w,hh,.09);x.fill();x.strokeStyle='rgba(0,0,0,.08)';x.lineWidth=1/S;x.stroke();
 x.fillStyle=BRAIN[D.brain];x.beginPath();x.arc(bx+.1,by+hh/2,.045,0,7);x.fill();
 for(let i=0;i<3;i++){x.fillStyle=i<D.brawn?'#2b2e30':'#dcdfd8';x.beginPath();x.arc(bx+.22+i*.09,by+hh/2,.03,0,7);x.fill()}
 x.restore()}

/* crows, seen from above: fingered primaries, fan or wedge tail, stout beak */
const WP=[[0,.075],[.35,.1],[.62,.09],[1,.025],[.85,0],[.97,-.03],[.83,-.045],[.92,-.08],[.79,-.085],[.85,-.115],[.72,-.11],[.76,-.14],[.55,-.135],[.3,-.12],[0,-.085]];
function drawCrow(x,c,shadow){const K=CK[c.kind],s=c.size*CS*(1+c.z*.32);let px=c.x,py=c.y;if(shadow){px+=c.z*1.1;py+=c.z*.9}
 x.save();x.translate(px,py);x.rotate(c.h);x.scale(s,s);
 const folded=c.st==='ground'||c.st==='work'||(c.st==='perch'&&c.sat);
 const flap=.3+.7*Math.abs(Math.cos(c.phase)),glide=1-c.tuck*.45+.04*Math.sin(sim.t*3+c.seed);
 const span=folded?0:glide*(1-c.flapAmt)+flap*c.flapAmt,fwd=c.flapAmt*Math.sin(c.phase)*.03,tk=c.tuck;
 const sh=shadow?`rgba(70,50,35,${Math.max(.06,.16-c.z*.08)})`:null,body=sh||K.body,wingC=sh||K.wing,headC=sh||K.head;
 const sp=folded?0:(.25+Math.abs(c.bank)*.6+(c.st==='dive'&&c.flapAmt>.5?.5:0));
 x.fillStyle=wingC;x.beginPath();
 if(K.tail==='wedge'){x.moveTo(-.12,-.04);x.lineTo(-.27,-.085*(1+sp));x.lineTo(-.39,0);x.lineTo(-.27,.085*(1+sp));x.lineTo(-.12,.04)}
 else{x.moveTo(-.12,-.04);x.lineTo(-.29,-.068*(1+sp));x.quadraticCurveTo(-.35,0,-.29,.068*(1+sp));x.lineTo(-.12,.04)}
 x.closePath();x.fill();
 if(!folded){for(const sg of[-1,1]){const w=span*(1+sg*c.bank*.45);x.fillStyle=wingC;x.beginPath();
   WP.forEach(([u,v],i)=>{const X=v-u*.09*tk+fwd*u,Y=sg*(.05+u*.36*w);i?x.lineTo(X,Y):x.moveTo(X,Y)});x.closePath();x.fill();
   if(!shadow&&K.sheen){x.strokeStyle=K.sheen;x.lineWidth=.016;x.beginPath();for(let i=0;i<3;i++){const[u,v]=WP[i];const X=v-u*.09*tk+fwd*u-.012,Y=sg*(.05+u*.36*w);i?x.lineTo(X,Y):x.moveTo(X,Y)}x.stroke()}}}
 x.fillStyle=body;x.beginPath();x.ellipse(-.01,0,.19,.068,0,0,7);x.fill();
 if(folded){x.fillStyle=wingC;for(const sg of[-1,1]){x.beginPath();x.moveTo(.08,sg*.06);x.quadraticCurveTo(-.06,sg*.085,-.27,sg*.012);x.quadraticCurveTo(-.08,sg*.01,.06,sg*.015);x.closePath();x.fill()}
  if(c.kind===2){x.fillStyle=sh||K.body;x.beginPath();x.ellipse(-.03,0,.12,.05,0,0,7);x.fill()}
  if(!shadow&&K.sheen){x.strokeStyle=K.sheen;x.lineWidth=.012;for(const sg of[-1,1]){x.beginPath();x.moveTo(.06,sg*.055);x.quadraticCurveTo(-.06,sg*.075,-.2,sg*.03);x.stroke()}}}
 const hx=.19+c.peck*.05,hy=c.look*.02;x.fillStyle=headC;x.beginPath();x.arc(hx,hy,.06,0,7);x.fill();
 if(K.ruff){x.beginPath();for(let i=-2;i<=2;i++){x.moveTo(hx-.03,hy+i*.018);x.lineTo(hx-.1,hy+i*.03);x.lineTo(hx-.04,hy+i*.018+.012)}x.fill()}
 x.save();x.translate(hx,hy);x.rotate(c.look*.5);x.fillStyle=sh||'#141417';x.beginPath();x.moveTo(.035,-K.bw);x.quadraticCurveTo(K.beak*.75,-K.bw*.6,K.beak,0);x.lineTo(.035,K.bw);x.closePath();x.fill();
 if(!shadow&&c.z<.6&&!K.royal){x.fillStyle='rgba(200,205,220,.75)';x.beginPath();x.arc(.012,-.036,.008,0,7);x.arc(.012,.036,.008,0,7);x.fill()}x.restore();
 if(K.royal&&!shadow)drawRegalia(x,K,hx,hy,c,folded);
 x.restore()}
/* the King: red ermine mantle, gold-edged wings, gold crown with a ruby. The Queen: teal with a white lace collar, long tail streamers and a silver tiara */
function drawRegalia(x,K,hx,hy,c,folded){const t=sim.t;
 if(K.royal==='king'){
  if(!folded){x.strokeStyle='rgba(232,186,72,.95)';x.lineWidth=.014;for(const sg of[-1,1]){const w=(1-c.tuck*.45)*(1-c.flapAmt)+(.3+.7*Math.abs(Math.cos(c.phase)))*c.flapAmt;x.beginPath();
   WP.slice(3,12).forEach(([u,v],i)=>{const X=v,Y=sg*(.05+u*.36*w);i?x.lineTo(X,Y):x.moveTo(X,Y)});x.stroke()}}
  x.fillStyle='#a8202b';x.beginPath();x.moveTo(.13,0);x.quadraticCurveTo(.1,-.1,-.02,-.085);x.quadraticCurveTo(-.17,-.06,-.2,0);x.quadraticCurveTo(-.17,.06,-.02,.085);x.quadraticCurveTo(.1,.1,.13,0);x.fill();
  x.fillStyle='#f4efe4';x.beginPath();x.ellipse(.1,0,.03,.09,0,0,7);x.fill();
  x.strokeStyle='#e9b93c';x.lineWidth=.012;x.stroke();x.fillStyle='#141018';for(const b of[-.05,0,.05]){x.beginPath();x.arc(.1,b,.008,0,7);x.fill()}
  x.fillStyle='#141018';x.beginPath();x.arc(hx,hy,.06,0,7);x.fill();
  const g=x.createRadialGradient(hx,hy,.01,hx,hy,.085);g.addColorStop(0,'#fff2b8');g.addColorStop(.55,'#e9b93c');g.addColorStop(1,'#a8741a');
  x.fillStyle=g;x.beginPath();for(let i=0;i<10;i++){const a=i/10*6.283+t*.0,r=i%2?.042:.078;x.lineTo(hx+Math.cos(a)*r,hy+Math.sin(a)*r)}x.closePath();x.fill();
  x.strokeStyle='rgba(120,80,14,.8)';x.lineWidth=.008;x.stroke();
  x.fillStyle='#d3263a';x.beginPath();x.arc(hx,hy,.017,0,7);x.fill();x.fillStyle='rgba(255,255,255,.8)';x.beginPath();x.arc(hx-.006,hy-.006,.005,0,7);x.fill();
  x.fillStyle='#e9b93c';for(let i=0;i<5;i++){const a=i/5*6.283;x.beginPath();x.arc(hx+Math.cos(a)*.078,hy+Math.sin(a)*.078,.009,0,7);x.fill()}}
 else{
  x.strokeStyle='#0f2a3a';x.lineWidth=.016;x.lineCap='round';for(const sg of[-1,1]){const wv=Math.sin(t*4+c.seed+sg)*.04;x.beginPath();x.moveTo(-.3,sg*.02);x.quadraticCurveTo(-.38,sg*.05+wv,-.47,sg*.035-wv);x.stroke();
   x.fillStyle='#7fe0d6';x.beginPath();x.arc(-.47,sg*.035-wv,.016,0,7);x.fill()}
  x.fillStyle='rgba(250,250,246,.96)';for(let i=0;i<9;i++){const a=Math.PI*.55+i/8*Math.PI*.9;x.beginPath();x.arc(hx-.015+Math.cos(a)*.075,hy+Math.sin(a)*.075,.02,0,7);x.fill()}
  x.fillStyle='#1a4256';x.beginPath();x.arc(hx,hy,.058,0,7);x.fill();
  x.strokeStyle='#e4eaf0';x.lineWidth=.016;x.beginPath();x.arc(hx-.005,hy,.05,Math.PI*.6,Math.PI*1.4);x.stroke();
  x.fillStyle='#e4eaf0';for(let i=0;i<5;i++){const a=Math.PI*.6+i/4*Math.PI*.8;x.beginPath();x.moveTo(hx-.005+Math.cos(a-.12)*.05,hy+Math.sin(a-.12)*.05);x.lineTo(hx-.005+Math.cos(a)*(i===2?.09:.075),hy+Math.sin(a)*(i===2?.09:.075));x.lineTo(hx-.005+Math.cos(a+.12)*.05,hy+Math.sin(a+.12)*.05);x.fill()}
  x.fillStyle='#ff5fa2';x.beginPath();x.arc(hx-.005+Math.cos(Math.PI)*.075,hy,.014,0,7);x.fill();
  x.fillStyle='#7fe0d6';x.beginPath();x.arc(hx+.02,hy-.03,.009,0,7);x.arc(hx+.02,hy+.03,.009,0,7);x.fill()}}
function drawCrowIcon(cv2,kind){const x=cv2.getContext('2d'),W=cv2.width,H=cv2.height;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,H);
 const sc=H*.95;x.setTransform(sc,0,0,sc,W/2,H*.52);
 drawCrow(x,{kind,x:0,y:.02,z:0,h:-Math.PI/2,st:'circle',phase:0,flapAmt:0,tuck:0,bank:0,seed:0,size:(.6+Math.min(1.7,CK[kind].scale)*.3)/CS,peck:0,look:0},false)}

const HP=[[.3,0],[.17,.06],[.05,.4],[-.03,.38],[-.06,.09],[-.27,.08],[-.33,0],[-.27,-.08],[-.06,-.09],[-.03,-.38],[.05,-.4],[.17,-.06]];
function drawHawk(x,h,shadow){const s=.95*(1+h.z*.3);let px=h.x,py=h.y;if(shadow){px+=h.z*1.1;py+=h.z*.9}
 x.save();x.translate(px,py);x.rotate(h.h);x.scale(s,s);
 const dive=h.tgt&&h.z<.6,w=dive?.5:.78+.22*Math.abs(Math.sin(h.phase)),sw=dive?.1:0;
 const pts=HP.map(([u,v],i)=>{const wing=i===2||i===3||i===9||i===10;return wing?[u-sw,v*w]:[u,v]});
 x.beginPath();pts.forEach(([u,v],i)=>i?x.lineTo(u,v):x.moveTo(u,v));x.closePath();
 if(shadow){x.fillStyle=`rgba(70,50,35,${Math.max(.06,.15-h.z*.07)})`;x.fill();x.restore();return}
 x.fillStyle='#eef1f0';x.fill();x.strokeStyle='#7f8b89';x.lineWidth=1.2/S/s;x.lineJoin='round';x.stroke();
 x.strokeStyle='#2f9fb0';x.lineWidth=.035;x.lineCap='round';x.beginPath();x.moveTo(.01-sw,.33*w);x.lineTo(.01-sw,-.33*w);x.stroke();
 x.fillStyle='#c9d0ce';x.beginPath();x.ellipse(-.06,0,.13,.045,0,0,7);x.fill();
 x.fillStyle=`rgba(255,90,60,${.7+.3*Math.sin(sim.t*9+h.home)})`;x.beginPath();x.arc(.19,0,.028,0,7);x.fill();
 x.restore()}


function cropIcon(k){return{
 corn:'<svg viewBox="0 0 24 24"><path d="M7 21c1-5 2-8 5-10M17 21c-1-5-2-8-5-10" stroke="#8db764" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="9" y="3" width="6" height="14" rx="3" fill="#e8c23a"/><rect x="10.5" y="5" width="1.3" height="9" rx=".65" fill="#fff" opacity=".45"/></svg>',
 berries:'<svg viewBox="0 0 24 24"><path d="M12 4c2 0 4 1 5 3" stroke="#8db764" stroke-width="2" fill="none" stroke-linecap="round"/><g fill="#b8336a"><circle cx="9" cy="10" r="3.2"/><circle cx="15" cy="11" r="3.2"/><circle cx="12" cy="15.5" r="3.2"/><circle cx="7.5" cy="16" r="2.8"/><circle cx="16.5" cy="17" r="2.8"/></g></svg>',
 apples:'<svg viewBox="0 0 24 24"><circle cx="12" cy="14" r="7" fill="#d8473a"/><path d="M12 7V4" stroke="#6f7a5a" stroke-width="1.8" stroke-linecap="round"/><path d="M12.5 6c1-2 3-2.5 4.5-2-0.5 1.8-2.5 2.6-4.5 2z" fill="#8db764"/><circle cx="9.5" cy="11.5" r="1.4" fill="#fff" opacity=".4"/></svg>',
 pears:'<svg viewBox="0 0 24 24"><path d="M12 6c-2 0-3 2-3 4 0 1.5-3 3-3 6a6 6 0 0 0 12 0c0-3-3-4.5-3-6 0-2-1-4-3-4z" fill="#d4c944"/><path d="M12 6V3" stroke="#6f7a5a" stroke-width="1.8" stroke-linecap="round"/></svg>',
 peanuts:'<svg viewBox="0 0 24 24"><g transform="rotate(-35 12 12)"><path d="M12 3.5c3 0 4.6 2.3 4.6 4.6 0 1.6-1 2.4-1 3.9s1 2.3 1 3.9c0 2.3-1.6 4.6-4.6 4.6s-4.6-2.3-4.6-4.6c0-1.6 1-2.4 1-3.9s-1-2.3-1-3.9C7.4 5.8 9 3.5 12 3.5z" fill="#d9b37a" stroke="#b58750" stroke-width="1"/><path d="M10 7.5h.01M14 9h.01M10.5 15h.01M13.5 16.5h.01M12 12h.01" stroke="#a8783f" stroke-width="1.6" stroke-linecap="round"/></g></svg>',
 eggs:'<svg viewBox="0 0 24 24"><ellipse cx="12" cy="17.5" rx="9" ry="4" fill="#d2a457"/><path d="M4 17c2 1.5 5 2.2 8 2.2s6-.7 8-2.2" stroke="#a87a35" stroke-width="1.2" fill="none" stroke-linecap="round"/><ellipse cx="9" cy="13" rx="4.6" ry="4" fill="#fbf6ea" stroke="#d9ccb0" stroke-width=".8"/><circle cx="14.6" cy="9.2" r="2.8" fill="#fbf6ea" stroke="#d9ccb0" stroke-width=".8"/><path d="M13.6 6.4c.4-1.3 1.6-1.4 2.2-.4.6-.8 1.9-.2 1.4 1" fill="#d6402f"/><path d="M17.2 9 19.6 9.8 17.2 10.6z" fill="#e8a53a"/><circle cx="15.4" cy="8.8" r=".6" fill="#2a1f1a"/><path d="M4.4 12.4 2.4 10.4l.6 3z" fill="#e6dcc6"/><ellipse cx="17.5" cy="16.5" rx="2.2" ry="2.8" fill="#f7f0de" stroke="#d9ccb0" stroke-width=".7"/></svg>'}[k]}
function scIcon(k){const D=SC[k];if(k==='R')return'<svg viewBox="0 0 32 32"><rect x="9" y="8" width="14" height="18" rx="4" fill="#fff" stroke="#c9d0cc"/><rect x="11.5" y="18" width="3" height="5" rx="1" fill="#2f9fb0"/><circle cx="16" cy="13" r="5.2" fill="#2b2e30"/><circle cx="19" cy="13" r="1.4" fill="#ff5a3c"/><path d="M9 12 4 9M23 12l5-3" stroke="#9aa2a2" stroke-width="1.6" stroke-linecap="round"/><path d="M4 9 1 12l4 1zM28 9l3 3-4 1z" fill="#d9543b"/></svg>';
 const s=[.72,.86,1][D.brawn-1];return`<svg viewBox="0 0 32 32"><g transform="translate(16 16) scale(${s})">${D.brawn===3?'<rect x="-12" y="-9" width="24" height="18" rx="3" fill="#ecd27a"/>':''}<path d="M-13 0H13" stroke="#5f6669" stroke-width="2.4" stroke-linecap="round"/><rect x="-8" y="-2.8" width="16" height="5.6" rx="2" fill="#d9543b"/><path d="M-13 0l-3-2M-13 0h-3.5M-13 0l-3 2M13 0l3-2M13 0h3.5M13 0l3 2" stroke="#e8c23a" stroke-width="1.2" stroke-linecap="round"/><ellipse cx="2" cy="2.4" rx="7.4" ry="6" fill="rgba(70,50,35,.2)"/><ellipse cx="-3.4" cy="0" rx="4.4" ry="6.4" fill="#c45f1c"/><ellipse cx="3.4" cy="0" rx="4.4" ry="6.4" fill="#c45f1c"/><ellipse cx="0" cy="0" rx="4.8" ry="6.6" fill="#ea8c33"/><path d="M0-6.2q.2-2 1.8-2.4" stroke="#4f5240" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M4.3-.1Q4.5-2.5 2.8-2.4L.8-1Q.6 1 2.2 1.05Q4.2 1.05 4.3-.1zM-4.3-.1Q-4.5-2.5-2.8-2.4L-.8-1Q-.6 1-2.2 1.05Q-4.2 1.05-4.3-.1zM-4.9 1.1Q0 3.5 4.9 1.1Q0 7.1-4.9 1.1z" fill="#3a1a0a"/><path d="M-3 1.7h1v1.1h-1zM2 1.7h1v1.1H2zM-.5 2.2h1v1h-1zM-1.6 3.4h1v1h-1zM.7 3.4h1v1h-1z" fill="#ea8c33"/></g></svg>`}
function hawkIcon(sz){return`<svg viewBox="0 0 32 32" width="${sz}" height="${sz}"><path d="M16 3.5 18.3 9 30 12.8l-.6 2.4-10.6.6L19.6 26 16 29l-3.6-3-.8-10.2-10.6-.6L.4 12.8 12 9z" fill="#eef1f0" stroke="#7f8b89" stroke-width="1.1" stroke-linejoin="round"/><path d="M4 13.6h24" stroke="#2f9fb0" stroke-width="1.6" stroke-linecap="round"/><circle cx="16" cy="8" r="1.6" fill="#ff5a3c"/></svg>`}
/* a scarecrow's cone of vision during a raid: a soft warm wedge that follows its head */
function drawView(x,s){if(s.size==='R'||s.headless||s.look==null)return;const D=SC[s.size],a=s.look,w=VIEW.half+VIEW.fade*.5;
 const g=x.createRadialGradient(s.x,s.y,.15,s.x,s.y,D.r);g.addColorStop(0,'rgba(255,214,120,.55)');g.addColorStop(.75,'rgba(255,214,120,.28)');g.addColorStop(1,'rgba(255,206,110,0)');
 x.fillStyle=g;x.beginPath();x.moveTo(s.x,s.y);x.arc(s.x,s.y,D.r,a-w,a+w);x.closePath();x.fill();
 x.strokeStyle='rgba(255,236,180,.8)';x.lineWidth=1.8/S;x.beginPath();x.moveTo(s.x+Math.cos(a-w)*.3,s.y+Math.sin(a-w)*.3);x.lineTo(s.x+Math.cos(a-w)*D.r*.85,s.y+Math.sin(a-w)*D.r*.85);
 x.moveTo(s.x+Math.cos(a+w)*.3,s.y+Math.sin(a+w)*.3);x.lineTo(s.x+Math.cos(a+w)*D.r*.85,s.y+Math.sin(a+w)*D.r*.85);x.stroke()}

/* koi: two or three in every pond, circling slowly just under the surface */
const KOI=[['#f4efe4','#d8442c'],['#f08a2a','#f6c46b'],['#f6f1e6','#1d1d1b'],['#e8622b','#f4efe4']];
let koiT=0,koiLast=0;
function drawKoi(x){if(!plot)return;const now=performance.now()/1000;koiT+=Math.min(.05,Math.max(0,now-(koiLast||now)));koiLast=now;
 for(let r=0;r<W;r++)for(let c=0;c<W;c++){if(plot.g[r][c]!=='pond')continue;const n=2+(hr(r,c,301)>.5),cx=c+.5,cy=r+.5;
  x.save();x.beginPath();x.ellipse(cx,cy,.4,.38,0,0,7);x.clip();
  for(let k=0;k<n;k++){const dir=hr(r,c,310+k)<.5?1:-1,sp=(.32+hr(r,c,320+k)*.22)*dir,ph=hr(r,c,330+k)*6.28,ra=.13+hr(r,c,340+k)*.12,rb=ra*(.7+hr(r,c,350+k)*.3);
   const a=koiT*sp+ph,wob=Math.sin(koiT*1.3+ph)*.03,fx=cx+Math.cos(a)*(ra+wob),fy=cy+Math.sin(a)*(rb+wob),h=Math.atan2(Math.cos(a)*rb*dir,-Math.sin(a)*ra*dir);
   const col=KOI[(hr(r,c,360+k)*KOI.length|0)%KOI.length],L=.17,B=.045,sw=Math.sin(koiT*7+ph);
   x.save();x.translate(fx,fy);x.rotate(h);x.globalAlpha=.88;
   /* shadow on the pond floor */
   x.fillStyle='rgba(20,60,72,.18)';x.beginPath();x.ellipse(-.01,.025,L*.5,B*.8,0,0,7);x.fill();
   /* tail */
   x.fillStyle=col[0];x.beginPath();x.moveTo(-L*.42,0);x.lineTo(-L*.68,-B*.9+sw*.02);x.quadraticCurveTo(-L*.6,sw*.02,-L*.68,B*.9+sw*.02);x.closePath();x.fill();
   /* body */
   x.beginPath();x.moveTo(L*.5,0);x.bezierCurveTo(L*.45,-B,-L*.15,-B*1.05,-L*.45,-B*.18);x.lineTo(-L*.45,B*.18);x.bezierCurveTo(-L*.15,B*1.05,L*.45,B,L*.5,0);x.fill();
   /* fins */
   x.beginPath();x.ellipse(L*.12,-B*.95,L*.09,B*.35,-.6+sw*.15,0,7);x.ellipse(L*.12,B*.95,L*.09,B*.35,.6-sw*.15,0,7);x.fill();
   /* markings */
   x.fillStyle=col[1];x.beginPath();x.ellipse(L*.18,-B*.15,L*.13,B*.5,.3,0,7);x.fill();x.beginPath();x.ellipse(-L*.18,B*.12,L*.1,B*.45,-.2,0,7);x.fill();
   x.restore()}
  x.restore()}}

/* ---------- wildlife: squirrels pop out and dash about in the trees now and then; lizards bask on the rocks,
   dart to a new spot every so often, and scatter into the grass when a bird comes close ---------- */
let critters=null,critPlot=null,critLast=0;
function makeCritters(){const L=[];
 for(let r=0;r<W;r++)for(let c=0;c<W;c++){const v=plot.g[r][c],cx=c+.5,cy=r+.5;
  if(v==='tree')L.push({k:'sq',cx,cy,st:'hide',t:2+Math.random()*10,x:cx,y:cy,h:0,a:0,legs:[]});
  if(v==='rock'){const n=1+(Math.random()<.6);for(let i=0;i<n;i++){const p=critSpot(cx,cy,.2);L.push({k:'liz',cx,cy,st:'bask',t:1+Math.random()*5,x:p.x,y:p.y,h:Math.random()*6.28,a:1,look:0,run:0,tx:0,ty:0,sp:0})}}}
 return L}
function critSpot(cx,cy,rad){const a=Math.random()*6.28,d=Math.sqrt(Math.random())*rad;return{x:cx+Math.cos(a)*d,y:cy+Math.sin(a)*d}}
function critGo(c,tx,ty,sp,st){c.tx=tx;c.ty=ty;c.sp=sp;c.st=st;c.h=Math.atan2(ty-c.y,tx-c.x)}
function birdNear(x,y,rad){for(const b of crows)if(!b.gone&&b.z<.55&&Math.hypot(b.x-x,b.y-y)<rad)return true;
 for(const g of royals)if(!g.gone&&g.st!=='wait'&&g.z<.6&&Math.hypot(g.x-x,g.y-y)<rad)return true;
 for(const h of hawks)if(Math.hypot((h.x||0)-x,(h.y||0)-y)<rad*1.4)return true;
 for(const b of blasts)if(Math.hypot(b.c+.5-x,b.r+.5-y)<2.2)return true;return false}
function stepCritter(c,dt){c.t-=dt;
 const move=()=>{const dx=c.tx-c.x,dy=c.ty-c.y,d=Math.hypot(dx,dy);if(d<.01)return true;const s=Math.min(d,c.sp*dt);c.x+=dx/d*s;c.y+=dy/d*s;c.run+=s;return false};
 if(c.k==='sq'){
  switch(c.st){
  case'hide':c.a=Math.max(0,c.a-dt*3);if(c.t<=0&&!birdNear(c.cx,c.cy,1.4)){const p=critSpot(c.cx,c.cy,.3);c.x=p.x;c.y=p.y;c.n=2+(Math.random()*3|0);c.st='pause';c.t=.4+Math.random()*.8}break;
  case'pause':c.a=Math.min(1,c.a+dt*3);c.flick=(c.flick||0)+dt;
   if(birdNear(c.cx,c.cy,1.2)){const p=critSpot(c.cx,c.cy,.12);critGo(c,p.x,p.y,1.6,'leave');break}
   if(c.t<=0){if(c.n-->0){const p=critSpot(c.cx,c.cy,.32);critGo(c,p.x,p.y,.9+Math.random()*.5,'dash')}else{const p=critSpot(c.cx,c.cy,.1);critGo(c,p.x,p.y,.9,'leave')}}break;
  case'dash':c.a=Math.min(1,c.a+dt*3);if(move()){c.st='pause';c.t=.6+Math.random()*1.6;c.flick=0}break;
  case'leave':if(move()||c.a<=0){c.st='hide';c.t=7+Math.random()*14}c.a=Math.max(0,c.a-dt*1.5);break}
  return}
 switch(c.st){
 case'bask':c.a=Math.min(1,c.a+dt*2);c.look+=(Math.sin(c.t*2.1)*.5-c.look)*Math.min(1,dt*2);
  if(birdNear(c.x,c.y,1.3)){const a=Math.atan2(c.y-c.cy,c.x-c.cx)+(Math.random()-.5)*1.2;critGo(c,c.cx+Math.cos(a)*.47,c.cy+Math.sin(a)*.47,1.9,'flee');break}
  if(c.t<=0){if(Math.random()<.15){const a=Math.random()*6.28;critGo(c,c.cx+Math.cos(a)*.47,c.cy+Math.sin(a)*.47,1.5,'flee')}else{const p=critSpot(c.cx,c.cy,.2);critGo(c,p.x,p.y,1.1+Math.random()*.6,'dart')}}break;
 case'dart':if(move()){c.st='bask';c.t=1.5+Math.random()*5}break;
 case'flee':if(move()){c.st='gone';c.t=4+Math.random()*8}c.a=Math.max(0,c.a-dt*.8);break;
 case'gone':c.a=0;if(c.t<=0&&!birdNear(c.cx,c.cy,1.6)){const a=Math.random()*6.28;c.x=c.cx+Math.cos(a)*.47;c.y=c.cy+Math.sin(a)*.47;const p=critSpot(c.cx,c.cy,.2);critGo(c,p.x,p.y,1.2,'back')}else if(c.t<=0)c.t=1;break;
 case'back':c.a=Math.min(1,c.a+dt*2.5);if(move()){c.st='bask';c.t=2+Math.random()*5}break}}
function drawSquirrel(x,c){const run=c.st==='dash'||c.st==='leave',b=run?Math.sin(performance.now()/45)*.012:0,fl=c.st==='pause'?Math.sin((c.flick||0)*14)*Math.max(0,1-(c.flick||0)*1.5)*.5:0;
 x.save();x.translate(c.x,c.y);x.rotate(c.h);x.scale(1.35,1.35);x.globalAlpha=c.a;
 x.fillStyle='rgba(20,40,16,.25)';x.beginPath();x.ellipse(-.01,.02,.06,.03,0,0,7);x.fill();
 /* bushy tail curling behind */
 x.fillStyle='#b0703f';x.beginPath();x.ellipse(-.075,0,.05,.032,fl,0,7);x.fill();x.fillStyle='#d9a36b';x.beginPath();x.ellipse(-.085,0,.028,.016,fl,0,7);x.fill();
 /* body and head */
 x.fillStyle='#9a5a2e';x.beginPath();x.ellipse(b,0,.04,.024,0,0,7);x.fill();x.beginPath();x.arc(.038+b,0,.018,0,7);x.fill();
 x.fillStyle='#f0d9b5';x.beginPath();x.ellipse(.005+b,0,.022,.01,0,0,7);x.fill();
 x.fillStyle='#9a5a2e';x.beginPath();x.arc(.04+b,-.014,.006,0,7);x.arc(.04+b,.014,.006,0,7);x.fill();
 x.fillStyle='#1d1d1b';x.beginPath();x.arc(.047+b,-.008,.0035,0,7);x.arc(.047+b,.008,.0035,0,7);x.fill();
 x.restore()}
function drawLizard(x,c){const moving=c.st==='dart'||c.st==='flee'||c.st==='back',g=moving?Math.sin(c.run*60):0;
 x.save();x.translate(c.x,c.y);x.rotate(c.h);x.scale(1.35,1.35);x.globalAlpha=c.a;
 x.strokeStyle='#5d7a2e';x.lineCap='round';
 /* legs swing as it runs */
 x.lineWidth=.008;x.beginPath();for(const[lx,s]of[[.02,1],[-.025,-1]])for(const sd of[-1,1]){const sw=g*s*sd*.012;x.moveTo(lx,0);x.lineTo(lx+.012+sw,sd*.03)}x.stroke();
 /* tail, wagging with the stride */
 x.lineWidth=.012;x.beginPath();x.moveTo(-.04,0);x.quadraticCurveTo(-.075,g*.02+.01*Math.sin(c.look*2),-.11,g*-.015);x.stroke();
 x.fillStyle='#6f9139';x.beginPath();x.ellipse(0,0,.045,.016,0,0,7);x.fill();
 x.save();x.translate(.042,0);x.rotate(c.look*.5);x.beginPath();x.ellipse(.008,0,.017,.012,0,0,7);x.fill();
 x.fillStyle='#1d1d1b';x.beginPath();x.arc(.012,-.007,.0028,0,7);x.arc(.012,.007,.0028,0,7);x.fill();x.restore();
 x.strokeStyle='#c9d97a';x.lineWidth=.005;x.beginPath();x.moveTo(-.035,0);x.lineTo(.035,0);x.stroke();
 x.restore()}
function drawCritters(x){if(!plot)return;if(critPlot!==plot){critters=makeCritters();critPlot=plot}
 const now=performance.now()/1000,dt=Math.min(.05,Math.max(0,now-(critLast||now)));critLast=now;
 for(const c of critters){stepCritter(c,dt);if(c.a<=.01)continue;if(c.k==='sq')drawSquirrel(x,c);else drawLizard(x,c)}}
