/* ---------- crows ---------- */
function mkCrow(x,y,st){const kind=pickKind();return{kind,x,y,z:.95,vx:0,vy:0,h:R()*6.28,st,stT:0,phase:R()*6.28,flapAmt:0,tuck:0,bank:0,seed:R()*10,fear:0,bold:.72+R()*.6,size:(.92+R()*.16)*CK[kind].scale,or:3.5+R()*5,od:R()<.85?1:-1,ct:null,key:null,r:0,c:0,tx:x,ty:y,zl:0,gut:0,cap:(25+R()*25)*lvl().hunger*(kind===3?2:1),fed:0,mem:[],peck:0,pk:R()*6,alert:false,alertT:R()*2,look:0,walkT:0,wx:x,wy:y,boost:0,sat:false,sit:0,fd:[1,0],fdur:1,ex:0,ey:0,gone:false,scout:false,scared:0,quit:2+(R()<.5?1:0),src:null,slow:false,counted:false}}
/* how much a bird weighs the defences when it picks a tile: ravens hunt for the weakest spots */
const wary=c=>c.kind===1?2.6:c.kind===2?2:2.2;
/* no food preference: every crop looks the same, so the only question is how well it's guarded */
const want=(c,cp)=>1;
/* ravens are never scared off, but heavy overlapping defences slow them right down */
const ravenSlow=f=>1/(1+Math.max(0,f-.6)*1.6);
function release(c){if(c.key!=null){claims[c.key]=Math.max(0,(claims[c.key]||0)-1);c.key=null}}
function setTarget(c,r,q){release(c);c.key=r*W+q;claims[c.key]=(claims[c.key]||0)+1;c.r=r;c.c=q;const tree=CROPS[crops[r][q].t].tree;
 c.tx=q+.5+(R()-.5)*.5;c.ty=r+.5+(R()-.5)*.5;c.zl=tree?.36:0;c.st='dive';c.stT=0;c.sat=false;c.wx=c.tx;c.wy=c.ty}
/* the longer a raid goes on, the hungrier and bolder the flock */
function chooseTarget(c){let best=null,bs=-1e9;const hunger=Math.min(1.2,sim.rt*.025),w=wary(c);
 for(let r=0;r<W;r++)for(let q=0;q<W;q++){const cp=crops[r][q];if(!cp||cp.hp<6)continue;const C=CROPS[cp.t],x=q+.5,y=r+.5;
  let s=want(c,cp)*(.55+cp.hp/220)+hunger*.4-Math.hypot(x-c.x,y-c.y)*.04;
  if(w)s-=fearAt(x,y,C.tree?.36:0).f*w/c.bold*(1-hunger*.5);
  if(c.kind!==3&&sim.spookF&&sim.spookF[farmOf(r,q)])s-=5;
  for(const m of c.mem){const d=Math.hypot(x-m.x,y-m.y);if(d<2)s-=.6*m.w*(1-d/2)}
  const k=r*W+q;s-=(claims[k]||0)*.5;
  let soc=-sim.gc[k];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)if(inb(r+a,q+b))soc+=sim.gc[(r+a)*W+q+b];
  s+=Math.min(3,soc)*.12+R()*.6;if(s>bs){bs=s;best={r,q}}}
 return(!best||(bs<-1&&c.kind!==3))?null:best}
function chooseNear(c){let best=null,bs=-1e9;const w=wary(c);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const r=c.r+a,q=c.c+b,cp=crops[r]?.[q];if(!cp||cp.hp<6)continue;
 const s=want(c,cp)*cp.hp/100-(w?fearAt(q+.5,r+.5,0).f*w*1.25:0)-(claims[r*W+q]||0)*.4;if(s>bs){bs=s;best={r,q}}}return bs>0||(best&&c.kind===3)?best:null}
function commit(c){const t=chooseTarget(c);if(!t){c.fails=(c.fails||0)+1;if(c.fails>=5&&sim.phase==='raid'){depart(c,'off');return}c.ct=1.5+R()*3;if(c.st!=='perch')c.st='circle';else c.sit=1.5+R()*2;return}setTarget(c,t.r,t.q)}
function takeoff(c){release(c);c.st='circle';c.stT=0;c.ct=1.2+R()*3;c.boost=.7;c.sat=false}
function depart(c,why){if(c.st==='depart')return;if(raidOn()&&!c.counted){c.counted=true;const o=sim.out[c.kind]||(sim.out[c.kind]={off:0,ate:0});why==='off'?o.off++:o.ate++}
 release(c);c.st='depart';c.stT=0;const a=R()*6.28;c.ex=W/2+Math.cos(a)*(W+4);c.ey=W/2+Math.sin(a)*(W+4);c.boost=.6;c.sat=false}
function goPerch(c){const ts=[];for(let r=0;r<W;r++)for(let q=0;q<W;q++)if(plot.g[r][q]==='tree')ts.push([r,q]);if(!ts.length)return false;
 ts.sort((a,b)=>Math.hypot(a[1]-c.x,a[0]-c.y)-Math.hypot(b[1]-c.x,b[0]-c.y));const[r,q]=ts[R()*Math.min(2,ts.length)|0];
 c.st='perch';c.stT=0;c.sat=false;c.tx=q+.5+(R()-.5)*.5;c.ty=r+.5+(R()-.5)*.5;c.zl=.45;c.sit=2+R()*3;return true}
function flee(c){release(c);const s=c.src;let dx=c.x-(s?s.x:c.x+R()-.5),dy=c.y-(s?s.y:c.y+R()-.5),a=Math.atan2(dy,dx)+(R()-.5);
 c.fd=[Math.cos(a),Math.sin(a)];c.st='flee';c.stT=0;c.fdur=1.2+R();c.vx=c.fd[0]*3;c.vy=c.fd[1]*3;c.sat=false;c.fear=0;c.scared++;
 c.mem.push({x:c.x,y:c.y,w:1});sim.flees++;scareMark(c);{const f=farmOf(Math.floor(c.y),Math.floor(c.x));if(f>=0)sim.alarmF[f]++}if(s)s.scares++;rings.push({x:c.x,y:c.y,t:0});
 for(const o of crows){if(o===c||o.gone)continue;if(Math.hypot(o.x-c.x,o.y-c.y)<2.5)o.mem.push({x:c.x,y:c.y,w:.3});if(o.kind!==1)continue;if(o.st!=='ground'&&o.st!=='dive'&&o.st!=='perch')continue;const dd=Math.hypot(o.x-c.x,o.y-c.y);if(dd<2.4){o.fear+=.72*(1-dd/2.4);o.src=o.src||s}}}
function spawnRaid(){const n=flockSize()-crows.length,side=R()*4|0;
 for(let i=0;i<n;i++){let x,y;const o=(R()-.5)*W*.6,b=-M-2-R()*5;
  if(side===0){x=b;y=W/2+o}else if(side===1){x=W-b;y=W/2+o}else if(side===2){x=W/2+o;y=b}else{x=W/2+o;y=W-b}
  const c=mkCrow(x,y,'transit');c.vx=(W/2-x)*.25;c.vy=(W/2-y)*.25;crows.push(c)}
 for(const c of crows){c.ct=null;c.scared=0;c.gut=0;c.mem=[];c.counted=false}
 /* give the flock exactly the announced mix */
 const mix=waveMix(),bag=[];for(const k of[1,2,3])for(let i=0;i<mix[k];i++)bag.push(k);
 for(let i=bag.length-1;i>0;i--){const j=R()*(i+1)|0;[bag[i],bag[j]]=[bag[j],bag[i]]}
 crows=crows.filter(c=>!c.gone).slice(0,bag.length);crows.forEach((c,i)=>{const k=bag[i];if(c.kind!==k){c.size*=CK[k].scale/CK[c.kind].scale;c.cap*=(k===3?2:1)/(c.kind===3?2:1);c.kind=k}});
 sim.k1=crows.filter(c=>c.kind===1).length;sim.thr=Math.max(3,sim.k1*.1)}

const isAir=o=>o.st==='transit'||o.st==='circle'||o.st==='flee'||o.st==='depart'||o.st==='dive'||(o.st==='perch'&&!o.sat);
const angD=(a,b)=>{let d=a-b;while(d>Math.PI)d-=6.2832;while(d<-Math.PI)d+=6.2832;return d};
function updCrow(c,dt){
 c.stT+=dt;c.boost=Math.max(0,c.boost-dt);for(const m of c.mem)m.w*=Math.exp(-dt/25);
 const low=c.z<.75&&(c.st==='dive'||c.st==='ground'||c.st==='perch');
 const F=low?fearAt(c.x,c.y,c.z):{f:0,src:null};c.rs=c.kind===3?ravenSlow(F.f):1;
 c.slow=c.kind===2&&F.f>.05;
 if(c.kind===3&&c.st==='ground'&&c.rs<.3&&c.stT>2.5&&raidOn()){c.mem.push({x:c.x,y:c.y,w:1});takeoff(c);c.ct=.4}
 if(c.kind===1){c.fear+=(F.f-c.fear)*Math.min(1,dt*4);if(F.src)c.src=F.src;
  if(low&&c.fear>.35*c.bold&&raidOn()&&sim.phase!=='depart')flee(c)}
 let dvx=0,dvy=0,zt=c.z,zr=2.2,hz=0,tuck=0,gain=3,vmax=3.2;
 const seek=(x,y,sp)=>{const dx=x-c.x,dy=y-c.y,d=Math.hypot(dx,dy)||1;dvx=dx/d*sp;dvy=dy/d*sp;return d};
 switch(c.st){
 case'transit':{const d=seek(sim.cx,sim.cy,3.2);zt=.95;hz=((sim.t+c.seed)%1.9)<1.1?3.4:0;if(d<6){c.st='circle';c.stT=0}break}
 case'circle':{const ox=c.x-sim.cx,oy=c.y-sim.cy,d=Math.hypot(ox,oy)||1,rc=(c.or-d)*.6;
  const tx=-oy/d*c.od+ox/d*rc,ty=ox/d*c.od+oy/d*rc,m=Math.hypot(tx,ty)||1;dvx=tx/m*2.7;dvy=ty/m*2.7;vmax=3;
  zt=.78+.18*Math.sin(sim.t*.5+c.seed);hz=((sim.t*.7+c.seed*3)%4)<.6?3.2:0;
  if(sim.phase==='raid'){if(c.ct==null)c.ct=.5+R()*4;c.ct-=dt;if(c.ct<=0)commit(c)}break}
 case'dive':case'perch':{
  if(c.st==='dive'){const cp=crops[c.r][c.c];if(!cp||cp.hp<=0){const t=chooseNear(c);if(t)setTarget(c,t.r,t.q);else{takeoff(c);break}}}
  if(c.st==='perch'&&c.sat){c.vx=c.vy=0;zt=c.zl;c.sit-=dt;if(c.sit<=0){if(sim.phase==='raid'||sim.phase==='scout')commit(c);else takeoff(c)}break}
  const d=seek(c.tx,c.ty,Math.min(3.4,.5+Math.hypot(c.tx-c.x,c.ty-c.y)*1.5)*(c.rs||1));gain=d<1?6:3.5;vmax=3.4;
  zt=d<.35?c.zl:Math.min(.92,c.zl+d*.22);zr=d<.6?6:2.4;tuck=d>1.3?.65:0;hz=d<.8?6.2:0;
  if(d<.07&&Math.abs(c.z-c.zl)<.07){c.vx=c.vy=0;c.z=c.zl;if(c.st==='dive'){c.st='ground';c.stT=0;c.walkT=.5+R();c.wx=c.x;c.wy=c.y}else c.sat=true}
  break}
 case'ground':{c.vx=c.vy=0;zt=c.zl;const cp=crops[c.r][c.c];
  if(!cp||cp.hp<=0){const t=chooseNear(c);if(t&&c.gut<c.cap){setTarget(c,t.r,t.q);c.boost=.3}else takeoff(c);break}
  c.alertT-=dt;if(c.alertT<=0){c.alert=!c.alert;c.alertT=c.alert?(c.slow?.9:.4)+R()*.7:(c.slow?.8:1.4)+R()*(c.slow?1.5:3);if(c.alert)c.look=(R()-.5)*2}
  if(!c.alert){const p=Math.sin(c.pk);c.pk+=dt*15.5*(c.slow?.3:1)*(c.rs||1);const s=Math.sin(c.pk);c.peck=Math.max(0,s);c.look*=.9;
   if(p<.9&&s>=.9){const dmg=3.4*CROPS[cp.t].appeal*(cp.t==='eggs'?1.8:1)*c.bold*(.8+R()*.4)*(c.kind===3?2.2:1);{const h0=cp.hp;cp.hp=Math.max(0,cp.hp-dmg);if(sim.heatE)sim.heatE[c.r*W+c.c]+=h0-cp.hp}c.gut+=dmg;c.dmg=(c.dmg||0)+dmg;
    const hx=c.x+Math.cos(c.h)*.22,hy=c.y+Math.sin(c.h)*.22;for(let i=0;i<2;i++)parts.push({x:hx,y:hy,z:c.z,vx:(R()-.5)*.8,vy:(R()-.5)*.8,vz:.6+R()*.8,life:.6,col:CROPS[cp.t].color})}}
  else c.peck*=.8;
  c.fed+=dt;c.walkT-=dt;if(c.walkT<=0){c.walkT=c.kind===2?.5+R():1+R()*2.5;const wr=c.kind===2?.75:.55;c.wx=c.c+.5+(R()-.5)*wr;c.wy=c.r+.5+(R()-.5)*wr}
  const wx=c.wx-c.x,wy=c.wy-c.y,wd=Math.hypot(wx,wy);
  if(wd>.03){const sp=Math.min(c.kind===2?.55:.3,wd*3)*(c.rs||1);c.x+=wx/wd*sp*dt;c.y+=wy/wd*sp*dt;c.h+=angD(Math.atan2(wy,wx),c.h)*Math.min(1,dt*8)}
  if(c.gut>=c.cap){sim.full++;depart(c,'full')}
  break}
 case'flee':{dvx=c.fd[0]*6;dvy=c.fd[1]*6;vmax=6.2;gain=5;zt=1;zr=3;hz=c.stT<1?6:4.2;
  if(c.stT>c.fdur){if(sim.phase==='depart')depart(c,'time');else if(c.scared>=c.quit){sim.quit++;depart(c,'off')}else if(!(R()<.35&&goPerch(c))){c.st='circle';c.stT=0;c.ct=2+R()*4}}break}
 case'depart':{const d=seek(c.ex,c.ey,4.4);vmax=4.6;zt=1;hz=((sim.t+c.seed)%1.6)<1.1?3.8:0;
  if(c.x<-M-1.5||c.y<-M-1.5||c.x>W+M+1.5||c.y>W+M+1.5||d<.5)c.gone=true;break}
 }
 if(c.kind===3&&(c.st==='transit'||c.st==='circle'||c.st==='depart'))hz=((sim.t*.4+c.seed*3)%5)<.9?2.6:0;
 if(c.boost>0)hz=Math.max(hz,5.5);
 if(isAir(c)){
  let bx=0,by=0,ax=0,ay=0,cx=0,cy=0,n=0;const coh=c.st==='transit'||c.st==='circle'||c.st==='depart';
  for(const o of crows){if(o===c||o.gone||!isAir(o))continue;const dx=o.x-c.x,dy=o.y-c.y,d2=dx*dx+dy*dy;if(d2>2.2)continue;const d=Math.sqrt(d2)||.01;
   if(d<.5&&Math.abs(o.z-c.z)<.35){bx-=dx/d*(.5-d)*10;by-=dy/d*(.5-d)*10}
   if(coh){ax+=o.vx;ay+=o.vy;cx+=dx;cy+=dy;n++}}
  if(n){bx+=(ax/n-c.vx)*.6+cx/n*.35;by+=(ay/n-c.vy)*.6+cy/n*.35}
  let fx=(dvx-c.vx)*gain+bx,fy=(dvy-c.vy)*gain+by;const fm=Math.hypot(fx,fy);if(fm>11){fx*=11/fm;fy*=11/fm}
  c.vx+=fx*dt;c.vy+=fy*dt;const sp=Math.hypot(c.vx,c.vy);if(sp>vmax){c.vx*=vmax/sp;c.vy*=vmax/sp}
  c.x+=c.vx*dt;c.y+=c.vy*dt;
  if(sp>.15){const oh=c.h;c.h+=angD(Math.atan2(c.vy,c.vx),c.h)*Math.min(1,dt*9);const w=angD(c.h,oh)/dt;c.bank+=(Math.max(-.7,Math.min(.7,w*.2))-c.bank)*Math.min(1,dt*5)}
 }else c.bank*=.9;
 c.z+=(zt-c.z)*Math.min(1,dt*zr);
 c.flapAmt+=((hz>0?1:0)-c.flapAmt)*Math.min(1,dt*7);if(hz>0)c.phase+=dt*hz*6.283*(c.kind===3?.7:c.kind===1?1.25:1);
 c.tuck+=(tuck-c.tuck)*Math.min(1,dt*4)}

/* the pumpkin head swivels to the nearest crow that has landed on a crop, else the nearest low bird, else it scans slowly.
   It turns at a set speed, so a bird behind it is safe until the head comes round. */
function updSC(s,dt){if(s.size!=='R'){if(s.headless)return;const reach=SC[s.size].r+.6;let best=null,bs=1e9;
  for(const c of crows){if(c.gone||c.z>.85)continue;const d=Math.hypot(c.x-s.x,c.y-s.y);if(d>reach)continue;
   const cp=crops[Math.floor(c.y)]?.[Math.floor(c.x)],sc=d-(c.z<.3&&cp&&cp.hp>0?50:0);if(sc<bs){bs=sc;best=c}}
  const want=best?Math.atan2(best.y-s.y,best.x-s.x):(s.idle??(s.idle=R()*6.28))+Math.sin(sim.t*.22+s.id)*1.7,cur=s.look??want,mx=(best?VIEW.turn[s.size]:VIEW.idle)*dt;
  s.look=cur+Math.max(-mx,Math.min(mx,angD(want,cur)));return}
 if(charting===s.id)return;if(s.held||s.cut){s.walk*=.9;return}const P=s.route,n=P.length;if(n<2){s.walk*=.9;return}
 const ox=s.x,oy=s.y,sp=.95;
 if(s.loop)s.u=(s.u+dt*sp)%n;else{s.u+=s.dir*dt*sp;if(s.u>=n-1){s.u=n-1;s.dir=-1}if(s.u<=0){s.u=0;s.dir=1}}
 const i=Math.min(Math.floor(s.u),n-1),f=s.u-i,a=P[i],b=P[(i+1)%n];
 s.x=a[1]+.5+(b[1]-a[1])*f;s.y=a[0]+.5+(b[0]-a[0])*f;
 const mx=s.x-ox,my=s.y-oy;if(Math.hypot(mx,my)>1e-4)s.hd+=angD(Math.atan2(my,mx),s.hd)*Math.min(1,dt*10);s.walk+=dt*7}
