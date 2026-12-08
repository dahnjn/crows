
/* ---------- state ---------- */
let hens=[],henId=1,plot=null,crops=[],own=[],scs=[],crows=[],parts=[],rings=[],claims={},scId=1,charting=null,flash=null,hawks=[],blasts=[];
let sim={phase:'idle',t:0,rt:0,cx:W/2,cy:W/2,speed:1,scoutT:0,flees:0,alarmF:[0,0,0,0],spookF:[0,0,0,0],quit:0,full:0,out:{},gc:new Int16Array(W*W)};
const TEAMNAMES=['Your Farm',"Zuckerman's Farm",'Manor Farm','Cold Comfort Farm'];
const defTeams=()=>TEAMNAMES.map(name=>({name,hawks:0,total:0,last:0}));
let game={mode:'lobby',round:1,team:0,cpu:[false,true,true,true],setupSecs:0,left:0,paused:false,cd:0,sound:true,teams:defTeams(),rounds:[]};
let mkI=0,mkList=[],mkTimer=0,mkHand=false,scAxis=0,tool={kind:'crop',v:'corn'},hover=null,showFear=false,cropAll=true,dirtyT=new Set(),painting=false,lastPaint=null;
let S=30,DPR=1,SZ=600,cam={x:-M,y:-M,w:W+2*M},camT={...cam},camMoving=true;
const lvl=()=>LEVELS[Math.min(ROUNDS,game.round)-1];
const blank=()=>Array.from({length:W},()=>Array(W).fill(null));
const usable=(r,c)=>inb(r,c)&&plot.g[r][c]==='soil';
function pickKind(){const s=lvl().share,u=R();return u<s[0]?1:u<s[0]+s[1]?2:3}
function camFor(t){if(t<0)return{x:-M,y:-M,w:W+2*M};const[r0,c0]=FO[t];return{x:c0-1,y:r0-1.4,w:N+2.2}}
function setCam(t,snap){camT=camFor(t);if(snap){cam={...camT};S=SZ/cam.w;cropAll=true}camMoving=true}

function newPlots(seed){const g=Array.from({length:W},()=>Array(W).fill('path'));
 for(let t=0;t<4;t++){const p=genPlot(seed+'/'+t)||genPlot(seed+'/'+t+'x'),[r0,c0]=FO[t];for(let r=0;r<N;r++)for(let c=0;c<N;c++)g[r0+r][c0+c]=p.g[r][c]}
 plot={g,seed,salt:hashStr(seed+'#')|0};crops=blank();hens=[];own=blank();scs=[];claims={};charting=null;$('#chart').hidden=true;
 crows=crows.filter(c=>!c.gone);if(crows.length<8)for(let i=crows.length;i<8;i++)crows.push(mkCrow(W/2+(R()-.5)*10,W/2+(R()-.5)*10,'circle'));
 renderTerrain();cropAll=true}

/* ---------- farm ---------- */
function teamValue(){const t=[0,0,0,0],by=[{},{},{},{}];for(let r=0;r<W;r++)for(let c=0;c<W;c++){const cp=crops[r][c];if(!cp)continue;const f=farmOf(r,c),v=left(cp);t[f]+=v;by[f][cp.t]=(by[f][cp.t]||0)+v}return{t,by}}
/* each wave is announced before planting: its size is set by the round, its mix by the round's shares */
const WAVE=[96,112,128,160,204];
function flockSize(){return WAVE[Math.min(ROUNDS,game.round)-1]}
function waveMix(){const n=flockSize(),s=lvl().share,raw=s.map(v=>v*n),k=raw.map(Math.floor);let left=n-k.reduce((a,b)=>a+b,0);
 raw.map((v,i)=>[v-k[i],i]).sort((a,b)=>b[0]-a[0]).forEach(([,i])=>{if(left>0&&s[i]>0){k[i]++;left--}});return{1:k[0],2:k[1],3:k[2]}}
const SOLO=[1,.82,.66,.52,.42],OVER=[.7,.78,.9,1,1.1];
/* a scarecrow only scares what it is looking at: a cone of vision (half-angle VIEW.half, soft edge VIEW.fade) around its head's facing.
   Birds behind it are safe. Robots still sense all round. full=true ignores facing (setup view, computer planning). */
const VIEW={half:.9,fade:.35,turn:{S:1.25,M:1,L:.8},idle:.5};
function fearAt(x,y,z,full){let sum=0,best=0,src=null,n=0;
 for(const s of scs){if(s.headless||s.cut)continue;const D=SC[s.size],reach=D.r*(1-z*.5),dx=x-s.x,dy=y-s.y;if(dx>reach||dx<-reach||dy>reach||dy<-reach)continue;const d=Math.hypot(dx,dy);if(d>=reach)continue;
  let v=1;if(!full&&s.size!=='R'&&s.look!=null&&d>.3){const off=Math.abs(angD(Math.atan2(dy,dx),s.look));v=off<VIEW.half?1:off<VIEW.half+VIEW.fade?1-(off-VIEW.half)/VIEW.fade:0;if(!v)continue}
  const f=D.fear*(1-d/reach)*.62*v;sum+=f;n++;if(f>best){best=f;src=s}}
 /* one ring alone is weak, and gets weaker every round as the birds grow bolder; rings that overlap protect far more, and that matters more every round */
 const i=Math.min(ROUNDS,game.round)-1;return{f:n>1?sum*(1+OVER[i]*(n-1)):sum*SOLO[i],src}}

/* ---------- placement: only the team whose turn it is, only on its own farm ---------- */
const raidOn=()=>sim.phase!=='idle'&&sim.phase!=='done';
const canEdit=()=>game.mode==='setup'&&(!LIVE||LIVE.canEdit());
function nope(r,c){flash={r,c,t:0}}
function removeSC(id){const s=scs.find(s=>s.id===id);if(!s)return;for(const[r,c]of s.cells.concat(s.route||[]))own[r][c]=null;scs=scs.filter(x=>x.id!==id);if(charting===id)endChart()}
function claim(s,cells){for(const[r,c]of cells){if(own[r][c]&&own[r][c]!==s.id)removeSC(own[r][c]);if(crops[r][c])dirtyT.add(r*W+c);crops[r][c]=null;own[r][c]=s.id}regroupHens()}
function fits(cells,t){return cells.every(([r,c])=>usable(r,c)&&farmOf(r,c)===t)}
function setCrop(r,c,v){crops[r][c]=v;dirtyT.add(r*W+c)}
/* chickens: teams paint coop tiles; every three touching coop tiles house one chicken, which lays an egg on each of them */
function regroupHens(){const old=hens;hens=[];
 for(let t=0;t<4;t++){const[r0,c0]=FO[t],seen=new Set(),mine=old.filter(h=>h.team===t);
  for(let r=r0;r<r0+N;r++)for(let c=c0;c<c0+N;c++){const cp=crops[r][c];if(!cp||cp.t!=='eggs'||seen.has(r*W+c))continue;
   const comp=[],q=[[r,c]];seen.add(r*W+c);
   while(q.length){const[a,b]=q.shift();comp.push([a,b]);for(const[u,v]of DIRS){const A=a+u,B=b+v;if(farmOf(A,B)!==t||seen.has(A*W+B))continue;const o=crops[A][B];if(o&&o.t==='eggs'){seen.add(A*W+B);q.push([A,B])}}}
   for(let i=0;i<comp.length;i++){const[a,b]=comp[i],o=crops[a][b],full=i<comp.length-comp.length%3;
    const was=o.hen;o.hen=0;if(!full){o.hp=0;if(was)dirtyT.add(a*W+b);continue}
    if(i%3===0){const cells=comp.slice(i,i+3),h=mine.shift()||{id:henId++,team:t,x:b+.5,y:a+.5,tx:b+.5,ty:a+.5,h:R()*6.28,walk:0,wait:R(),peck:0,flap:0,seed:R()*99};
     h.cells=cells;const inside=cells.some(([u,v])=>Math.floor(h.y)===u&&Math.floor(h.x)===v);if(!inside){h.x=h.tx=cells[1][1]+.5;h.y=h.ty=cells[1][0]+.5}hens.push(h)}
    o.hen=hens[hens.length-1].id;if(!was||o.hp<=0){o.hp=100;o.b=-1}dirtyT.add(a*W+b)}}}}
function updHen(h,dt){let near=null,nd=1.3;for(const c of crows){if(c.gone||c.z>.5)continue;const d=Math.hypot(c.x-h.x,c.y-h.y);if(d<nd){nd=d;near=c}}
 h.flap=Math.max(near?1:0,h.flap-dt*2);
 if(near&&nd<.8){const a=Math.atan2(h.y-near.y,h.x-near.x);h.tx=h.x+Math.cos(a)*.5;h.ty=h.y+Math.sin(a)*.5;h.wait=0}
 if(h.wait>0){h.wait-=dt;h.peck=Math.max(0,Math.sin(sim.t*9+h.seed));if(h.wait<=0){const[r,c]=h.cells[(R()*3)|0];h.tx=c+.2+R()*.6;h.ty=r+.2+R()*.6}return}
 h.peck*=.8;const lo=h.cells.reduce((m,[r,c])=>[Math.min(m[0],c),Math.min(m[1],r),Math.max(m[2],c+1),Math.max(m[3],r+1)],[99,99,-1,-1]);
 h.tx=Math.min(lo[2]-.15,Math.max(lo[0]+.15,h.tx));h.ty=Math.min(lo[3]-.15,Math.max(lo[1]+.15,h.ty));
 const dx=h.tx-h.x,dy=h.ty-h.y,d=Math.hypot(dx,dy);if(d<.04){h.wait=.6+R()*1.8;return}
 const sp=near?1.1:.45;h.x+=dx/d*Math.min(d,sp*dt);h.y+=dy/d*Math.min(d,sp*dt);h.h+=angD(Math.atan2(dy,dx),h.h)*Math.min(1,dt*8);h.walk+=dt*sp*22}
function place(r,c,drag){
 if(!inb(r,c)||!canEdit())return;
 if(charting)return drag?chartDrag(r,c):chartStep(r,c);
 if(farmOf(r,c)!==game.team||!usable(r,c))return drag||nope(r,c);
 if(tool.kind==='erase'){if(own[r][c])removeSC(own[r][c]);else setCrop(r,c,null);return changed()}
 if(tool.kind==='crop'){
  if(own[r][c])return drag||nope(r,c);
  if(crops[r][c]&&crops[r][c].t===tool.v){if(!drag)setCrop(r,c,null)}else setCrop(r,c,{t:tool.v,hp:100,b:-1});
  return changed()}
 if(drag)return;
 const size=tool.v,t=game.team;
 if(size==='M'){const o=scs.find(s=>s.id===own[r][c]);if(o&&o.size==='M')return turnSC(o,r,c)}
 const cells=scCells(size,r,c,t),axis=size==='M'?scAxis:0;
 if(!cells)return nope(r,c);
 const s={id:scId++,team:t,size,cells,axis,x:0,y:0,hd:0,walk:0,u:0,dir:1,route:size==='R'?[[r,c]]:null,loop:false,scares:0};
 s.x=cells.reduce((a,p)=>a+p[1]+.5,0)/cells.length;s.y=cells.reduce((a,p)=>a+p[0]+.5,0)/cells.length;
 claim(s,cells);scs.push(s);if(size==='R'){charting=s.id;$('#chart').hidden=false}changed()}
function chartStep(r,c){const s=scs.find(x=>x.id===charting),P=s.route,end=P[P.length-1];
 const at=P.findIndex(p=>p[0]===r&&p[1]===c);
 if(at===0&&P.length>=4&&Math.abs(end[0]-r)+Math.abs(end[1]-c)===1){s.loop=true;return endChart()}
 if(at>=0){for(const p of P.splice(at+1))own[p[0]][p[1]]=null;return changed()}
 if(Math.abs(end[0]-r)+Math.abs(end[1]-c)!==1||!usable(r,c)||own[r][c]||farmOf(r,c)!==s.team)return nope(r,c);
 setCrop(r,c,null);own[r][c]=s.id;P.push([r,c]);changed()}
/* dragging a robot's walk: step onto free neighbouring tiles, drag back to undo, drag onto the start to close a loop */
function chartDrag(r,c){const s=scs.find(x=>x.id===charting);if(!s)return;const P=s.route,end=P[P.length-1];
 if(Math.abs(end[0]-r)+Math.abs(end[1]-c)!==1)return;
 const prev=P[P.length-2];if(prev&&prev[0]===r&&prev[1]===c){const p=P.pop();own[p[0]][p[1]]=null;return changed()}
 if(P.length>=4&&P[0][0]===r&&P[0][1]===c){s.loop=true;painting=false;return endChart()}
 if(!usable(r,c)||own[r][c]||farmOf(r,c)!==s.team)return;
 setCrop(r,c,null);own[r][c]=s.id;P.push([r,c]);changed()}
/* the tiles a new piece would take if dropped on r,c: a medium one runs sideways or upright as chosen */
function scCells(size,r,c,t){
 if(size==='S'||size==='R')return fits([[r,c]],t)?[[r,c]]:null;
 if(size==='M'){for(const[a,b]of scAxis?[[1,0],[-1,0]]:[[0,1],[0,-1]]){const q=[[r,c],[r+a,c+b]];if(fits(q,t))return q}return null}
 for(const[a,b]of[[0,0],[0,-1],[-1,0],[-1,-1]]){const q=[[r+a,c+b],[r+a,c+b+1],[r+a+1,c+b],[r+a+1,c+b+1]];if(fits(q,t))return q}return null}
/* tapping a placed medium scarecrow with the medium tool turns it a quarter, around the tile tapped */
function turnSC(s,r,c){const ax=1-s.axis,free=([u,v])=>usable(u,v)&&farmOf(u,v)===s.team&&(!own[u][v]||own[u][v]===s.id);
 for(const[a,b]of ax?[[1,0],[-1,0]]:[[0,1],[0,-1]]){const q=[[r,c],[r+a,c+b]];if(!q.every(free))continue;
  for(const[u,v]of s.cells)own[u][v]=null;s.cells=q;s.axis=ax;claim(s,q);
  s.x=(q[0][1]+q[1][1])/2+.5;s.y=(q[0][0]+q[1][0])/2+.5;scAxis=ax;return changed()}
 return nope(r,c)}
let carry=null;
function pieceTiles(s){const L=[];for(const p of s.cells.concat(s.route||[]))if(!L.some(q=>q[0]===p[0]&&q[1]===p[1]))L.push(p);return L}
function carryStart(r,c){if(charting||!canEdit()||tool.kind==='erase'||!inb(r,c)||farmOf(r,c)!==game.team)return false;
 const s=scs.find(x=>x.id===own[r][c]);if(!s||s.team!==game.team)return false;const P=s.route;
 if(s.size==='R'&&P&&P.length>=2){const e=P[P.length-1];if(e[0]===r&&e[1]===c){carry={edit:true,id:s.id,loop:s.loop,len:P.length,lr:r,lc:c};s.loop=false;charting=s.id;$('#chart').hidden=false;return true}}
 carry={id:s.id,r0:r,c0:c,lr:r,lc:c,dr:0,dc:0,ok:true};return true}
function carryMove(r,c){if(!carry||carry.edit)return;const s=scs.find(x=>x.id===carry.id);if(!s){carry=null;return}
 carry.lr=r;carry.lc=c;carry.dr=r-carry.r0;carry.dc=c-carry.c0;
 carry.ok=pieceTiles(s).every(([u,v])=>{u+=carry.dr;v+=carry.dc;return usable(u,v)&&farmOf(u,v)===s.team&&(!own[u][v]||own[u][v]===s.id)})}
function carryEnd(){const k=carry;carry=null;if(!k)return;const s=scs.find(x=>x.id===k.id);
 if(k.edit){if(s&&!s.loop&&k.loop&&s.route.length===k.len)s.loop=true;if(charting===k.id)endChart();return}
 if(!k.dr&&!k.dc)return place(k.r0,k.c0,false);
 if(!s||!k.ok)return nope(k.lr,k.lc);
 for(const[u,v]of pieceTiles(s))own[u][v]=null;
 const sh=([u,v])=>[u+k.dr,v+k.dc];s.cells=s.cells.map(sh);if(s.route)s.route=s.route.map(sh);
 claim(s,pieceTiles(s));s.x+=k.dc;s.y+=k.dr;s.u=0;s.dir=1;changed()}
function endChart(){const s=scs.find(x=>x.id===charting);charting=null;$('#chart').hidden=true;if(s){s.u=0;s.dir=1}changed()}
function changed(){regroupHens();renderRail();if(LIVE)LIVE.changed()}

function clearFarm(t){if(charting)endChart();for(const s of scs.filter(s=>s.team===t))removeSC(s.id);
 const[r0,c0]=FO[t];for(let r=r0;r<r0+N;r++)for(let c=c0;c<c0+N;c++){if(crops[r][c])setCrop(r,c,null);own[r][c]=null}regroupHens()}
function samplePlan(t){clearFarm(t);const[r0,c0]=FO[t],ok=(r,c)=>usable(r0+r,c0+c),free=(r,c)=>!own[r0+r][c0+c];
 const mk=(size,cells,route,loop,axis)=>{cells=cells.map(([r,c])=>[r0+r,c0+c]);route=route&&route.map(([r,c])=>[r0+r,c0+c]);
  const s={id:scId++,team:t,size,cells,axis:axis||0,x:0,y:0,hd:0,walk:0,u:0,dir:1,route:route||null,loop:!!loop,scares:0};
  const ref=route?[route[0]]:cells;s.x=ref.reduce((a,p)=>a+p[1]+.5,0)/ref.length;s.y=ref.reduce((a,p)=>a+p[0]+.5,0)/ref.length;claim(s,route||cells);scs.push(s)};
 const fitL=q=>q.every(([r,c])=>inb8(r,c)&&ok(r,c)&&free(r,c));
 let done=false;for(const[r,c]of[[3,3],[2,3],[3,2],[4,4],[2,2],[4,3],[3,4]]){const q=[[r,c],[r,c+1],[r+1,c+1],[r+1,c]];if(!done&&fitL(q)){mk('R',[[r,c]],q,true);done=true}}
 if(!done)for(let r=0;r<N&&!done;r++)for(let c=0;c<N-2;c++){const q=[[r,c],[r,c+1],[r,c+2]];if(fitL(q)){mk('R',[[r,c]],q,false);done=true;break}}
 outer:for(const[r,c]of[[0,6],[1,6],[0,5],[6,0],[6,1]]){for(const[a,b,ax]of[[0,1,0],[1,0,1]]){const q=[[r,c],[r+a,c+b]];if(fitL(q)){mk('M',q,null,false,ax);break outer}}}
 for(const[r,c]of[[6,6],[7,6],[6,7],[5,6],[1,1]]){if(fitL([[r,c]])){mk('S',[[r,c]]);break}}
 for(const r of[7,6,5]){const q=[0,1,2].map(i=>[r,i]);if(q.every(([a,b])=>ok(a,b)&&free(a,b))){q.forEach(([a,b])=>setCrop(r0+a,c0+b,{t:'eggs',hp:100,b:-1}));break}}
 for(let r=0;r<N;r++)for(let c=0;c<N;c++){if(!ok(r,c)||!free(r,c)||crops[r0+r][c0+c])continue;
  let nearRock=false;for(const[a,b]of DIRS)if(inb8(r+a,c+b)&&plot.g[r0+r+a][c0+c+b]==='rock')nearRock=true;
  const k=c>=5&&r<4?(((r+c)%2)?'apples':'pears'):nearRock?'berries':(c<3&&r>=4?'berries':r>=4&&c>=5?'peanuts':'corn');setCrop(r0+r,c0+c,{t:k,hp:100,b:-1})}regroupHens()}
