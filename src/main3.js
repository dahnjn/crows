
/* ---------- board drawing ---------- */
function tf(x){x.setTransform(DPR*S,0,0,DPR*S,-cam.x*DPR*S,-cam.y*DPR*S)}
function renderCrops(){const x=ccv.getContext('2d');
 if(cropAll){x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,ccv.width,ccv.height);tf(x);
  for(let r=0;r<W;r++)for(let c=0;c<W;c++){const cp=crops[r][c];if(cp)drawCrop(x,r,c,cp)}cropAll=false;dirtyT.clear();return}
 if(!dirtyT.size)return;tf(x);
 for(const k of dirtyT){const r=k/W|0,c=k%W;x.save();x.beginPath();x.rect(c,r,1,1);x.clip();x.clearRect(c,r,1,1);const cp=crops[r][c];if(cp)drawCrop(x,r,c,cp);x.restore()}
 dirtyT.clear()}

function draw(){const x=ctx;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);
 if(camMoving){const wv=camFor(-1),k=S/(SZ/wv.w);x.setTransform(k,0,0,k,(wv.x-cam.x)*S*DPR,(wv.y-cam.y)*S*DPR);x.drawImage(terrFor(wv),0,0)}else x.drawImage(terrFor(cam),0,0);
 tf(x);drawKoi(x);drawCritters(x);for(const s of scs)drawFootprint(x,s);
 if(camMoving){const r0=Math.max(0,Math.floor(cam.y)),c0=Math.max(0,Math.floor(cam.x)),r1=Math.min(W,Math.ceil(cam.y+cam.w)),c1=Math.min(W,Math.ceil(cam.x+cam.w));for(let r=r0;r<r1;r++)for(let c=c0;c<c1;c++){const cp=crops[r][c];if(cp)drawCrop(x,r,c,cp)}}
 else{renderCrops();x.setTransform(1,0,0,1,0,0);x.drawImage(ccv,0,0);tf(x)}
 drawScoutGlow(x);if(game.mode==='map')drawHeat(x);
 for(const h of hens)drawHen(x,h,true);
 for(const h of hens)drawHen(x,h,false);
 const ed=canEdit(),T=game.team;
 if(showFear&&ed){const[r0,c0]=FO[T];
  /* clear scare zones: unguarded tiles go grey, guarded ones glow from gold (light) through orange to deep red (overlapping) */
  for(let r=r0;r<r0+N;r++)for(let c=c0;c<c0+N;c++){if(!usable(r,c)||own[r][c])continue;const f=fearAt(c+.5,r+.5,0,true).f;
   const col=f<.05?'rgba(40,34,28,.38)':f<.45?'rgba(240,190,60,.55)':f<1?'rgba(232,120,40,.62)':'rgba(196,48,40,.68)';
   x.fillStyle=col;rr(x,c+.04,r+.04,.92,.92,.14);x.fill()}
  x.save();x.lineWidth=2.4/S;x.setLineDash([.16,.1]);
  for(const s of scs){if(s.team!==T)continue;x.strokeStyle=s.size==='R'?'rgba(47,159,176,.95)':'rgba(255,248,232,.95)';x.beginPath();x.arc(s.x,s.y,SC[s.size].r,0,7);x.stroke()}
  x.restore()}
 if(ed&&!charting)for(const s of scs)if(s.team===T&&s.size==='R'&&s.route&&s.route.length>=2){const[u,v]=s.route[s.route.length-1];
  x.beginPath();x.arc(v+.5,u+.5,.13,0,7);x.fillStyle='rgba(255,255,255,.92)';x.fill();x.lineWidth=3/S;x.strokeStyle='#2f9fb0';x.stroke();x.beginPath();x.arc(v+.5,u+.5,.05,0,7);x.fillStyle='#2f9fb0';x.fill()}
 if(carry&&!carry.edit&&(carry.dr||carry.dc)){const s=scs.find(q=>q.id===carry.id);if(s){x.save();x.setLineDash([.12,.08]);x.lineWidth=2.6/S;
  x.strokeStyle=carry.ok?'rgba(29,29,27,.75)':'rgba(196,48,40,.9)';x.fillStyle=carry.ok?'rgba(255,248,232,.38)':'rgba(217,84,59,.25)';
  for(const[u,v]of pieceTiles(s)){rr(x,v+carry.dc+.06,u+carry.dr+.06,.88,.88,.14);x.fill();x.stroke()}
  x.setLineDash([]);x.globalAlpha=.85;x.translate(carry.dc,carry.dr);drawSC(x,s);x.restore()}}
 if(hover&&ed&&farmOf(hover.r,hover.c)===T&&!flash){x.lineWidth=2/S;x.strokeStyle='rgba(59,50,41,.55)';rr(x,hover.c+.06,hover.r+.06,.88,.88,.12);x.stroke();
  if(usable(hover.r,hover.c)&&tool.kind==='sc'&&!charting&&!(tool.v==='M'&&own[hover.r][hover.c])){const q=scCells(tool.v,hover.r,hover.c,T);
   if(q){x.save();x.setLineDash([.12,.08]);x.lineWidth=2.4/S;x.strokeStyle='rgba(29,29,27,.7)';x.fillStyle='rgba(255,248,232,.28)';let a=1e9,b=1e9,e=-1,f=-1;for(const[u,v]of q){a=Math.min(a,u);b=Math.min(b,v);e=Math.max(e,u);f=Math.max(f,v)}rr(x,b+.05,a+.05,f-b+.9,e-a+.9,.16);x.fill();x.stroke();x.restore()}}
  if(usable(hover.r,hover.c)&&tool.kind==='sc'&&!charting){x.setLineDash([.1,.1]);x.strokeStyle='rgba(29,29,27,.35)';x.beginPath();x.arc(hover.c+.5,hover.r+.5,SC[tool.v].r,0,7);x.stroke();x.setLineDash([])}}
 if(flash){const a=1-flash.t/.6;x.fillStyle=`rgba(217,84,59,${.35*a})`;rr(x,flash.c+.035+Math.sin(flash.t*40)*.03*a,flash.r+.035,.93,.93,.14);x.fill()}
 if(raidOn())for(const s of scs)drawView(x,s);
 for(const s of scs)drawSC(x,s);
 for(const s of scs)drawBadge(x,s);
 for(const b of blasts){const a=1-b.t/1.2;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){if(!usable(b.r+i,b.c+j))continue;x.fillStyle=`rgba(217,84,59,${(i||j?.22:.45)*a})`;rr(x,b.c+j+.035,b.r+i+.035,.93,.93,.14);x.fill()}
  x.strokeStyle=`rgba(217,84,59,${.6*a})`;x.lineWidth=2/S;x.beginPath();x.arc(b.c+.5,b.r+.5,.3+b.t*2.2,0,7);x.stroke()}
 for(const p of parts){x.globalAlpha=Math.min(1,p.life*2);x.fillStyle=p.col;x.beginPath();x.arc(p.x,p.y-p.z*.3,.025,0,7);x.fill()}x.globalAlpha=1;
 drawLabels(x);tf(x);
 const live=crows.slice().sort((a,b)=>a.z-b.z);
 for(const c of live)drawCrow(x,c,true);
 for(const c of live)drawCrow(x,c,false);
 /* royals fly above the flock, each with a glowing ring so you can pick them out */
 for(const g of royals)if(g.st!=='wait')drawCrow(x,g,true);
 for(const g of royals){if(g.st==='wait')continue;const p=.5+.5*Math.sin(sim.t*4+g.seed),r=g.size*CS*.34*(1+g.z*.32);
  x.strokeStyle=g.kind===4?`rgba(240,190,70,${.45+.35*p})`:`rgba(110,230,220,${.45+.35*p})`;x.lineWidth=(2+p*1.5)/S;x.beginPath();x.arc(g.x,g.y,r,0,7);x.stroke();
  drawCrow(x,g,false)}
 for(const g of rings){const a=1-g.t/.8;x.strokeStyle=`rgba(29,29,27,${a*.4})`;x.lineWidth=1.5/S;x.beginPath();x.arc(g.x,g.y,.2+g.t*1.6,0,7);x.stroke()}
 for(const h of hawks)drawHawk(x,h,true);
 for(const h of hawks)drawHawk(x,h,false);
 if(paperPat){x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='multiply';x.fillStyle=paperPat;x.fillRect(0,0,cv.width,cv.height);x.globalCompositeOperation='source-over'}}
/* team names sit in the margins, drawn in screen space so they stay crisp */
function drawLabels(x){if(cam.w<W)return;x.setTransform(DPR,0,0,DPR,0,0);const fs=Math.max(10,Math.min(14,S*.42));
 x.font=FARMFONT.replace(' ',` ${Math.round(fs*1.15)}px `);x.textBaseline='middle';
 let pct=null;if(raidOn()||game.mode==='results'||game.mode==='map'||game.mode==='market'){const v=teamValue();pct=v.t.map((n,t)=>sim.startTeam&&sim.startTeam[t]?Math.round(n/sim.startTeam[t]*100):null)}
 for(let t=0;t<4;t++){const[r0,c0]=FO[t],wx=c0+N/2,wy=t<2?-M/2:W+M/2,sx=(wx-cam.x)*S,sy=(wy-cam.y)*S;
  const name=game.teams[t].name,extra=pct&&pct[t]!=null?'  '+pct[t]+'%':'',tw=x.measureText(name+extra).width,x0=sx-(tw+fs)/2;
  x.fillStyle=TEAMC[t];x.beginPath();x.arc(x0+fs*.3,sy,fs*.3,0,7);x.fill();
  x.fillStyle='#3b3229';x.textAlign='left';x.fillText(name,x0+fs*.85,sy);
  if(extra){x.fillStyle='#8d806c';x.fillText(extra,x0+fs*.85+x.measureText(name).width,sy)}}}

/* ---------- vintage film-leader countdown: 3 to 1, then the crows come ---------- */
const CD=3;
let audio=null;
function beep(f,d,v){if(!game.sound)return;try{audio=audio||new(window.AudioContext||window.webkitAudioContext)();const o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(v,audio.currentTime);g.gain.exponentialRampToValueAtTime(.0001,audio.currentTime+d);o.connect(g).connect(audio.destination);o.start();o.stop(audio.currentTime+d)}catch(e){}}
let scratches=[];
function drawLeader(t){const x=fctx,w=fx.width,h=fx.height;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);
 if(t>=CD){const a=Math.max(0,1-(t-CD)/.6);x.fillStyle=`rgba(255,255,250,${a*.9})`;x.fillRect(0,0,w,h);return}
 const n=CD-Math.floor(t),f=t%1,jx=(R()-.5)*w*.004,jy=(R()-.5)*h*.004,fl=.94+R()*.06;
 x.save();x.translate(jx,jy);
 x.fillStyle=CDCLIP?`rgba(${Math.round(120*fl)},${Math.round(128*fl)},${Math.round(112*fl)},.28)`:`rgb(${Math.round(150*fl)},${Math.round(160*fl)},${Math.round(144*fl)})`;x.fillRect(-10,-10,w+20,h+20);
 const cx=w/2,cy=h/2,Rr=Math.min(w,h)*.36,a0=-Math.PI/2,a1=a0+f*Math.PI*2;
 x.fillStyle='rgba(40,48,38,.22)';x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,Math.hypot(w,h),a0,a1);x.closePath();x.fill();
 x.strokeStyle=CDCLIP?'rgba(250,250,240,.55)':'rgba(38,44,36,.85)';x.lineWidth=Math.max(1.5,w*.004);
 x.beginPath();x.moveTo(0,cy);x.lineTo(w,cy);x.moveTo(cx,0);x.lineTo(cx,h);x.stroke();
 x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a1)*Math.hypot(w,h),cy+Math.sin(a1)*Math.hypot(w,h));x.stroke();
 x.strokeStyle='rgba(250,250,244,.95)';x.lineWidth=Math.max(2,w*.011);
 x.beginPath();x.arc(cx,cy,Rr,0,7);x.stroke();x.beginPath();x.arc(cx,cy,Rr*.84,0,7);x.stroke();
 x.font=`700 ${Math.round(Rr*1.25)}px Futura,"Century Gothic","Avenir Next","Trebuchet MS",sans-serif`;x.textAlign='center';x.textBaseline='middle';
 if(CDCLIP){x.lineJoin='round';x.lineWidth=Math.max(3,w*.012);x.strokeStyle='rgba(20,22,18,.85)';x.strokeText(String(n),cx,cy+Rr*.06);x.fillStyle='rgba(252,250,240,.97)'}else x.fillStyle='rgba(58,68,56,.96)';
 x.fillText(String(n),cx,cy+Rr*.06);
 for(let i=0;i<260;i++){const px=R()*w,py=R()*h,s=R()*w*.003+.5;x.fillStyle=R()<.5?`rgba(20,24,18,${R()*.35})`:`rgba(255,255,245,${R()*.3})`;x.fillRect(px,py,s,s)}
 if(R()<.12||!scratches.length)scratches=Array.from({length:1+(R()*3|0)},()=>({x:R()*w,a:.15+R()*.3,wd:.5+R()*1.5}));
 for(const s of scratches){x.strokeStyle=`rgba(240,240,230,${s.a})`;x.lineWidth=s.wd;x.beginPath();x.moveTo(s.x,0);x.lineTo(s.x+(R()-.5)*4,h);x.stroke()}
 if(R()<.25){x.fillStyle='rgba(20,22,18,.5)';x.beginPath();x.arc(R()*w,R()*h,R()*w*.008+1,0,7);x.fill()}
 const g=x.createRadialGradient(cx,cy,Math.min(w,h)*.3,cx,cy,Math.hypot(w,h)*.55);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(10,12,8,.5)');x.fillStyle=g;x.fillRect(-10,-10,w+20,h+20);
 x.restore()}

/* ---------- game flow ---------- */
function setMode(m){game.mode=m;hover=null;if(m==='map')mapT=performance.now();
 if(m==='setup'){game.left=game.setupSecs;game.paused=false;tool={kind:'crop',v:'corn'};setCam(LIVE&&LIVE.host?-1:game.team)}
 else setCam(-1);
 $('#report').hidden=!['lobby','results','final','market'].includes(m);
 clearTimeout(mkTimer);if(m==='market'){mkList=mkOrder();mkI=0;mkHand=false;mkShow()}
 if(m==='lobby')$('#report').innerHTML=lobbyCard();
 if(m==='results'){$('#report').innerHTML=resultsCard();tally($('#report'))}
 if(m==='final')$('#report').innerHTML=finalCard();
 $('#report').querySelectorAll('svg').forEach(s=>s.setAttribute('aria-hidden','true'));
 $('#fx').hidden=m!=='countdown';{const b=$('#cdbg');if(m==='countdown'&&CDCLIP){const i=Math.min(ROUNDS,game.round)-1;b.src=CDCLIP[i];b.classList.toggle('late',i===4);b.hidden=false}else b.hidden=true}renderRail();if(LIVE)LIVE.mode(m)}
function nextTeam(){if(charting)endChart();let t=game.team+1;while(t<4&&game.cpu[t])t++;if(t<4){game.team=t;setMode('setup')}else{planCPUs();setMode('ready')}}
function firstHuman(){return Math.max(0,game.cpu.indexOf(false))}
function releaseCrows(){if(!anyCrops()){const g=$('#go');if(g){g.classList.remove('nudge');void g.offsetWidth;g.classList.add('nudge')}return}game.cd=0;game.lastN=0;setMode('countdown')}
function replantAll(){resetRoyalDamage();royals=[];for(const row of crops)for(const cp of row)if(cp){cp.hp=100;cp.b=-1}regroupHens();cropAll=true;hawks=[]}
function startGame(){for(let t=0;t<4;t++)clearFarm(t);game.round=1;game.team=firstHuman();game.rounds=[];game.teams.forEach(T=>{T.total=0;T.last=0;T.hawks=0});sim.phase='idle';sim.startTeam=null;hawks=[];royals=[];setMode('setup')}
function act(a,el){
 switch(a){
 case'start':startGame();break;
 case'newfields':newPlots('FIELD-'+String(1000+(R()*9000|0)));samplePlan(0);planCPUs();break;
 case'sound':game.sound=!game.sound;el.textContent=game.sound?'On':'Off';el.setAttribute('aria-pressed',game.sound);break;
 case'pause':game.paused=!game.paused;renderRail();break;
 case'next':nextTeam();break;
 case'crop':pick('crop',el.dataset.k);break;
 case'sc':pick('sc',el.dataset.k);break;
 case'axis':scAxis=+el.dataset.k;renderRail();break;
 case'erase':pick('erase',null);break;
 case'fear':showFear=!showFear;renderRail();break;
 case'hminus':{const T=game.teams[game.team];if(T.hawks>0)T.hawks--;renderRail();break}
 case'hplus':{const T=game.teams[game.team];if(T.hawks<12)T.hawks++;renderRail();break}
 case'sample':samplePlan(game.team);renderRail();break;
 case'clear':clearFarm(game.team);renderRail();break;
 case'release':releaseCrows();break;
 case'speed':sim.speed=SPEEDS[(SPEEDS.indexOf(sim.speed)+1)%3];renderRail();break;
 case'nextround':game.round++;game.team=firstHuman();replantAll();sim.startTeam=null;setMode('setup');break;
 case'final':setMode('final');break;
 case'scores':if(game.mode==='map')setMode(mkOrder().length?'market':'results');else if(game.mode==='market')setMode('results');break;
 case'mknext':if(game.mode==='market'&&mkI<mkList.length-1){mkI++;mkShow()}break;
 case'mkprev':if(game.mode==='market'&&mkI>0){mkHand=true;mkI--;mkShow()}break;
 case'newgame':game.teams.forEach(T=>{T.total=0;T.last=0;T.hawks=0});game.rounds=[];game.round=1;sim.startTeam=null;replantAll();setMode('lobby');break;
 default:if(LIVE)LIVE.act(a,el);
 }
 if(LIVE)LIVE.after(a)}
function pick(kind,v){if(charting)endChart();tool={kind,v};renderRail()}

/* ---------- rail ---------- */
const SPEEDS=[1,2,4];
const ICON={
 erase:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="m4 15 9-9 6 6-7 7H7z"/><path d="m9 10 6 6M12 19h8"/></svg>',
 fear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8" stroke-dasharray="3 2.4"/><circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" opacity=".35"/></svg>',
 sample:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/></svg>',
 clear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12"/></svg>',
 play:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z"/></svg>',
 pause:'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/></svg>',
 next:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg>'};
const pr=b=>` aria-pressed="${b}"`;
function railHTML(){if(LIVE)return LIVE.railHTML();const m=game.mode,L=lvl(),T=game.teams[game.team];let h='';
 if(m!=='lobby')h+=secRound();
 if(m==='setup'){
  h+=`<section class="turn" style="--tc:${TEAMC[game.team]}"><div class="tname"><i></i><span>${esc(T.name)}</span></div>
  <button class="play" data-act="next">I'm ready${ICON.next}</button></section>`;h+=secTools(T)}
 if(m==='ready'||m==='countdown')h+=`<section><button class="play" id="go" data-act="release"${m==='countdown'?' disabled':''}>${ICON.play}Release crows</button></section>`;
 if(m==='map')h+=secMap(true);
 if(m==='market')h+=secMkt(true);
 if(m==='raid'){const n=SPEEDS.indexOf(sim.speed)+1;h+=`<section><div class="group"><button data-act="speed" title="Speed"><svg viewBox="0 0 24 24" fill="currentColor">${[0,1,2].map(i=>`<path d="M${4+i*6} 7l6 5-6 5z" opacity="${i<n?1:.18}"/>`).join('')}</svg><span class="cap">Speed ${sim.speed}×</span></button></div></section>`}
 h+=(m==='map'||m==='market'?'':secStand(m))+secKey(m);
 return h}
function secRound(){const L=lvl();return `<section><div class="head">Round ${game.round} of ${ROUNDS}</div><div class="lvl">${esc(L.name)}</div><div class="lvlbar">${LEVELS.map((_,i)=>`<b class="${i<game.round?'on':''}"></b>`).join('')}</div></section>`}
function secTools(T){return`  <section><div class="head">Plant</div><div class="group">${Object.keys(CROPS).map(k=>`<button data-act="crop" data-k="${k}" title="${k==='eggs'?'Chickens: paint coop tiles. Every 3 touching tiles get a chicken, which lays an egg on each':CROPS[k].name+', '+CROPS[k].count+' per tile'}"${pr(tool.kind==='crop'&&tool.v===k)}>${cropIcon(k)}<span class="cap">${k==='eggs'?'Chickens':CROPS[k].name}</span></button>`).join('')}</div></section>
  <section><div class="head">Protect</div><div class="group">${Object.entries(SC).map(([k,D])=>`<button class="sc" data-act="sc" data-k="${k}" aria-label="${D.name}" title="${D.name}"${pr(tool.kind==='sc'&&tool.v===k)}>${scIcon(k)}<span class="cap">${D.short}</span></button>`).join('')}</div>${tool.kind==='sc'&&tool.v==='M'?secAxis():''}
  <div class="group"><button data-act="erase" title="Clear a tile"${pr(tool.kind==='erase')}>${ICON.erase}<span class="cap">Erase</span></button><button data-act="fear" title="Show where scarecrows reach"${pr(showFear)}>${ICON.fear}<span class="cap">Scare zones</span></button></div>${showFear?`<div class="fearkey"><span><i style="background:rgba(40,34,28,.38)"></i>Open</span><span><i style="background:rgba(240,190,60,.75)"></i>Light</span><span><i style="background:rgba(232,120,40,.8)"></i>Strong</span><span><i style="background:rgba(196,48,40,.85)"></i>Overlap</span><span><i class="taken"></i>Taken</span></div>`:''}</section>
  <section><div class="head">Robot hawks</div>
   <div class="stepper"><button data-act="hminus" aria-label="One fewer hawk"${T.hawks<=0?' disabled':''}>−</button><div class="hawkct">${hawkIcon(30)}<span>${T.hawks}</span></div><button data-act="hplus" aria-label="One more hawk"${T.hawks>=12?' disabled':''}>+</button></div></section>
  <section><div class="head">Your farm</div><div class="group"><button data-act="sample" title="Load a sample farm">${ICON.sample}<span class="cap">Sample</span></button><button data-act="clear" title="Clear your farm">${ICON.clear}<span class="cap">Clear</span></button></div></section>`}
function secStand(m){if(m==='lobby')return'';const live=m==='raid'||m==='countdown';
 return `<div class="sep"></div><section><div class="head lbh"><span>Leaderboard</span></div><div class="lbcols"><span>Rank</span><span></span></div><div class="stand" id="stand">${standHTML()}</div></section>`}
/* teams by total money, best first; equal totals share a rank, and nobody is ranked before any money is in */
const RANKN=['I','II','III','IV','V'],ORD=['1st','2nd','3rd','4th','5th'];
function standOrder(){return[0,1,2,3].sort((a,b)=>game.teams[b].total-game.teams[a].total||a-b)}
function rankOf(t){const v=game.teams[t].total;return Math.max(...game.teams.map(T=>T.total))>0?game.teams.filter(T=>T.total>v).length:-1}
function secKey(m){return`<div class="sep"></div><section>${m==='lobby'?'':`<div class="head">${m==='raid'||m==='results'||m==='map'||m==='market'?'This wave':'Next wave'}</div>`}<div class="key">${(()=>{const mix=waveMix();return[1,2,3].map(k=>`<div${m!=='lobby'&&!mix[k]?' class="none"':''}><canvas data-kind="${k}" width="168" height="120"></canvas><div><b>${CK[k].name}</b>${m!=='lobby'?`<span class="ct">${mix[k]?mix[k]:'none'}</span>`:''}</div></div>`).join('')+[4,5].map(k=>{const on=game.round>=ROYAL[k].from;
  return`<div class="royal${m!=='lobby'&&!on?' none':''}"><canvas data-kind="${k}" width="168" height="120"></canvas><div><b>${CK[k].name}</b>${m!=='lobby'&&on?'<span class="ct">1</span>':`<span class="ct when">From round ${ROYAL[k].from}</span>`}</div></div>`}).join('')})()}</div></section>`}
function standHTML(){const live=game.mode==='raid'&&sim.startTeam;let v=null;if(live)v=teamValue();
 return standOrder().map(t=>{const T=game.teams[t],r=rankOf(t),rk=`<span class="rk">${r<0?'':ORD[r]}</span>`,cls=`lb${r>=0?' r'+(r+1):''}`;
  if(live){const p=sim.startTeam[t]?v.t[t]/sim.startTeam[t]:0;return`<div class="${cls}">${rk}<i style="background:${TEAMC[t]}"></i><span class="farm">${esc(T.name)}</span><b>${Math.round(p*100)}%</b><div class="tr"><u style="width:${p*100}%;background:${TEAMC[t]}"></u></div></div>`}
  return`<div class="${cls}">${rk}<i style="background:${TEAMC[t]}"></i><span class="farm">${esc(T.name)}</span><b>${money(T.total)}</b></div>`}).join('')}
function renderRail(){const el=$('#rail');el.innerHTML=railHTML();el.querySelectorAll('svg').forEach(s=>s.setAttribute('aria-hidden','true'));el.querySelectorAll('canvas[data-kind]').forEach(c=>drawCrowIcon(c,+c.dataset.kind));updLive()}
function updLive(){const m=game.mode,p=$('#pill');if(LIVE&&LIVE.updLive(p))return;
 const ck=$('#clock');if(ck&&game.setupSecs){ck.textContent=fmt(game.left);ck.classList.toggle('low',game.left<=10)}
 if(m==='raid'){const s=$('#stand');if(s)s.innerHTML=standHTML()}
 if(m==='setup'){p.hidden=false;p.innerHTML=`<div class="pr"><i style="background:${TEAMC[game.team]}"></i><span class="farm">${esc(game.teams[game.team].name)}</span>${game.setupSecs?`<b class="${game.left<=10?'low':''}">${game.paused?'Paused':fmt(game.left)}</b>`:''}</div>`}
 else if(m==='raid'){p.hidden=false;p.innerHTML=`<div class="pr"><span>Round ${game.round} · ${esc(lvl().name)}${royalKinds().map(k=>' · '+CK[k].name).join('')}</span></div><div class="bar"><u style="width:${Math.min(100,sim.rt/RAID_LEN*100)}%"></u></div>`}
 else if(m==='ready'){p.hidden=false;p.innerHTML=`<div class="pr"><span>Round ${game.round} · ${esc(lvl().name)} is coming</span></div>`}
 else p.hidden=true}

$('#rail').addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&!b.disabled)act(b.dataset.act,b)});
$('#report').addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(b&&!b.disabled)act(b.dataset.act,b)});
$('#report').addEventListener('input',e=>{const i=e.target.dataset.name;if(i==null)return;game.teams[+i].name=e.target.value.trim()||TEAMNAMES[+i];if(LIVE)LIVE.named(+i)});
$('#done').onclick=()=>endChart();
$('#undo').onclick=()=>{const s=scs.find(x=>x.id===charting);if(!s)return;if(s.route.length>1){const p=s.route.pop();own[p[0]][p[1]]=null;changed()}else{removeSC(s.id);changed()}};

function tileAt(e){const b=cv.getBoundingClientRect(),k=cam.w/b.width;return{c:Math.floor(cam.x+(e.clientX-b.left)*k),r:Math.floor(cam.y+(e.clientY-b.top)*k)}}
cv.addEventListener('pointermove',e=>{hover=tileAt(e);
 if(carry&&!carry.edit){if(inb(hover.r,hover.c))carryMove(hover.r,hover.c);cv.style.cursor='grabbing';return}
 const mine=!charting&&canEdit()&&inb(hover.r,hover.c)&&own[hover.r][hover.c]&&farmOf(hover.r,hover.c)===game.team&&tool.kind!=='erase';cv.style.cursor=mine?'grab':'';
 if(painting&&(charting||tool.kind==='crop'||tool.kind==='erase')){const k=hover.r+','+hover.c;if(k!==lastPaint){lastPaint=k;place(hover.r,hover.c,true)}}});
cv.addEventListener('pointerleave',()=>{hover=null;painting=false});
cv.addEventListener('pointerdown',e=>{const t=tileAt(e);lastPaint=t.r+','+t.c;if(carryStart(t.r,t.c)){painting=!!carry.edit;return}painting=true;place(t.r,t.c,false)});
addEventListener('pointerup',()=>{painting=false;if(carry)carryEnd()});

function resize(){const st=$('#stage'),narrow=innerWidth<=820,cs=getComputedStyle(st);let sz;
 if(narrow)sz=st.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight);else sz=Math.min(st.clientWidth-40,st.clientHeight-40);
 sz=Math.max(280,Math.floor(sz));if(sz===SZ&&cv.width>300)return;SZ=sz;DPR=Math.min(2,devicePixelRatio||1);S=SZ/cam.w;
 for(const c of[cv,tcv,ccv,fx]){c.width=Math.round(sz*DPR);c.height=Math.round(sz*DPR)}cv.style.width=cv.style.height=fx.style.width=fx.style.height=sz+'px';
 renderTerrain();cropAll=true}
const ro=new ResizeObserver(resize);ro.observe($('#stage'));

let last=performance.now(),hudT=0;
function frame(dt){
 if(camMoving){const k=Math.min(1,dt*6);let done=true;for(const p of['x','y','w']){const d=camT[p]-cam[p];if(Math.abs(d)>.002){cam[p]+=d*k;done=false}else cam[p]=camT[p]}
  S=SZ/cam.w;if(done){camMoving=false;cropAll=true}}
 if(game.mode==='setup'&&game.setupSecs&&!game.paused){game.left-=dt;if(game.left<=0){game.left=0;LIVE?LIVE.timeUp():nextTeam()}}
 if(game.mode==='countdown'){game.cd+=dt;const n=Math.floor(game.cd);if(n!==game.lastN&&game.cd<CD){game.lastN=n;beep(n===CD-1?1250:880,.14,.07)}
  if(game.cd>=CD){beep(1600,.35,.09);$('#cdbg').hidden=true;if(!LIVE||LIVE.host)startRaid();game.mode='raid';renderRail()}
  drawLeader(game.cd)}
 if(game.mode==='raid'&&game.cd<CD+.7){game.cd+=dt;drawLeader(game.cd);if(game.cd>=CD+.7)$('#fx').hidden=true}
 if(!(LIVE&&LIVE.frame(dt))){let t=dt*(raidOn()?sim.speed:1);while(t>0){const h=Math.min(.02,t);step(h);t-=h}}
 hudT-=dt;if(hudT<=0){hudT=.2;updLive()}}
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(plot){frame(dt);draw()}requestAnimationFrame(loop)}

makePaper();makeSky();if(skyURL){document.body.style.backgroundImage=`url(${skyURL})`;document.body.style.backgroundSize='cover';document.body.style.backgroundAttachment='fixed'}else if(paperURL)document.body.style.backgroundImage=`url(${paperURL})`;newPlots('FIELD-0417');samplePlan(0);planCPUs();resize();if(LIVE)LIVE.init();setMode('lobby');
requestAnimationFrame(loop);

/* end-of-round tally: each number counts up from where it was, then the teams slide into their new order and get their ranks */
function tally(root){const els=[...root.querySelectorAll('[data-n]')];if(!els.length)return;
 const fmt=(e,v)=>e.dataset.f==='pct'?Math.round(v)+'%':e.dataset.f==='n'?String(Math.round(v)):e.dataset.f==='c'?'$'+v.toFixed(2):money(v),D=1100;let t0=null;
 for(const e of els)e.textContent=fmt(e,+(e.dataset.from||0));
 const step=now=>{if(!root.isConnected||!els[0].isConnected)return;if(t0==null)t0=now;let busy=false;
  for(const e of els){const p=Math.min(1,Math.max(0,(now-t0-(+e.dataset.d||0))/D)),k=1-Math.pow(1-p,3),a=+(e.dataset.from||0),b=+e.dataset.n;e.textContent=fmt(e,a+(b-a)*k);if(p<1)busy=true}
  if(busy)requestAnimationFrame(step);else setTimeout(()=>settle(root),250)};
 requestAnimationFrame(step)}
function settle(root){const rows=[...root.querySelectorAll('tr[data-t]')];if(!rows.length||!rows[0].isConnected)return;
 const par=rows[0].parentNode,top=new Map(rows.map(r=>[r,r.getBoundingClientRect().top]));
 rows.slice().sort((a,b)=>a.dataset.o-b.dataset.o).forEach(r=>par.appendChild(r));
 for(const r of rows){const dy=top.get(r)-r.getBoundingClientRect().top;r.style.transition='none';r.style.transform=`translateY(${dy}px)`}
 par.getBoundingClientRect();
 for(const r of rows){r.style.transition='transform .55s cubic-bezier(.2,.8,.2,1)';r.style.transform='';
  const rk=r.querySelector('.rk');if(rk)rk.textContent=r.dataset.rk;if(r.dataset.cls)r.classList.add(r.dataset.cls);r.classList.add('ranked')}}

/* ---------- raid map: after each raid, warm heat where birds ate and cool marks where they were scared off ---------- */
let mapT=0;
function secMap(btn){return`<section><div class="head">Raid map</div><div class="mapkey"><span><i class="ate"></i>Birds ate here</span><span><i class="scared"></i>Birds were scared off here</span></div>
 ${btn?`<button class="play" data-act="scores">See the scores${ICON.next}</button>`:'<div class="hint">The scores come next.</div>'}</section>`}
function drawHeat(x){const g=game.rounds[game.rounds.length-1];if(!g||!g.heat)return;
 const k=Math.min(1,(performance.now()-mapT)/700),e=g.heat.e,s=g.heat.s;
 x.fillStyle=`rgba(46,36,26,${.22*k})`;x.fillRect(-M,-M,W+2*M,W+2*M);
 for(let i=0;i<e.length;i+=2){const r=e[i]/W|0,c=e[i]%W,v=Math.min(1,e[i+1]/90),cx=c+.5,cy=r+.5,rad=.55+v*.3;
  const gr=x.createRadialGradient(cx,cy,0,cx,cy,rad);gr.addColorStop(0,`rgba(205,40,24,${(.25+.6*v)*k})`);gr.addColorStop(.45,`rgba(238,120,36,${(.18+.4*v)*k})`);gr.addColorStop(1,'rgba(250,200,60,0)');
  x.fillStyle=gr;x.beginPath();x.arc(cx,cy,rad,0,7);x.fill()}
 for(const[a,b]of s){const cx=a/10,cy=b/10,gr=x.createRadialGradient(cx,cy,0,cx,cy,.3);gr.addColorStop(0,`rgba(40,120,200,${.55*k})`);gr.addColorStop(1,'rgba(90,170,230,0)');
  x.fillStyle=gr;x.beginPath();x.arc(cx,cy,.3,0,7);x.fill()}
 for(const[a,b]of s){x.fillStyle=`rgba(235,246,255,${.85*k})`;x.beginPath();x.arc(a/10,b/10,.035,0,7);x.fill()}}

/* ---------- scouts: while they circle, the tiles they rate weakest light up as they pass over ---------- */
const sGlow=new Float32Array(W*W),sRate=new Float32Array(W*W);let sgLast=0,sgRe=0;
function drawScoutGlow(x){const now=performance.now()/1000,dt=Math.min(.05,Math.max(0,now-(sgLast||now)));sgLast=now;const ph=sim.phase;
 if(ph==='scout'){
  if((sgRe-=dt)<=0){sgRe=.3;for(let r=0;r<W;r++)for(let c=0;c<W;c++){const cp=crops[r][c],i=r*W+c;
   if(!cp||cp.hp<6){sRate[i]=0;continue}const f=fearAt(c+.5,r+.5,CROPS[cp.t].tree?.36:0).f;sRate[i]=Math.max(0,1-f/.45)}}
  for(const b of crows){if(!b.scout||b.gone)continue;
   for(let r=Math.max(0,Math.floor(b.y-2.4));r<=Math.min(W-1,Math.floor(b.y+2.4));r++)for(let c=Math.max(0,Math.floor(b.x-2.4));c<=Math.min(W-1,Math.floor(b.x+2.4));c++){const i=r*W+c;
    if(sRate[i]>.35&&Math.hypot(c+.5-b.x,r+.5-b.y)<2.4)sGlow[i]=Math.min(1,sGlow[i]+dt*1.6)}
   if((b.st==='dive'||b.st==='ground')&&b.r!=null&&inb(b.r,b.c))sGlow[b.r*W+b.c]=1}}
 else if(ph==='raid'||ph==='depart'){for(let i=0;i<W*W;i++)if(sGlow[i]>0)sGlow[i]=Math.max(0,sGlow[i]-dt*.3)}
 else{sGlow.fill(0);return}
 const p=.75+.25*Math.sin(now*3.2);x.lineWidth=2.2/S;
 for(let i=0;i<W*W;i++){const a=sGlow[i]*Math.max(.5,sRate[i]);if(a<.02)continue;const r=i/W|0,c=i%W;
  x.fillStyle=`rgba(255,222,110,${.34*a*p})`;rr(x,c+.05,r+.05,.9,.9,.14);x.fill();
  x.strokeStyle=`rgba(206,140,24,${.8*a*p})`;rr(x,c+.07,r+.07,.86,.86,.13);x.stroke()}}

/* sideways or upright for the medium scarecrow (R on the keyboard flips it) */
function secAxis(){const ic=v=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="${v?8:3}" y="${v?3:8}" width="${v?8:18}" height="${v?18:8}" rx="2"/><line x1="${v?8:12}" y1="${v?12:8}" x2="${v?16:12}" y2="${v?12:16}"/></svg>`;
 return`<div class="group axis">${[0,1].map(v=>`<button data-act="axis" data-k="${v}" title="${v?'Upright: two tiles, one above the other':'Sideways: two tiles side by side'} (R flips)"${pr(scAxis===v)}>${ic(v)}<span class="cap">${v?'Upright':'Sideways'}</span></button>`).join('')}</div>`}
addEventListener('keydown',e=>{if((e.key==='r'||e.key==='R')&&!e.metaKey&&!e.ctrlKey&&!/INPUT|TEXTAREA/.test((e.target&&e.target.tagName)||'')&&tool.kind==='sc'&&tool.v==='M'&&canEdit()){scAxis=1-scAxis;renderRail()}});

/* ---------- the market pop-up: after the raid map, each crop bounces in one at a time, with its price and how much of it each farm had ---------- */
const MK_STEP=5500;
function mkOrder(){const g=game.rounds[game.rounds.length-1];if(!g||!g.by)return[];
 const ks=Object.keys(CROPS).filter(k=>g.Q[k]>0||(sim.grown&&sim.grown[k]));
 /* crops the crows wiped out first, then cheapest to dearest, so the most valuable one lands last */
 return ks.sort((a,b)=>(g.Q[a]>0)-(g.Q[b]>0)||(g.price[a]||0)-(g.price[b]||0))}
function mkShow(){clearTimeout(mkTimer);if(game.mode!=='market')return;const rp=$('#report');rp.innerHTML=marketCard();rp.querySelectorAll('svg').forEach(s=>s.setAttribute('aria-hidden','true'));tally(rp);
 if(!mkHand&&mkI<mkList.length-1)mkTimer=setTimeout(()=>{mkI++;mkShow()},MK_STEP)}
function marketCard(){const g=game.rounds[game.rounds.length-1],k=mkList[mkI],C=CROPS[k],nm=C.name.toLowerCase(),Q=g.Q[k]||0,p=g.price[k]||0,last=mkI===mkList.length-1,top=last&&Q>0&&mkList.filter(q=>g.Q[q]>0).length>1;
 const cnt=t=>(g.by[t]&&g.by[t][k])||0,most=Math.max(...[0,1,2,3].map(cnt)),host=!LIVE||LIVE.host;
 const rows=[0,1,2,3].map((t,i)=>{const n=cnt(t),w=most?n/most*100:0,d=700+i*180;
  return`<div class="mkrow${n===most&&n>0?' lead':''}" style="--tc:${TEAMC[t]};--d:${d}ms"><span class="nm farm"><i></i>${esc(game.teams[t].name)}</span>
   <div class="mkbar"><u style="--w:${w}%"><b>${cropIcon(k)}</b></u></div>
   <span class="mkn" data-n="${n}" data-f="n" data-d="${d}">${n}</span><span class="mkm" data-n="${n*p}" data-d="${d+500}">${money(n*p)}</span></div>`}).join('');
 return`<div class="card mkt">
 <div class="mktop"><h3>Round ${g.round} · The market</h3><div class="mkdots">${mkList.map((q,i)=>`<i class="${i===mkI?'on':i<mkI?'was':''}"></i>`).join('')}</div></div>
 <div class="mkbody" key="${mkI}">
  <div class="mkcrop"><span class="mkicon">${cropIcon(k)}</span><h2 class="crown">${esc(C.name)}</h2>${top?'<span class="mktag">Most valuable</span>':''}</div>
  ${Q>0?`<div class="mkmath"><span>${money(g.pot)} pot</span><s>÷</s><span>${Q} ${nm}</span><s>=</s><b><em data-n="${p}" data-f="c" data-d="250">$${p.toFixed(2)}</em> each</b></div>
  <div class="coins">${[0,1,2,3,4,5,6].map(i=>`<i style="--x:${12+i*12}%;--cd:${300+((i*37)%7)*90}ms"></i>`).join('')}</div>
  <div class="mkrows">${rows}</div>`:`<div class="mkgone">The crows ate every last one. Nobody is paid for ${nm} this round.</div>`}
 </div>
 <div class="acts mkacts"><button class="txt" data-act="mkprev"${mkI?'':' disabled'} aria-label="Previous crop"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 6-6 6 6 6"/></svg></button><button class="txt" data-act="mknext"${last?' disabled':''} aria-label="Next crop"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg></button>
  ${host?`<button class="txt ok" data-act="scores">See the scores <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg></button>`:'<span class="wait">The scores come next.</span>'}</div></div>`}
function secMkt(btn){return`<section><div class="head">Market</div>${btn?`<button class="play" data-act="scores">See the scores${ICON.next}</button>`:'<div class="hint">The scores come next.</div>'}</section>`}
