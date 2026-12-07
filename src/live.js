/* ---------- online play: one host screen runs the game, teams join from their own devices by link ----------
   The host (the gamemaster's screen, usually the projector) runs the whole simulation. Each team's device
   plants its own farm, sends it to the host, and watches the raid from snapshots the host sends.
   Devices find each other through PeerJS's free public server, so nobody needs an account.
   Add ?local=1 to the host's address to test with several tabs on one computer, with no network at all. */
const LIVE=(()=>{
 const Q=new URLSearchParams(location.search),LOCAL=Q.has('local'),TEAM=Q.has('room')&&Q.has('team');
 const PREFIX='crows-live-v1-',ALPH='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
 const rnd=n=>Array.from({length:n},()=>ALPH[Math.random()*ALPH.length|0]).join('');
 const L={host:!TEAM,me:TEAM?Math.max(0,Math.min(3,+Q.get('team')||0)):-1};
 const NAMES=['Red Farm','Blue Farm','Gold Farm','Green Farm'];
 const CKEYS=()=>Object.keys(CROPS);
 let net=null,room=null,keys=null,link='connecting',applying=false,nid=0;
 /* host side */
 const devs=new Map(),ready=[false,false,false,false];
 let boardDirty=false,boardT=0,stDirty=false,stT=0,frameT=0,lastHp=null,showLinks=false,pingT=0;
 /* team side */
 let myReady=false,sendT=-1,gotFrame=false,lastSt=0,railSig='',bad=false,sentName=0,onCount=[0,0,0,0];

 /* ---------- transport ---------- */
 function localNet(isHost,onMsg,onUp){const ch=new BroadcastChannel(PREFIX+room),id=isHost?'host':'t'+rnd(8);
  ch.onmessage=e=>{const d=e.data;if(isHost){if(d.to==='host')onMsg(d.from,d.m)}else if(d.to===id||d.to==='*')onMsg('host',d.m)};
  setTimeout(()=>onUp(true),30);
  return{send:(to,m)=>ch.postMessage({to:isHost?to:'host',from:id,m})}}
 function peerHost(onMsg,onUp){const conns=new Map();let peer=null;
  const start=()=>{peer=new Peer(PREFIX+room.toLowerCase(),{debug:0});
   peer.on('open',()=>onUp(true));
   peer.on('connection',c=>{c.on('open',()=>conns.set(c.peer,c));c.on('data',d=>onMsg(c.peer,d));
    c.on('close',()=>{conns.delete(c.peer);onMsg(c.peer,{k:'bye'})});c.on('error',()=>{})});
   peer.on('disconnected',()=>{onUp(false);setTimeout(()=>{try{if(!peer.destroyed)peer.reconnect()}catch(e){}},1500)});
   peer.on('error',e=>{if(e.type==='unavailable-id'){onUp('taken');peer.destroy();setTimeout(start,4000)}else if(!peer.open)onUp(false)})};
  start();
  return{send:(to,m)=>{if(to==='*'){for(const c of conns.values())if(c.open)try{c.send(m)}catch(e){}}else{const c=conns.get(to);if(c&&c.open)try{c.send(m)}catch(e){}}}}}
 function peerTeam(onMsg,onUp){let peer=null,conn=null,wd=null;
  const connect=()=>{if(!peer||peer.destroyed||!peer.open)return;if(conn)try{conn.close()}catch(e){}
   conn=peer.connect(PREFIX+room.toLowerCase(),{serialization:'json',reliable:true});const me=conn;
   clearTimeout(wd);wd=setTimeout(()=>{if(me===conn&&!me.open){onUp(false);connect()}},9000);
   me.on('open',()=>{if(me===conn){clearTimeout(wd);onUp(true)}});me.on('data',d=>{if(me===conn)onMsg('host',d)});
   me.on('close',()=>{if(me===conn){onUp(false);setTimeout(connect,2000)}});me.on('error',()=>{})};
  peer=new Peer({debug:0});peer.on('open',connect);
  peer.on('error',e=>{if(e.type==='peer-unavailable'){onUp(false);setTimeout(connect,3000)}});
  peer.on('disconnected',()=>{setTimeout(()=>{try{if(!peer.destroyed)peer.reconnect()}catch(e){}},1500)});
  return{send:(to,m)=>{if(conn&&conn.open)try{conn.send(m)}catch(e){}}}}
 const send=(to,m)=>net&&net.send(to,m),all=m=>{for(const k of devs.keys())send(k,m)},up=m=>send('host',Object.assign(m,{t:L.me,key:keys}));

 /* ---------- a farm as plain data ---------- */
 function farmData(t){const[r0,c0]=FO[t],K=CKEYS(),c=[];
  for(let r=0;r<N;r++)for(let q=0;q<N;q++){const cp=crops[r0+r][c0+q];c.push(cp?[K.indexOf(cp.t),cp.hp]:0)}
  return{c,s:scs.filter(s=>s.team===t).map(s=>({z:s.size,cl:s.cells,a:s.axis,rt:s.route,lp:s.loop})),h:game.teams[t].hawks}}
 const cellsOk=(cl,t)=>Array.isArray(cl)&&cl.length>0&&cl.length<=40&&cl.every(p=>Array.isArray(p)&&Number.isInteger(p[0])&&Number.isInteger(p[1])&&usable(p[0],p[1])&&farmOf(p[0],p[1])===t&&!own[p[0]][p[1]]);
 function applyFarm(t,f){if(!f||!Array.isArray(f.c))return;applying=true;
  if(charting){const s=scs.find(x=>x.id===charting);if(s&&s.team===t){charting=null;$('#chart').hidden=true}}
  for(const s of scs.filter(s=>s.team===t))removeSC(s.id);
  const[r0,c0]=FO[t],K=CKEYS();
  for(let r=0;r<N;r++)for(let q=0;q<N;q++){const R_=r0+r,C_=c0+q,v=f.c[r*N+q];own[R_][C_]=null;
   const k=Array.isArray(v)&&usable(R_,C_)?K[v[0]]:null,hp=k?Math.max(0,Math.min(100,+v[1]||0)):0;
   const cur=crops[R_][C_];if(!k){if(cur)setCrop(R_,C_,null)}else if(!cur||cur.t!==k)setCrop(R_,C_,{t:k,hp,b:-1});else cur.hp=hp}
  for(const d of(f.s||[]).slice(0,30)){if(!d||!SC[d.z])continue;const robot=d.z==='R';
   if(robot){if(!cellsOk(d.rt,t))continue;addSC(t,'R',[d.rt[0]],d.rt,!!d.lp,0)}
   else{const need={S:1,M:2,L:4}[d.z];if(!cellsOk(d.cl,t)||d.cl.length!==need)continue;addSC(t,d.z,d.cl,null,false,d.a===1?1:0)}}
  game.teams[t].hawks=Math.max(0,Math.min(12,(+f.h)|0));
  regroupHens();
  /* regrouping chickens refills eggs, so put back the host's own figures */
  restoreHp(t,f);cropAll=true;applying=false}
 function restoreHp(t,f){const[r0,c0]=FO[t];for(let r=0;r<N;r++)for(let q=0;q<N;q++){const v=f.c[r*N+q],cp=crops[r0+r][c0+q];if(cp&&Array.isArray(v))cp.hp=Math.max(0,Math.min(100,+v[1]||0))}}
 const board=()=>({seed:plot.seed,f:[0,1,2,3].map(farmData)});
 function applyBoard(b,full){if(!b)return;if(b.seed!==plot.seed){newPlots(b.seed);full=true}
  const done=[];for(let t=0;t<4;t++){if(!full&&t===L.me&&game.mode==='setup')continue;applyFarm(t,b.f[t]);done.push(t)}
  for(const t of done)restoreHp(t,b.f[t]);
  if(full){scs=[0,1,2,3].flatMap(t=>scs.filter(s=>s.team===t));renderRail()}}
 const order=()=>[0,1,2,3].flatMap(t=>scs.filter(s=>s.team===t));

 /* ---------- host: who is here, and what everyone sees ---------- */
 const devCount=t=>{let n=0;for(const d of devs.values())if(d.t===t)n++;return n};
 function status(){return{k:'st',mode:game.mode,round:game.round,left:game.left,secs:game.setupSecs,paused:game.paused,cpu:game.cpu,ready,
  on:[0,1,2,3].map(devCount),teams:game.teams.map(T=>({n:T.name,h:T.hawks,tot:T.total,last:T.last})),rounds:game.rounds,grown:sim.grown||{},sound:game.sound}}
 function hostMsg(from,m){if(!m||typeof m!=='object')return;
  if(m.k==='bye'){if(devs.delete(from)){stDirty=true;renderRail();refreshLobby()}return}
  const t=m.t;if(!Number.isInteger(t)||t<0||t>3||!keys||m.key!==keys[t]){if(m.k==='hi')send(from,{k:'no'});return}
  const d=devs.get(from),isNew=!d;devs.set(from,{t,seen:performance.now()});
  if(m.k==='hi'||isNew){send(from,status());send(from,{k:'bd',full:true,b:board()});stDirty=true;renderRail();refreshLobby()}
  if(m.k==='farm'&&game.mode==='setup'&&!game.cpu[t]){applyFarm(t,m.f);boardDirty=true}
  if(m.k==='ready'&&game.mode==='setup'){ready[t]=!!m.v;stDirty=true;renderRail();checkAllReady()}
  if(m.k==='name'&&typeof m.n==='string'){game.teams[t].name=m.n.slice(0,18).trim()||NAMES[t];stDirty=true;renderRail();refreshLobby(true)}}
 function checkAllReady(){const seats=[0,1,2,3].filter(t=>!game.cpu[t]&&devCount(t)>0);if(seats.length&&seats.every(t=>ready[t]))endSetup()}
 function endSetup(){if(game.mode!=='setup')return;if(charting)endChart();planCPUs();
  /* a team seat nobody joined, with nothing planted, is planted by the computer so the raid still has four farms */
  for(let t=0;t<4;t++)if(!game.cpu[t]&&!devCount(t)&&!farmData(t).c.some(Boolean))cpuPlan(t);
  setMode('ready')}
 function refreshLobby(namesOnly){if(game.mode!=='lobby'&&!showLinks)return;const rp=$('#report');
  if(rp.contains(document.activeElement)&&document.activeElement.tagName==='INPUT'){
   rp.querySelectorAll('[data-on]').forEach(e=>{const n=devCount(+e.dataset.on);e.textContent=n?`${n} device${n>1?'s':''} joined`:'No one yet'});return}
  rp.innerHTML=showLinks&&game.mode!=='lobby'?linksCard():lobbyCard();rp.querySelectorAll('svg').forEach(s=>s.setAttribute('aria-hidden','true'))}
 function frameData(){const q=v=>Math.round((v||0)*100),id=o=>o.nid||(o.nid=++nid);
  const hp=[];for(let r=0;r<W;r++)for(let c=0;c<W;c++){const cp=crops[r][c];if(!cp)continue;const i=r*W+c,v=Math.round(cp.hp*1000);if(lastHp[i]!==v){lastHp[i]=v;hp.push(i,cp.hp)}}
  return{k:'fr',rt:q(sim.rt),ph:sim.phase,st:sim.startTeam,sp:sim.speed,hp,
   cr:crows.map(c=>[id(c),c.kind,q(c.x),q(c.y),q(c.z),q(c.h),c.st,q(c.flapAmt),q(c.bank),q(c.tuck),q(c.peck),q(c.look),q(c.size),q(c.seed),c.sat?1:0,c.scout?1:0]),
   ry:royals.map(c=>[id(c),c.kind,q(c.x),q(c.y),q(c.z),q(c.h),c.st,q(c.flapAmt),q(c.bank),q(c.tuck),q(c.peck),q(c.look),q(c.size),q(c.seed),0]),
   hk:hawks.map(h=>[h.team,q(h.x),q(h.y),q(h.z),q(h.h),h.tgt?1:0]),
   sc:order().map(s=>[q(s.x),q(s.y),q(s.hd),q(s.walk),(s.headless?1:0)|(s.cut?2:0)|(s.held?4:0),s.head?[q(s.head.x),q(s.head.y),q(s.head.rot)]:0,s.look==null?null:q(s.look)]),
   bl:blasts.map(b=>[b.r,b.c,q(b.t)]),rg:rings.map(g=>[q(g.x),q(g.y),q(g.t)])}}
 const snapHp=()=>{lastHp={};for(let r=0;r<W;r++)for(let c=0;c<W;c++){const cp=crops[r][c];if(cp)lastHp[r*W+c]=Math.round(cp.hp*1000)}};

 /* ---------- team: follow the host ---------- */
 function teamMsg(m){if(!m||typeof m!=='object')return;lastSt=performance.now();
  if(m.k==='no'){bad=true;link='bad';refreshTeamLobby();return}
  if(m.k==='st')applyStatus(m);
  if(m.k==='bd')applyBoard(m.b,m.full);
  if(m.k==='fr')applyFrame(m)}
 function applyStatus(S){if(bad)return;S.ready.forEach((v,i)=>ready[i]=!!v);game.round=S.round;game.setupSecs=S.secs;game.cpu=S.cpu;game.sound=S.sound;onCount=S.on;
  const typing=document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.name!=null;
  S.teams.forEach((x,t)=>{const T=game.teams[t];if(!(t===L.me&&typing))T.name=x.n;if(!(t===L.me&&game.mode==='setup'))T.hawks=x.h;T.total=x.tot;T.last=x.last});
  game.rounds=S.rounds||[];sim.grown=S.grown||{};
  const m=S.mode;
  if(m!==game.mode){
   if(m==='raid'){if(game.mode!=='countdown'){game.mode='raid';$('#fx').hidden=true;$('#cdbg').hidden=true;renderRail()}}
   else{if(m==='results'||m==='map'||m==='market'||m==='final'||m==='lobby'||m==='setup')toAmbient();setMode(m)}}
  if(game.mode==='setup'){if(Math.abs(game.left-S.left)>1.2||S.paused!==game.paused)game.left=S.left;game.paused=S.paused;myReady=!!S.ready[L.me]}
  const sig=JSON.stringify([game.mode,game.round,S.ready,S.on,S.cpu,S.teams.map(x=>[x.n,x.tot]),myReady]);
  if(sig!==railSig){railSig=sig;renderRail();if(game.mode==='lobby')refreshTeamLobby()}}
 function toAmbient(){if(!gotFrame&&!raidOn())return;gotFrame=false;sim.phase='idle';sim.rt=0;crows=[];royals=[];hawks=[];blasts=[];rings=[];
  for(let i=0;i<8;i++)crows.push(mkCrow(W/2+(R()-.5)*10,W/2+(R()-.5)*10,'circle'));
  for(const s of scs){s.headless=false;s.cut=false;s.held=false;s.head=null}}
 const qv=v=>v/100;
 function applyFrame(F){gotFrame=true;sim.phase=F.ph;sim.rt=qv(F.rt);sim.startTeam=F.st;sim.speed=F.sp;
  const sync=(list,arr,royal)=>{const by=new Map(list.map(o=>[o.nid,o]));return arr.map(a=>{let o=by.get(a[0]);
   const nx=qv(a[2]),ny=qv(a[3]),nz=qv(a[4]),nh=qv(a[5]);
   if(!o||o.mem){o={nid:a[0],x:nx,y:ny,z:nz,h:nh,phase:R()*6.28,royal};}
   Object.assign(o,{kind:a[1],tx:nx,ty:ny,tz:nz,th:nh,st:a[6],flapAmt:qv(a[7]),bank:qv(a[8]),tuck:qv(a[9]),peck:qv(a[10]),look:qv(a[11]),size:qv(a[12]),seed:qv(a[13]),sat:!!a[14],scout:!!a[15]});return o})};
  crows=sync(crows,F.cr,false);royals=sync(royals,F.ry,true);
  hawks=F.hk.map((a,i)=>{const o=hawks[i]&&hawks[i].remote?hawks[i]:{remote:1,x:qv(a[1]),y:qv(a[2]),z:qv(a[3]),h:qv(a[4]),phase:R()*6.28};
   Object.assign(o,{team:a[0],tx:qv(a[1]),ty:qv(a[2]),tz:qv(a[3]),th:qv(a[4]),tgt:a[5]?1:null,home:qv(a[1])});return o});
  const os=order();F.sc.forEach((a,i)=>{const s=os[i];if(!s)return;s.tx=qv(a[0]);s.ty=qv(a[1]);s.hd=qv(a[2]);s.walk=qv(a[3]);s.headless=!!(a[4]&1);s.cut=!!(a[4]&2);s.held=!!(a[4]&4);s.tlook=a[6]==null?null:qv(a[6]);
   if(a[5]){if(!s.head)s.head={x:s.x,y:s.y,rot:0,t:1};s.head.x=qv(a[5][0]);s.head.y=qv(a[5][1]);s.head.rot=qv(a[5][2])}else s.head=null});
  for(let k=0;k<F.hp.length;k+=2){const i=F.hp[k],cp=crops[i/W|0][i%W];if(cp)cp.hp=F.hp[k+1]}
  for(const b of F.bl){if(!blasts.some(x=>x.r===b[0]&&x.c===b[1]&&x.t<.3)&&qv(b[2])<.2)for(let i=0;i<14;i++)parts.push({x:b[1]+.5+(R()-.5)*.6,y:b[0]+.5+(R()-.5)*.6,z:.1,vx:(R()-.5)*2.6,vy:(R()-.5)*2.6,vz:1+R()*1.5,life:.9,col:'#c9a04a'})}
  blasts=F.bl.map(b=>({r:b[0],c:b[1],t:qv(b[2])}));rings=F.rg.map(g=>({x:qv(g[0]),y:qv(g[1]),t:qv(g[2])}))}
 function clientStep(dt){sim.t+=dt;const k=Math.min(1,dt*10);
  const ease=o=>{if(o.tx==null)return;o.x+=(o.tx-o.x)*k;o.y+=(o.ty-o.y)*k;if(o.tz!=null)o.z+=(o.tz-o.z)*k;if(o.th!=null)o.h+=angD(o.th,o.h)*k};
  for(const c of crows){ease(c);c.phase+=dt*(4+5*(c.flapAmt||0))}
  for(const c of royals){ease(c);c.phase+=dt*(4+4*(c.flapAmt||0))}
  for(const h of hawks){ease(h);h.phase+=dt*(h.tgt&&h.z<.6?2:7)}
  for(const s of scs){if(s.tx!=null){s.x+=(s.tx-s.x)*k;s.y+=(s.ty-s.y)*k}if(s.tlook!=null)s.look=s.look==null?s.tlook:s.look+angD(s.tlook,s.look)*k}
  for(const h of hens)updHen(h,dt);
  if(flash){flash.t+=dt;if(flash.t>.6)flash=null}
  for(const b of blasts)b.t+=dt;blasts=blasts.filter(b=>b.t<1.2);for(const g of rings)g.t+=dt;rings=rings.filter(g=>g.t<.8);
  for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vz-=4*dt;p.z=Math.max(0,p.z+p.vz*dt*.3);p.life-=dt}parts=parts.filter(p=>p.life>0);
  for(let r=0;r<W;r++)for(let c=0;c<W;c++){const cp=crops[r][c];if(cp){const b=stage(cp);if(b!==cp.b){cp.b=b;dirtyT.add(r*W+c)}}}}

 /* ---------- what each screen shows ---------- */
 const tlink=t=>`${location.href.split(/[?#]/)[0]}?room=${room}&team=${t}&key=${keys[t]}${LOCAL?'&local=1':''}`;
 function qrSVG(url){try{const q=qrcode(0,'M');q.addData(url);q.make();return q.createSvgTag({cellSize:4,margin:2,scalable:true})}catch(e){return''}}
 const netLine=()=>link==='up'?'Online':link==='taken'?'This room is open in another window. Close it, or start a new room.':link==='down'?'Can\'t reach the game server. Check the connection.':'Connecting…';
 function seatHTML(t){const T=game.teams[t],cpu=game.cpu[t],n=devCount(t),u=tlink(t);
  return`<div class="seat" style="--tc:${TEAMC[t]}"><label class="sname"><i></i><input data-name="${t}" maxlength="18" value="${esc(T.name)}" aria-label="Team ${t+1} name"></label>
   ${cpu?`<div class="cpuseat">The computer plants this farm.</div>`:`<a class="qr" href="${esc(u)}" target="_blank" rel="noopener" title="Open this team's link">${qrSVG(u)}</a><div class="seatst" data-on="${t}">${n?`${n} device${n>1?'s':''} joined`:'No one yet'}</div><button class="txt mini" data-act="copy" data-t="${t}">Copy link</button>`}
   <button class="txt mini ghost" data-act="seat" data-t="${t}">${cpu?'Make it a team':'Computer plays'}</button></div>`}
 function hostLobby(){const s=game.setupSecs;
  return`<div class="card live"><div class="lhead"><h1 class="wordmark">Crows</h1><div class="room"><span>Room</span><b>${room}</b><small class="${link==='up'?'ok':''}">${netLine()}</small></div></div>
  <p>Each team scans its code or opens its link on its own device. Several devices can join the same team. All teams plan at the same time, against the clock.</p>
  <div class="seats">${[0,1,2,3].map(seatHTML).join('')}</div>
  <div class="opt"><span>Planning time each round</span><button class="txt" data-act="timer">${s?fmt(s):'No limit'}</button></div>
  <div class="opt"><span>Countdown sound</span><button class="txt" data-act="sound" aria-pressed="${game.sound}">${game.sound?'On':'Off'}</button></div>
  <div class="acts"><button class="txt" data-act="newroom">New room</button><button class="txt" data-act="newfields">New fields</button><button class="txt ok" data-act="start">Start game</button></div></div>`}
 function linksCard(){return`<div class="card live"><div class="lhead"><h3>Team links</h3><div class="room"><span>Room</span><b>${room}</b></div></div><div class="seats">${[0,1,2,3].filter(t=>!game.cpu[t]).map(seatHTML).join('').replace(/<button class="txt mini ghost"[^>]*>[^<]*<\/button>/g,'')}</div>
  <div class="acts"><button class="txt ok" data-act="closelinks">Close</button></div></div>`}
 function teamLobby(){const T=game.teams[L.me];
  const say=bad?'This link doesn\'t work. Ask the gamemaster for your team\'s link.':link==='up'?'You\'re in. Pick your farm\'s name, then wait for the gamemaster to start.':link==='down'?'Lost the connection. Trying again…':`Joining room ${esc(room)}…`;
  return`<div class="card"><h1 class="wordmark">Crows</h1><div class="names one"><label><i style="background:${TEAMC[L.me]}"></i><input data-name="${L.me}" maxlength="18" value="${esc(T.name)}" aria-label="Your farm's name"></label></div><p>${say}</p></div>`}
 function refreshTeamLobby(){if(game.mode!=='lobby')return;const rp=$('#report');if(rp.contains(document.activeElement)&&document.activeElement.tagName==='INPUT'){const p=rp.querySelector('p');if(p)p.outerHTML=teamLobby().match(/<p>.*<\/p>/)[0];return}rp.innerHTML=teamLobby()}
 const ICL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/></svg>';
 function teamRows(){return game.teams.map((T,t)=>{const n=L.host?devCount(t):onCount[t];const s=game.cpu[t]?'Computer':ready[t]?'Ready':n?'Planning':'No one yet';
  return`<div><i style="background:${TEAMC[t]}"></i><span class="farm">${esc(T.name)}</span><b class="${ready[t]&&!game.cpu[t]?'rdy':''}">${s}</b></div>`}).join('')}
 function hostRail(){const m=game.mode;let h='';
  if(m!=='lobby')h+=secRound();
  if(m==='setup')h+=`<section class="turn" style="--tc:#3b3229"><div class="tname"><span>Planning</span></div><div class="clock" id="clock"></div>
   <div class="hint">Every team plans at once. The crows come when time runs out or every team is ready.</div>
   <div class="group"><button data-act="pause">${game.paused?ICON.play:ICON.pause}<span class="cap">${game.paused?'Resume':'Pause'}</span></button><button data-act="endsetup">${ICON.next}<span class="cap">End planning</span></button><button data-act="links">${ICL}<span class="cap">Team links</span></button></div></section>
   <section><div class="head">Teams</div><div class="stand tst">${teamRows()}</div></section>`;
  if(m==='ready'||m==='countdown')h+=`<section><div class="hint">Every farm is planted. Release the crows when the class is watching.</div><button class="play" id="go" data-act="release"${m==='countdown'?' disabled':''}>${ICON.play}Release crows</button></section>`;
  if(m==='raid'){const n=SPEEDS.indexOf(sim.speed)+1;h+=`<section><div class="group"><button data-act="speed" title="Speed"><svg viewBox="0 0 24 24" fill="currentColor">${[0,1,2].map(i=>`<path d="M${4+i*6} 7l6 5-6 5z" opacity="${i<n?1:.18}"/>`).join('')}</svg><span class="cap">Speed ${sim.speed}×</span></button></div></section>`}
  if(m==='map')h+=secMap(true);
  if(m==='market')h+=secMkt(true);
  if(m!=='lobby'&&m!=='setup')h+=`<section><div class="group"><button data-act="links">${ICL}<span class="cap">Team links</span></button></div></section>`;
  return h+(m==='map'||m==='market'?'':secStand(m))+secKey(m)}
 function teamRail(){const m=game.mode,T=game.teams[L.me];let h='';
  if(m!=='lobby')h+=secRound();
  if(m==='setup')h+=`<section class="turn" style="--tc:${TEAMC[L.me]}"><div class="tname"><i></i><span>${esc(T.name)}</span></div><div class="clock" id="clock"></div>
   <button class="play${myReady?' rdy':''}" data-act="ready">${myReady?'Ready. Tap to keep planning':`We're ready${ICON.next}`}</button></section>${secTools(T)}`;
  if(m==='ready'||m==='countdown')h+=`<section><div class="hint">Every farm is planted. Watch for the crows.</div></section>`;
  if(m==='map')h+=secMap(false);
  if(m==='market')h+=secMkt(false);
  if(m==='lobby'||m==='setup')h+=`<section><div class="head">Teams</div><div class="stand tst">${teamRows()}</div></section>`;
  return h+(m==='map'||m==='market'?'':secStand(m))+secKey(m)}

 /* ---------- hooks the game calls ---------- */
 L.canEdit=()=>!L.host;
 L.railHTML=()=>L.host?hostRail():teamRail();
 L.lobbyCard=()=>L.host?hostLobby():teamLobby();
 L.waitLine=()=>`<p class="wait">The gamemaster starts the next round.</p>`;
 L.changed=()=>{if(applying)return;if(L.host){boardDirty=true;return}if(game.mode==='setup')sendT=.25};
 L.named=i=>{if(L.host){stDirty=true;return}if(i===L.me)sentName=.6};
 L.timeUp=()=>{if(L.host)endSetup()};
 L.mode=m=>{if(L.host){if(m==='setup'){ready.fill(false);showLinks=false}if(m==='countdown')snapHp();
   all(status());if(m!=='raid')all({k:'bd',full:true,b:board()});boardDirty=false}
  else if(m==='setup'){myReady=false}};
 L.act=(a,el)=>{const t=el&&el.dataset.t!=null?+el.dataset.t:-1;
  switch(a){
  case'seat':game.cpu[t]=!game.cpu[t];if(game.cpu[t]&&game.mode==='setup')cpuPlan(t);stDirty=boardDirty=true;refreshLobby();renderRail();break;
  case'timer':{const O=[60,120,180,300,0],i=O.indexOf(game.setupSecs);game.setupSecs=O[(i+1)%O.length];refreshLobby();stDirty=true;break}
  case'copy':{const u=tlink(t);try{navigator.clipboard.writeText(u);el.textContent='Copied'}catch(e){el.textContent='Copy failed'}setTimeout(()=>{el.textContent='Copy link'},1500);break}
  case'links':showLinks=true;$('#report').hidden=false;refreshLobby();break;
  case'closelinks':showLinks=false;$('#report').hidden=!['lobby','results','final','market'].includes(game.mode);if(!$('#report').hidden)setMode(game.mode);break;
  case'endsetup':endSetup();break;
  case'newroom':try{localStorage.removeItem('crows-live')}catch(e){}location.reload();break;
  case'ready':myReady=!myReady;up({k:'ready',v:myReady});if(myReady){sendT=-1;up({k:'farm',f:farmData(L.me)})}renderRail();break}
  };
 L.after=a=>{if(['hminus','hplus','sample','clear','newfields'].includes(a))L.changed();if(L.host)stDirty=true};
 L.updLive=p=>{const ck=$('#clock');if(ck){ck.textContent=!game.setupSecs?'No limit':game.paused?'Paused':fmt(game.left);ck.classList.toggle('low',!!game.setupSecs&&game.left<=10)}
  const nb=$('#netb');if(nb){const ok=link==='up'&&!bad;nb.className=ok?'ok':'';
   if(L.host){nb.hidden=ok||game.mode==='lobby';nb.textContent=netLine()}else{nb.hidden=game.mode==='lobby';nb.textContent=bad?'Link not valid':ok?'Connected':link==='down'?'Reconnecting…':'Connecting…'}}
  if(L.host&&game.mode==='setup'){p.hidden=false;p.innerHTML=`<div class="pr"><span>Round ${game.round} · Planning</span>${game.setupSecs?`<b class="${game.left<=10?'low':''}">${game.paused?'Paused':fmt(game.left)}</b>`:''}</div>`;return true}
  if(!L.host&&game.mode==='setup'&&myReady){p.hidden=false;p.innerHTML=`<div class="pr"><i style="background:${TEAMC[L.me]}"></i><span class="farm">${esc(game.teams[L.me].name)}</span><span>Ready</span>${game.setupSecs?`<b>${fmt(game.left)}</b>`:''}</div>`;return true}
  return false};
 L.frame=dt=>{if(L.host){
   if(raidOn()){frameT-=dt;if(frameT<=0){frameT=.12;if(!lastHp)snapHp();all(frameData())}}
   boardT-=dt;if(boardDirty&&boardT<=0){boardT=.4;boardDirty=false;all({k:'bd',full:game.mode!=='setup',b:board()})}
   stT-=dt;if(stDirty&&stT<=0||stT<-1){stT=game.mode==='setup'?1:.3;stDirty=false;all(status())}
   if(LOCAL){pingT-=dt;if(pingT<=0){pingT=1;const now=performance.now();let gone=false;for(const[k,d]of devs)if(now-d.seen>7000){devs.delete(k);gone=true}if(gone){stDirty=true;renderRail();refreshLobby()}}}
   return false}
  if(sendT>=0){sendT-=dt;if(sendT<0)up({k:'farm',f:farmData(L.me)})}
  if(sentName>0){sentName-=dt;if(sentName<=0)up({k:'name',n:game.teams[L.me].name})}
  pingT-=dt;if(pingT<=0){pingT=2;up({k:'ping'})}
  if(link==='up'&&lastSt&&performance.now()-lastSt>8000&&LOCAL){link='down';refreshTeamLobby()}
  if(gotFrame&&raidOn()){clientStep(dt);return true}
  return false};
 L.init=()=>{
  const st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
  const nb=document.createElement('div');nb.id='netb';nb.hidden=true;document.body.appendChild(nb);
  document.title=L.host?'Crows: online host':'Crows';
  if(L.host){let saved=null;try{saved=JSON.parse(localStorage.getItem('crows-live')||'null')}catch(e){}
   if(saved&&saved.room&&saved.keys&&saved.local===LOCAL){room=saved.room;keys=saved.keys}else{room=rnd(4);keys=[0,1,2,3].map(()=>rnd(8));try{localStorage.setItem('crows-live',JSON.stringify({room,keys,local:LOCAL}))}catch(e){}}
   game.cpu=[false,false,false,false];game.teams.forEach((T,t)=>T.name=NAMES[t]);game.setupSecs=180;
   for(let t=0;t<4;t++)clearFarm(t);
   const onUp=v=>{link=v===true?'up':v==='taken'?'taken':'down';refreshLobby();updLive()};
   net=LOCAL?localNet(true,hostMsg,onUp):(typeof Peer==='function'?peerHost(hostMsg,onUp):null);if(!net)link='down'}
  else{room=String(Q.get('room')).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8);keys=String(Q.get('key')||'');
   game.cpu=[false,false,false,false];game.teams.forEach((T,t)=>T.name=NAMES[t]);game.team=L.me;
   for(let t=0;t<4;t++)clearFarm(t);
   const onUp=v=>{link=v===true?'up':'down';if(v===true){up({k:'hi'});if(game.mode==='setup')sendT=.1}refreshTeamLobby();updLive()};
   net=LOCAL?localNet(false,(f,m)=>teamMsg(m),onUp):(typeof Peer==='function'?peerTeam((f,m)=>teamMsg(m),onUp):null);if(!net)link='down'}};
 const CSS=`
.card.live{width:min(760px,calc(100% - 28px))}
.lhead{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.lhead .wordmark{margin:0}
.room{display:flex;flex-direction:column;align-items:flex-end;gap:2px}
.room span{font:600 11px/1 system-ui,sans-serif;text-transform:uppercase;letter-spacing:.08em;color:#94876f}
.room b{font:800 30px/1 system-ui,sans-serif;letter-spacing:.12em;font-variant-numeric:tabular-nums}
.room small{font:500 11.5px/1.3 system-ui,sans-serif;color:#c8583f;max-width:260px;text-align:right}
.room small.ok{color:#579a66}
.seats{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
@media (max-width:760px){.seats{grid-template-columns:repeat(2,1fr)}}
.seat{display:flex;flex-direction:column;gap:6px;align-items:stretch;border-radius:14px;padding:8px;background:#fffdf7;box-shadow:inset 0 0 0 2px var(--tc)}
.sname{display:flex;align-items:center;gap:6px}
.sname i{width:10px;height:10px;border-radius:50%;background:var(--tc);flex:none}
.sname input{all:unset;flex:1;min-width:0;font:600 14px/1.2 "Fraunces","Iowan Old Style",Georgia,serif;color:#3b3229;border-bottom:1px dashed #e2d6bd}
.qr{display:block;background:#fff;border-radius:8px;line-height:0}
.qr svg{width:100%;height:auto;display:block}
.seatst{font:500 12px/1.2 system-ui,sans-serif;color:#6f6352;text-align:center}
.cpuseat{font:500 12px/1.35 system-ui,sans-serif;color:#6f6352;padding:18px 4px;text-align:center;flex:1}
.txt.mini{height:30px;font-size:12px;padding:0 8px}
.txt.ghost{background:transparent;box-shadow:inset 0 0 0 1px #e2d6bd}
.tst b{font:600 12px/1 system-ui,sans-serif;color:#94876f}
.tst b.rdy{color:#579a66}
.play.rdy{background:#579a66}
.wait{font:500 13px/1.4 system-ui,sans-serif;color:#6f6352;text-align:right;margin:0}
#netb{position:fixed;right:12px;bottom:12px;z-index:50;background:rgba(251,246,234,.96);color:#c8583f;border-radius:12px;padding:6px 10px;font:600 12px/1.2 system-ui,sans-serif;box-shadow:0 4px 16px rgba(80,55,20,.16)}
#netb.ok{color:#579a66}
`;
 return L})();
