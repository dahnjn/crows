
function step(dt){
 sim.t+=dt;sim.cx=W/2+Math.sin(sim.t*.13)*2;sim.cy=W/2+Math.cos(sim.t*.11)*2;
 if(raidOn())sim.rt+=dt;
 if(flash){flash.t+=dt;if(flash.t>.6)flash=null}
 const gc=sim.gc;gc.fill(0);for(const c of crows)if(c.st==='ground'&&c.key!=null)gc[c.key]++;
 if(sim.phase==='arrive'&&sim.rt>3.5){pickScouts();sim.phase='scout'}
 else if(sim.phase==='scout'){sim.scoutT+=dt;const sc=crows.filter(c=>c.scout&&!c.gone);
  if(sc.some(c=>c.fed>2.2)||sim.rt>15){sim.phase='raid';sim.raidAt=sim.rt}
  else if(sim.scoutT>5&&sc.every(c=>c.st==='circle'||c.st==='flee'||c.st==='perch'||c.st==='depart')){sc.forEach(c=>c.scout=false);pickScouts()}}
 else if(sim.phase==='raid'){let lf=0;for(const row of crops)for(const cp of row)if(cp&&cp.hp>5)lf++;
  for(let f=0;f<4;f++)if(!sim.spookF[f]&&sim.alarmF[f]>=sim.thr){sim.spookF[f]=1;
   for(const c of crows)if(!c.gone&&c.kind!==3&&(c.st==='ground'||c.st==='dive'||(c.st==='perch'&&c.sat))&&farmOf(c.r,c.c)===f){takeoff(c);c.ct=.4+R()}}
  if(sim.rt>RAID_LEN||!lf||crows.every(c=>c.st==='depart')){sim.phase='depart';for(const c of crows)if(!c.gone&&c.st!=='depart')depart(c,'time')}}
 else if(sim.phase==='depart'&&crows.every(c=>c.gone)&&royals.every(g=>g.gone)){sim.phase='done';endRound()}
 for(const s of scs)updSC(s,dt);
 for(const h of hens)updHen(h,dt);
 for(const hk of hawks)updHawk(hk,dt);for(const b of blasts)b.t+=dt;blasts=blasts.filter(b=>b.t<1.2);
 for(const c of crows)if(!c.gone)updCrow(c,dt);
 for(const g of royals)if(!g.gone)updRoyal(g,dt);royals=royals.filter(g=>!g.gone);updHeads(dt);
 crows=crows.filter(c=>!c.gone);
 for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vz-=4*dt;p.z=Math.max(0,p.z+p.vz*dt*.3);p.life-=dt}parts=parts.filter(p=>p.life>0);
 for(const g of rings)g.t+=dt;rings=rings.filter(g=>g.t<.8);
 for(let r=0;r<W;r++)for(let c=0;c<W;c++){const cp=crops[r][c];if(cp){const b=stage(cp);if(b!==cp.b){cp.b=b;dirtyT.add(r*W+c)}}}}

/* ---------- robot hawks: each team's own, guarding only its own farm ---------- */
function mkHawk(team,i,n){const[r0,c0]=FO[team],x=c0+N/2+(i-(n-1)/2)*.7,hy=team<2?-M-1.4:W+M+1.4;
 return{team,x,y:hy+(team<2?-R():R()),z:1,vx:0,vy:0,h:team<2?Math.PI/2:-Math.PI/2,home:x,hy,tgt:null,tr:0,tc:0,tt:0,ang:R()*6.28,phase:R()*6.28,cool:i*.3}}
const threat=c=>c.st==='ground'||(c.st==='dive'&&c.z<.55&&Math.hypot(c.tx-c.x,c.ty-c.y)<.9);
function hawkTarget(hk){let best=null,bs=-1;
 for(const c of crows){if(c.gone||!threat(c)||farmOf(c.r,c.c)!==hk.team)continue;const cp=crops[c.r]?.[c.c];if(!cp||cp.hp<=0)continue;
  if(hawks.some(o=>o!==hk&&o.tgt&&o.tr===c.r&&o.tc===c.c))continue;
  const s=(c.dmg||0)+c.gut*.01+R()*.01;if(s>bs){bs=s;best=c}}
 return best}
/* a hawk strike is a bomb: it clears the birds off a wide patch, but it wrecks the crop it hits and badly damages the ones around it */
function strike(hk){const r=hk.tr,q=hk.tc;
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){const rr=r+a,qq=q+b,cp=crops[rr]?.[qq];if(!cp||cp.hp<=0||farmOf(rr,qq)!==hk.team)continue;
  cp.hp=a||b?Math.max(0,cp.hp-HAWK.splash):0;
  for(let i=0;i<(a||b?5:18);i++)parts.push({x:qq+.5+(R()-.5)*.6,y:rr+.5+(R()-.5)*.6,z:.1,vx:(R()-.5)*2.6,vy:(R()-.5)*2.6,vz:1+R()*1.5,life:.9,col:CROPS[cp.t].color})}
 sim.strikes[hk.team]++;
 blasts.push({r,c:q,t:0});rings.push({x:q+.5,y:r+.5,t:0});
 for(const c of crows){if(c.gone||c.st==='depart')continue;const d=Math.hypot(c.x-q-.5,c.y-r-.5);
  if(d<HAWK.clear&&c.z<.8){scareMark(c);depart(c,'off');c.boost=1;sim.alarmF[hk.team]+=2;continue}
  if(d<HAWK.warn){c.mem.push({x:q+.5,y:r+.5,w:1.2});if(c.kind===1)c.fear+=.6*(1-d/HAWK.warn)}}}
function updHawk(hk,dt){hk.cool=Math.max(0,hk.cool-dt);const active=sim.phase==='raid'&&sim.rt>sim.raidAt+2;let tx,ty,tz=1,sp=4.4;
 const[r0,c0]=FO[hk.team];
 if(hk.tgt&&!(crops[hk.tr][hk.tc]?.hp>0))hk.tgt=null;
 if(!hk.tgt&&active&&hk.cool<=0){const c=hawkTarget(hk);if(c){hk.tgt=c;hk.tr=c.r;hk.tc=c.c;hk.tt=0}}
 if(hk.tgt){hk.tt+=dt;tx=hk.tc+.5;ty=hk.tr+.5;const d=Math.hypot(tx-hk.x,ty-hk.y);tz=Math.min(1,d*.4);sp=d<1.2?3.2:5.4;
  if(d<.16&&hk.z<.3){strike(hk);hk.tgt=null;hk.cool=HAWK.cool}}
 else if(active){hk.ang+=dt*.55;tx=c0+N/2+Math.cos(hk.ang)*2.8;ty=r0+N/2+Math.sin(hk.ang)*2.8}
 else{tx=hk.home;ty=hk.hy+(hk.team<2?-.8:.8)}
 const dx=tx-hk.x,dy=ty-hk.y,d=Math.hypot(dx,dy)||1,v=Math.min(sp,d*3);
 hk.vx+=(dx/d*v-hk.vx)*Math.min(1,dt*5);hk.vy+=(dy/d*v-hk.vy)*Math.min(1,dt*5);hk.x+=hk.vx*dt;hk.y+=hk.vy*dt;
 hk.z+=(tz-hk.z)*Math.min(1,dt*5);
 if(Math.hypot(hk.vx,hk.vy)>.2)hk.h+=angD(Math.atan2(hk.vy,hk.vx),hk.h)*Math.min(1,dt*8);
 hk.phase+=dt*(hk.tgt&&hk.z<.6?2:7)}

function pickScouts(){sim.scoutT=0;for(const c of crows.filter(c=>c.st==='circle').sort((a,b)=>b.bold-a.bold).slice(0,4)){c.scout=true;c.fed=0;const t=chooseTarget(c);if(t)setTarget(c,t.r,t.q)}}

function anyCrops(){return crops.some(row=>row.some(Boolean))}
function startRaid(){if(raidOn())return;if(charting)endChart();
 claims={};sim.phase='arrive';sim.rt=0;sim.flees=0;sim.alarmF=[0,0,0,0];sim.spookF=[0,0,0,0];sim.quit=0;sim.full=0;sim.out={};sim.strikes=[0,0,0,0];sim.heads=[0,0,0,0];sim.wires=[0,0,0,0];sim.feast=[0,0,0,0];sim.heatE=new Float32Array(W*W);sim.heatS=[];scs.forEach(s=>s.scares=0);resetRoyalDamage();
 hawks=[];game.teams.forEach((T,t)=>{for(let i=0;i<T.hawks;i++)hawks.push(mkHawk(t,i,T.hawks))});blasts=[];
 const v=teamValue();sim.startTeam=v.t;sim.grown={};for(const row of crops)for(const cp of row)if(cp)sim.grown[cp.t]=1;
 sim.flock=flockSize();spawnRaid();royals=royalKinds().map(mkRoyal)}

/* ---------- market: each crop's pot ($100 times the round) is split over every piece harvested across all four farms ---------- */
function endRound(){const v=teamValue(),Q={},price={};
 for(const k in CROPS){Q[k]=v.by.reduce((a,b)=>a+(b[k]||0),0);price[k]=Q[k]?MARKET()/Q[k]:0}
 const rev=v.by.map(by=>Object.keys(CROPS).reduce((a,k)=>a+(by[k]||0)*price[k],0));
 const saved=v.t.map((n,t)=>sim.startTeam[t]?n/sim.startTeam[t]:0);
 game.teams.forEach((T,t)=>{T.last=rev[t];T.total+=rev[t]});
 game.rounds.push({round:game.round,pot:MARKET(),level:lvl().name,Q,price,rev,saved,by:v.by,strikes:sim.strikes.slice(),heads:(sim.heads||[0,0,0,0]).slice(),wires:(sim.wires||[0,0,0,0]).slice(),feast:(sim.feast||[0,0,0,0]).slice(),heat:heatData()});
 for(let i=0;i<5;i++)crows.push(mkCrow(W/2+(R()-.5)*14,-M-2-R()*3,'transit'));
 setMode('map')}
function scareMark(c){if(sim.heatS&&raidOn()&&sim.heatS.length<700)sim.heatS.push([Math.round(c.x*10),Math.round(c.y*10)])}
function heatData(){const e=[];if(sim.heatE)for(let i=0;i<W*W;i++)if(sim.heatE[i]>=1)e.push(i,Math.round(sim.heatE[i]));return{e,s:sim.heatS||[]}}
function resultsCard(){const g=game.rounds[game.rounds.length-1],last=game.round>=ROUNDS;
 const crops_=Object.keys(CROPS).filter(k=>sim.grown[k]);
 const mk=crops_.map(k=>`<tr><td><span class="nm">${cropIcon(k)}${CROPS[k].name}</span></td><td>${g.Q[k]}</td><td>${g.Q[k]?'$'+g.price[k].toFixed(2):'none left'}</td></tr>`).join('');
 const best=Math.max(...g.rev);
 const prev=t=>game.teams[t].total-g.rev[t],fin=standOrder(),before=[0,1,2,3].sort((a,b)=>prev(b)-prev(a)||a-b);
 const tm=before.map((t,i)=>{const T=game.teams[t],r=rankOf(t);return`<tr data-t="${t}" data-o="${fin.indexOf(t)}" data-rk="${r>=0?ORD[r]:''}" data-cls="${r>=0?'r'+(r+1):''}"><td class="rk"></td><td><span class="nm farm"><i style="background:${TEAMC[t]}"></i>${esc(T.name)}</span></td><td data-n="${g.saved[t]*100}" data-f="pct" data-d="${i*120}">${Math.round(g.saved[t]*100)}%</td><td class="${g.rev[t]===best&&best>0?'win':''}" data-n="${g.rev[t]}" data-d="${400+i*160}">${money(g.rev[t])}</td><td class="tot" data-n="${T.total}" data-from="${prev(t)}" data-d="${1500+i*160}">${money(T.total)}</td></tr>`}).join('');
 return`<div class="card"><div><h3>Round ${g.round} of ${ROUNDS}</h3><h2>${esc(g.level)}: the market</h2></div>
 <p>Each crop's market pays out ${money(g.pot)} this round, split over every piece harvested on all four farms. Fewer pieces means a higher price.</p>
 ${royalLine(g)}
 <table><tr><th>Crop</th><th>Harvested</th><th>Price each</th></tr>${mk||'<tr><td colspan="3">Nothing was grown.</td></tr>'}</table>
 <table class="lbt"><tr><th>Rank</th><th>Team</th><th>Saved</th><th>This round</th><th>Total</th></tr>${tm}</table>
 ${LIVE&&!LIVE.host?LIVE.waitLine():`<div class="acts"><button class="txt ok" data-act="${last?'final':'nextround'}">${last?'Final standings':'Next round'} <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 6 6 6-6 6"/></svg></button></div>`}</div>`}
function royalLine(g){const H=(g.heads||[]).reduce((a,b)=>a+b,0),Wr=(g.wires||[]).reduce((a,b)=>a+b,0),me=LIVE?LIVE.me:firstHuman(),bits=[],ofy=n=>me<0?'':` (${n} of yours)`;
 if(H)bits.push(`the King Crow took ${H} scarecrow head${H>1?'s':''}${ofy(g.heads[me])}`);
 if(Wr)bits.push(`the Queen Crow cut the wiring on ${Wr} robot${Wr>1?'s':''}${ofy(g.wires[me])}`);
 const Fe=(g.feast||[]).reduce((a,b)=>a+b,0);if(Fe)bits.push(`the Queen Crow ate ${Fe} tile${Fe>1?'s':''} of crops on farms with no robots left${ofy(g.feast[me])}`);
 return bits.length?`<p>This round ${bits.join(', and ')}. Everything is mended before the next round.</p>`:''}
/* the crop that paid the most per piece: in each round, and over the whole game (everything paid for it / every piece of it sold) */
function bestCrops(){const per=game.rounds.map(g=>{let k=null;for(const c in g.price)if(g.Q[c]&&(!k||g.price[c]>g.price[k]))k=c;return k?{round:g.round,k,p:g.price[k],q:g.Q[k]}:{round:g.round,k:null}});
 const paid={},pcs={};for(const g of game.rounds)for(const c in g.Q)if(g.Q[c]){paid[c]=(paid[c]||0)+g.pot;pcs[c]=(pcs[c]||0)+g.Q[c]}
 let all=null;for(const c in paid){const p=paid[c]/pcs[c];if(!all||p>all.p)all={k:c,p,q:pcs[c]}}return{per,all}}
function cropsCard(){const B=bestCrops();if(!B.all)return'';const nm=k=>`<span class="nm">${cropIcon(k)}${CROPS[k].name}</span>`;
 return`<div class="mvc"><div class="lbh"><span>Most valuable crop</span></div>
 <div class="mvtop">${cropIcon(B.all.k)}<div><b>${CROPS[B.all.k].name}</b><span>$${B.all.p.toFixed(2)} a piece across all ${game.rounds.length} rounds</span></div></div>
 <table><tr><th>Round</th><th>Most valuable</th><th>Price each</th></tr>${B.per.map(r=>`<tr><td class="rn">${r.round}</td><td>${r.k?nm(r.k):'Nothing harvested'}</td><td>${r.k?'$'+r.p.toFixed(2):''}</td></tr>`).join('')}</table></div>`}
function finalCard(){const order=standOrder();
 const head=game.rounds.map(g=>`<th>R${g.round}</th>`).join('');
 const rows=order.map(t=>{const r=rankOf(t);return`<tr class="${r>=0?'r'+(r+1):''}"><td class="rk">${r<0?'':ORD[r]}</td><td><span class="nm farm"><i style="background:${TEAMC[t]}"></i>${esc(game.teams[t].name)}</span></td>${game.rounds.map(g=>`<td>${money(g.rev[t])}</td>`).join('')}<td class="tot">${money(game.teams[t].total)}</td></tr>`}).join('');
 const w=game.teams[order[0]];
 return`<div class="card final"><div><h3>Final standings</h3><h2 class="crown"><span class="farm">${esc(w.name)}</span> wins with <span class="amt">${money(w.total)}</span></h2></div>
 <table class="lbt"><tr><th>Rank</th><th>Team</th>${head}<th>Total</th></tr>${rows}</table>
 ${cropsCard()}
 ${LIVE&&!LIVE.host?'':`<div class="acts"><button class="txt ok" data-act="newgame">New game</button></div>`}</div>`}
function lobbyCard(){if(LIVE)return LIVE.lobbyCard();
 return`<div class="card"><h1 class="wordmark">Crows</h1>
  <div class="names${game.cpu.filter(x=>!x).length===1?' one':''}">${[0,1,2,3].filter(i=>!game.cpu[i]).map(i=>`<label><i style="background:${TEAMC[i]}"></i><input data-name="${i}" maxlength="18" value="${esc(game.teams[i].name)}" aria-label="Farm ${i+1} name"></label>`).join('')}</div>
 <div class="rivals">${[1,2,3].filter(i=>game.cpu[i]).map(i=>`<div><i style="background:${TEAMC[i]}"></i><b class="farm">${esc(game.teams[i].name)}</b></div>`).join('')}</div>
 <div class="opt"><span>Countdown sound</span><button class="txt" data-act="sound" aria-pressed="${game.sound}">${game.sound?'On':'Off'}</button></div>
 <div class="acts"><button class="txt" data-act="newfields">New fields</button><button class="txt ok" data-act="start">Start game</button></div>${LIVELINK?`<p style="margin:12px 0 0;text-align:center;font-size:13.5px;opacity:.8">Playing as a class? <a href="${LIVELINK}" style="color:inherit;font-weight:600">Play with teams on their own screens</a></p>`:''}</div>`}
