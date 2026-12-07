/* ---------- the King Crow (round 3 on) lands on scarecrows and takes their heads off;
   the Queen Crow (round 4 on) lands on robots and pulls out their wiring, and on a farm with no working robots she eats, eggs first. Neither is ever scared,
   and they work their way round the farms in turn, each time picking the piece that guards the most crops. ---------- */
let royals=[];
const ROYAL={4:{from:3,work:2.6,delay:5,prey:s=>s.size!=='R'&&!s.headless},
 5:{from:4,work:3,delay:7,prey:s=>s.size==='R'&&!s.cut}};
const royalKinds=(rd=game.round)=>[4,5].filter(k=>rd>=ROYAL[k].from);
function mkRoyal(kind){const a=R()*6.28,d=W/2+M+7;
 return{kind,royal:true,x:W/2+Math.cos(a)*d,y:W/2+Math.sin(a)*d,z:1,vx:0,vy:0,h:a+Math.PI,st:'wait',stT:0,phase:R()*6.28,flapAmt:1,tuck:0,bank:0,
  seed:R()*10,size:CK[kind].scale,peck:0,look:0,tgt:null,farm:R()*4|0,ang:R()*6.28,gone:false,ex:0,ey:0}}
function resetRoyalDamage(){for(const s of scs){s.headless=false;s.cut=false;s.held=false;s.head=null}}
/* how many crops a piece is guarding right now */
function guards(s){const D=SC[s.size],r0=Math.floor(s.y-D.r),c0=Math.floor(s.x-D.r);let v=0;
 for(let r=r0;r<=r0+2*D.r+1;r++)for(let q=c0;q<=c0+2*D.r+1;q++){const cp=crops[r]?.[q];if(cp&&cp.hp>5&&Math.hypot(q+.5-s.x,r+.5-s.y)<D.r)v++}return v}
function royalTarget(c){const P=ROYAL[c.kind].prey;
 for(let i=0;i<4;i++){const f=(c.farm+i)%4;let best=null,bs=-1;
  for(const s of scs){if(s.team!==f||!P(s))continue;const v=guards(s)+R()*.5;if(v>bs){bs=v;best=s}}
  if(!best&&c.kind===5)best=feastTile(f);
  if(best){c.farm=(f+1)%4;return best}}
 return null}
/* a farm with no working robots left: the Queen eats, eggs first, then whatever crop is worth the most */
function feastTile(f){if(scs.some(s=>s.team===f&&s.size==='R'&&!s.cut))return null;
 const[r0,c0]=FO[f];let best=null,bs=-1;
 for(let r=r0;r<r0+N;r++)for(let q=c0;q<c0+N;q++){const cp=crops[r][q];if(!cp||cp.hp<=20)continue;
  const v=(cp.t==='eggs'?1000:0)+CROPS[cp.t].appeal*100+cp.hp*.5+R()*10;if(v>bs){bs=v;best={feast:true,team:f,r,q,x:q+.5,y:r+.5}}}
 return best}
const QFEAST=32;
function royalStrike(c,s){const t=s.team;
 if(c.kind===4){s.headless=true;sim.heads[t]++;const a=R()*6.28;s.head={x:s.x,y:s.y,tx:s.x+Math.cos(a)*.62,ty:s.y+Math.sin(a)*.62,rot:0,spin:(R()<.5?-1:1)*(5+R()*4),t:0};
  for(let i=0;i<16;i++)parts.push({x:s.x+(R()-.5)*.3,y:s.y+(R()-.5)*.3,z:.5,vx:(R()-.5)*2.4,vy:(R()-.5)*2.4,vz:1+R()*1.4,life:.9,col:i%3?'#dd7a27':'#e8c23a'})}
 else{s.cut=true;sim.wires[t]++;
  for(let i=0;i<20;i++)parts.push({x:s.x+(R()-.5)*.25,y:s.y+(R()-.5)*.25,z:.4,vx:(R()-.5)*3,vy:(R()-.5)*3,vz:1.2+R()*1.6,life:.7,col:i%2?'#ffe36a':'#8fe6f2'})}
 rings.push({x:s.x,y:s.y,t:0});
 /* the whole neighbourhood notices: crows nearby lose their fear of that spot */
 for(const o of crows)if(!o.gone)o.mem=o.mem.filter(m=>Math.hypot(m.x-s.x,m.y-s.y)>SC[s.size].r)}
function updRoyal(c,dt){c.stT+=dt;const K=ROYAL[c.kind];let tx=c.x,ty=c.y,tz=1,sp=3.6,flap=1;
 if(sim.phase==='depart'&&c.st!=='depart'&&c.st!=='wait'){if(c.tgt)c.tgt.held=false;c.tgt=null;c.st='depart';c.stT=0;const a=R()*6.28;c.ex=W/2+Math.cos(a)*(W+6);c.ey=W/2+Math.sin(a)*(W+6)}
 switch(c.st){
 case'wait':if(sim.phase==='depart'){c.gone=true;return}
  if((sim.phase==='scout'||sim.phase==='raid')&&sim.rt>K.delay){c.st='lift';c.stT=1}else return;break;
 case'lift':tz=1;if(c.stT>.7){const s=royalTarget(c);if(s){c.tgt=s;c.st='fly';c.stT=0}else{c.st='circle';c.stT=0}}break;
 case'circle':c.ang+=dt*.5;tx=sim.cx+Math.cos(c.ang)*6;ty=sim.cy+Math.sin(c.ang)*6;tz=1;
  if(c.stT>2){c.stT=0;const s=royalTarget(c);if(s){c.tgt=s;c.st='fly'}}break;
 case'fly':{const s=c.tgt;
  if(s&&s.feast){const cp=crops[s.r][s.q];if(!cp||cp.hp<=0){c.tgt=null;c.st='lift';c.stT=0;break}
   tx=s.x;ty=s.y;const d=Math.hypot(tx-c.x,ty-c.y);tz=d<.25?.12:Math.min(1,.12+d*.3);sp=d<1.5?Math.max(1.4,d*2.4):4.8;flap=d<1.2?1:.6;
   if(d<.05&&Math.abs(c.z-.12)<.06){c.st='work';c.stT=0}break}
  if(!s||!scs.includes(s)||!K.prey(s)){if(s)s.held=false;c.tgt=null;c.st='lift';c.stT=0;break}
  tx=s.x;ty=s.y;const d=Math.hypot(tx-c.x,ty-c.y);tz=d<.25?.48:Math.min(1,.48+d*.25);sp=d<1.5?Math.max(1.4,d*2.4):4.8;if(d<1.3)s.held=true;flap=d<1.2?1:.6;
  if(d<.05&&Math.abs(c.z-.48)<.06){c.st='work';c.stT=0;s.held=true}break}
 case'work':{const s=c.tgt;
  if(s&&s.feast){const cp=crops[s.r][s.q];c.x=s.x;c.y=s.y;c.vx=c.vy=0;c.z=.12;flap=0;
   c.peck=Math.max(0,Math.sin(c.stT*14));c.look=Math.sin(c.stT*2.3)*.4;
   if(cp&&cp.hp>0){const was=cp.hp;cp.hp=Math.max(0,cp.hp-QFEAST*dt);if(sim.heatE)sim.heatE[s.r*W+s.q]+=was-cp.hp;
    if(R()<dt*6)parts.push({x:s.x+(R()-.5)*.3,y:s.y+(R()-.5)*.3,z:.15,vx:(R()-.5)*1.2,vy:(R()-.5)*1.2,vz:.6+R()*.8,life:.6,col:CROPS[cp.t].color});
    if(cp.hp<=0&&was>0&&sim.feast)sim.feast[s.team]++}
   if(!cp||cp.hp<=0){c.tgt=null;c.st='lift';c.stT=0;c.peck=0;c.look=0;c.vx=Math.cos(c.h)*1.5;c.vy=Math.sin(c.h)*1.5}
   break}
  if(!s||!scs.includes(s)){c.st='lift';c.stT=0;break}
  c.x=s.x;c.y=s.y;c.vx=c.vy=0;c.z=.48;flap=0;
  /* the King wrenches at the pumpkin, the Queen picks at the panel */
  c.peck=Math.max(0,Math.sin(c.stT*(c.kind===4?9:16)));c.look=Math.sin(c.stT*3.1)*(c.kind===4?.9:.5);c.h+=Math.sin(c.stT*7)*dt*(c.kind===4?2.2:.8);
  if(c.kind===5&&R()<dt*5)parts.push({x:s.x+(R()-.5)*.2,y:s.y+(R()-.5)*.2,z:.4,vx:(R()-.5)*1.5,vy:(R()-.5)*1.5,vz:1+R(),life:.4,col:'#ffe36a'});
  if(c.stT>K.work){royalStrike(c,s);s.held=false;c.tgt=null;c.st='lift';c.stT=0;c.peck=0;c.look=0;c.vx=Math.cos(c.h)*1.5;c.vy=Math.sin(c.h)*1.5}
  break}
 case'depart':tx=c.ex;ty=c.ey;sp=4.6;tz=1;if(Math.hypot(c.ex-c.x,c.ey-c.y)<.6||c.x<-M-3||c.y<-M-3||c.x>W+M+3||c.y>W+M+3)c.gone=true;break}
 if(c.st!=='work'){const dx=tx-c.x,dy=ty-c.y,d=Math.hypot(dx,dy)||1,v=Math.min(sp,d*3);
  c.vx+=(dx/d*v-c.vx)*Math.min(1,dt*3.5);c.vy+=(dy/d*v-c.vy)*Math.min(1,dt*3.5);c.x+=c.vx*dt;c.y+=c.vy*dt;
  const s2=Math.hypot(c.vx,c.vy);if(s2>.2){const oh=c.h;c.h+=angD(Math.atan2(c.vy,c.vx),c.h)*Math.min(1,dt*5);const w=angD(c.h,oh)/dt;c.bank+=(Math.max(-.6,Math.min(.6,w*.2))-c.bank)*Math.min(1,dt*4)}
  c.z+=(tz-c.z)*Math.min(1,dt*3)}
 c.flapAmt+=(flap-c.flapAmt)*Math.min(1,dt*5);c.phase+=dt*(c.st==='fly'&&c.z<.7?3.4:2)*6.283*.55}
function updHeads(dt){for(const s of scs){const h=s.head;if(!h||h.t>=1)continue;h.t=Math.min(1,h.t+dt*1.8);const e=1-(1-h.t)*(1-h.t);h.x=s.x+(h.tx-s.x)*e;h.y=s.y+(h.ty-s.y)*e;h.rot+=h.spin*dt*(1-h.t)}}
