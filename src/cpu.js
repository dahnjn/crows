/* ---------- computer farms: three rivals, each with its own way of farming ---------- */
const CPU={
 1:{style:'even',say:'Plants a bit of everything and keeps a robot on patrol.',prot:['R','M','S'],hawks:[0,0,1,1,1],hens:1},
 2:{style:'chase',say:'Chases whatever crop paid best last round. Light on protection.',prot:['M','S'],hawks:[0,0,0,1,1],hens:1},
 3:{style:'fort',say:'Fewer crops behind heavy, overlapping scarecrows and hawks.',prot:['L','M','M','R'],hawks:[1,1,2,2,3],hens:2}};
function addSC(t,size,cells,route,loop,axis){const s={id:scId++,team:t,size,cells,axis:axis||0,x:0,y:0,hd:0,walk:0,u:0,dir:1,route:route||null,loop:!!loop,scares:0};
 const ref=route?[route[0]]:cells;s.x=ref.reduce((a,p)=>a+p[1]+.5,0)/ref.length;s.y=ref.reduce((a,p)=>a+p[0]+.5,0)/ref.length;claim(s,route||cells);scs.push(s);return s}
function cpuPlan(t){const P=CPU[t];if(!P)return samplePlan(t);clearFarm(t);const[r0,c0]=FO[t],rnd=R;
 const freeT=(r,c)=>usable(r,c)&&farmOf(r,c)===t&&!own[r][c]&&!crops[r][c];
 const tiles=[];for(let r=r0;r<r0+N;r++)for(let c=c0;c<c0+N;c++)if(usable(r,c))tiles.push([r,c]);
 const cover=()=>tiles.map(([r,c])=>scs.reduce((n,s)=>n+(s.team===t&&Math.hypot(c+.5-s.x,r+.5-s.y)<SC[s.size].r?1:0),0));
 /* place protection greedily where it covers the most open ground, preferring to overlap one ring */
 for(const size of P.prot){const cv0=cover(),D=SC[size];let best=null,bs=-1;
  for(const[r,c]of tiles){let opts=[];
   if(size==='S')opts=[{cells:[[r,c]]}];
   else if(size==='M')opts=[{cells:[[r,c],[r,c+1]],axis:0},{cells:[[r,c],[r+1,c]],axis:1}];
   else if(size==='L')opts=[{cells:[[r,c],[r,c+1],[r+1,c],[r+1,c+1]]}];
   else opts=[{cells:[[r,c]],route:[[r,c],[r,c+1],[r+1,c+1],[r+1,c]],loop:true}];
   for(const o of opts){const q=o.route||o.cells;if(!q.every(([a,b])=>freeT(a,b)))continue;
    const cx=q.reduce((a,p)=>a+p[1]+.5,0)/q.length,cy=q.reduce((a,p)=>a+p[0]+.5,0)/q.length;let sc=0;
    tiles.forEach(([a,b],i)=>{if(Math.hypot(b+.5-cx,a+.5-cy)<D.r&&!own[a][b])sc+=cv0[i]===0?1:cv0[i]===1?1.5:.25});
    sc+=rnd()*.8;if(sc>bs){bs=sc;best=o}}}
  if(best)addSC(t,size,best.cells,best.route,best.loop,best.axis)}
 game.teams[t].hawks=P.hawks[Math.min(ROUNDS,game.round)-1];
 /* how much of each crop to grow */
 const ks=Object.keys(CROPS),last=game.rounds[game.rounds.length-1];let w={};
 if(P.style==='even')ks.forEach(k=>w[k]=1);
 else if(P.style==='fort')ks.forEach(k=>w[k]=CROPS[k].tree?1.8:k==='eggs'?1.2:k==='berries'?.6:1);
 else ks.forEach(k=>{const v=last&&last.Q[k]?last.price[k]*CROPS[k].count:last?last.pot*1.5:1;w[k]=last?Math.pow(v,1.5):.4+rnd()});
 ks.forEach(k=>w[k]*=.75+rnd()*.5);
 const open=()=>tiles.filter(([r,c])=>freeT(r,c));
 const fearOf=([r,c])=>fearAt(c+.5,r+.5,0,true).f;
 /* chickens go where the scarecrows guard best */
 const sw=ks.reduce((a,k)=>a+w[k],0),nh=Math.max(0,Math.round(w.eggs/sw*open().length/3));
 for(let h=0;h<Math.min(nh,P.hens+1);h++){let best=null,bs=-1;
  for(const[r,c]of open())for(const[a,b]of[[0,1],[1,0]]){const q=[[r,c],[r+a,c+b],[r+2*a,c+2*b]];if(!q.every(([u,v])=>freeT(u,v)))continue;
   const s=q.reduce((n,p)=>n+fearOf(p),0)+rnd()*.2;if(s>bs){bs=s;best=q}}
  if(best)best.forEach(([u,v])=>setCrop(u,v,{t:'eggs',hp:100,b:-1}))}
 const left_=open(),ck=ks.filter(k=>k!=='eggs'),cw=ck.reduce((a,k)=>a+w[k],0);
 const cnt={};let given=0;const rem=ck.map(k=>{const x=w[k]/cw*left_.length;cnt[k]=Math.floor(x);given+=cnt[k];return[x-cnt[k],k]}).sort((a,b)=>b[0]-a[0]);
 for(let i=0;given<left_.length;i++,given++)cnt[rem[i%rem.length][1]]++;
 /* the crops crows love most go on the best-guarded tiles */
 const bag=ck.flatMap(k=>Array(cnt[k]).fill(k)).sort((a,b)=>CROPS[b].appeal-CROPS[a].appeal);
 left_.sort((p,q)=>fearOf(q)-fearOf(p)).forEach(([r,c],i)=>setCrop(r,c,{t:bag[i],hp:100,b:-1}));
 regroupHens()}
function planCPUs(){for(let t=0;t<4;t++)if(game.cpu[t])cpuPlan(t)}
