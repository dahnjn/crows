const $=q=>document.querySelector(q);
const cv=$('#cv'),ctx=cv.getContext('2d'),fx=$('#fx'),fctx=fx.getContext('2d');
const tcv=document.createElement('canvas'),ccv=document.createElement('canvas');
const N=8,GAP=1,W=2*N+GAP,M=1.2,BLOCKED=8,MAXOPEN=3,RAID_LEN=55,CS=.86,ROUNDS=5;
/* each crop's market grows every round: $100 in round 1 up to $500 in round 5 */
const MARKET=()=>100*Math.min(ROUNDS,game.round);
const FO=[[0,0],[0,N+GAP],[N+GAP,0],[N+GAP,N+GAP]];
const TEAMC=['#cf5f45','#4d7db8','#cf9c34','#579a66'];
const DIRS=[[1,0],[-1,0],[0,1],[0,-1]];
const CROPS={
 corn:{name:'Corn',count:9,appeal:1.1,color:'#e8c23a'},
 berries:{name:'Berries',count:27,appeal:1.45,color:'#b8336a'},
 apples:{name:'Apples',count:18,appeal:.65,color:'#d8473a',tree:true},
 pears:{name:'Pears',count:3,appeal:.42,color:'#cfc443',tree:true},
 peanuts:{name:'Peanuts',count:36,appeal:.9,color:'#d8b27a'},
 eggs:{name:'Eggs',count:1,appeal:1.3,color:'#f3ead6',hen:true}};
const left=cp=>Math.ceil(CROPS[cp.t].count*cp.hp/100-1e-6);
/* what the crop cache must redraw on: pieces left, and for a lone egg how cracked it is */
const stage=cp=>left(cp)*10+(CROPS[cp.t].hen?Math.ceil(cp.hp/34):0);
const SC={
 S:{name:'Small scarecrow, 1 tile',short:'Small',r:1.4,fear:1.1,k:.8,brawn:1,brain:'straw'},
 M:{name:'Medium scarecrow, 2 tiles',short:'Medium',r:2,fear:1.2,k:1.15,brawn:2,brain:'straw'},
 L:{name:'Large scarecrow, 2 by 2 tiles',short:'Large',r:2.7,fear:1.3,k:1.55,brawn:3,brain:'straw'},
 R:{name:'Robot: place it, then tap tiles to chart its walk',short:'Robot',r:1.9,fear:1.9,k:1,brawn:2,brain:'robot'}};
const BRAIN={straw:'#e0b53a',robot:'#2f9fb0'};
/* three crows, now easy to tell apart: small quick black crow, grey-backed hooded crow, big soaring raven */
const FARMFONT='600 "Fraunces","Iowan Old Style",Georgia,serif',TITLEFONT='"Cinzel Decorative","Trajan Pro",Georgia,serif';
const CK={
 1:{name:'Crow',say:'Small and quick. Scared off by scarecrows and robots.',body:'#2a1f36',wing:'#241a30',head:'#2a1f36',tail:'fan',beak:.12,bw:.024,sheen:'rgba(170,130,245,.7)',scale:.85},
 2:{name:'Hooded crow',say:'Grey back, black hood. Hops about, eats slowly near scarecrows.',body:'#c9c3cf',wing:'#221a2b',head:'#1f1828',tail:'fan',beak:.12,bw:.024,sheen:'rgba(160,125,230,.35)',scale:1.02},
 3:{name:'Raven',say:'Big, purple and clever. Never scared off; hunts weak spots and slows in heavy defences.',body:'#4b2b72',wing:'#3a1f5c',head:'#43265f',tail:'wedge',beak:.17,bw:.032,sheen:'rgba(205,165,255,.65)',scale:1.5,ruff:true},
 /* the royals: far bigger, never scared, never eat; they go after your defences instead */
 4:{name:'King Crow',say:'Arrives in round 3. Lands on scarecrows and takes their heads off.',body:'#141018',wing:'#0d0a11',head:'#141018',tail:'wedge',beak:.17,bw:.034,sheen:'rgba(244,200,92,.9)',scale:3,ruff:true,royal:'king'},
 5:{name:'Queen Crow',say:'Arrives in round 4. Lands on robots and pulls out their wiring. Where a farm has no working robots, she eats the eggs first.',body:'#173a4c',wing:'#0f2a3a',head:'#1a4256',tail:'wedge',beak:.15,bw:.028,sheen:'rgba(150,240,228,.9)',scale:2.75,royal:'queen'}};
const LEVELS=[
 {name:'Stragglers',say:'A few hungry crows.',mult:.55,share:[.8,.2,0],hunger:1.25},
 {name:'Flock',say:'A bigger flock, with hooded crows.',mult:.75,share:[.65,.25,.1],hunger:1.3},
 {name:'Murder',say:'Ravens join in, and the King Crow comes for your scarecrows.',mult:1,share:[.55,.27,.18],hunger:1.3},
 {name:'Storm',say:'Bigger, hungrier, more ravens. The Queen Crow comes for your robots.',mult:1.25,share:[.45,.3,.25],hunger:1.5},
 {name:'Plague',say:'The whole sky, with the King and the Queen.',mult:1.5,share:[.35,.3,.35],hunger:1.85}];
const R=Math.random;
/* robot hawks: each strike clears a wide patch of birds, flattens the crop it hits and damages the eight around it */
const HAWK={clear:1.6,warn:3.2,splash:45,cool:2.5};
const esc=s=>String(s).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const fmt=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const money=v=>'$'+Math.round(v).toLocaleString('en-US');
const inb8=(r,c)=>r>=0&&c>=0&&r<N&&c<N;
const inb=(r,c)=>r>=0&&c>=0&&r<W&&c<W;
function farmOf(r,c){if(r<0||c<0||r>=W||c>=W)return -1;const a=r<N?0:r>=N+GAP?2:-9,b=c<N?0:c>=N+GAP?1:-9;const f=a+b;return f<0?-1:f}
