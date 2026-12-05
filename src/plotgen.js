function largestSquare(g){const dp=g.map(r=>r.map(()=>0));let b=0;for(let r=0;r<N;r++)for(let c=0;c<N;c++){if(g[r][c]!=='soil')continue;dp[r][c]=(r&&c)?Math.min(dp[r-1][c],dp[r][c-1],dp[r-1][c-1])+1:1;b=Math.max(b,dp[r][c])}return b}
function connected(g){let st=null;for(let r=0;r<N&&!st;r++)for(let c=0;c<N;c++)if(g[r][c]==='soil'){st=[r,c];break}
 const seen=new Set([st+'']),q=[st];while(q.length){const[r,c]=q.pop();for(const[a,b]of DIRS){const k=[r+a,c+b];if(inb8(...k)&&g[k[0]][k[1]]==='soil'&&!seen.has(k+'')){seen.add(k+'');q.push(k)}}}
 return seen.size===N*N-BLOCKED}
function genPlot(seed){const rnd=mulberry(hashStr(seed));
 for(let a=0;a<500;a++){const g=Array.from({length:N},()=>Array(N).fill('soil')),cells=[];
  while(cells.length<BLOCKED){const r=rnd()*N|0,c=rnd()*N|0;if(g[r][c]!=='soil')continue;g[r][c]='x';cells.push([r,c])}
  let bad=false;for(let r=0;r<N-1;r++)for(let c=0;c<N-1;c++)if(g[r][c]==='x'&&g[r+1][c]==='x'&&g[r][c+1]==='x'&&g[r+1][c+1]==='x')bad=true;
  if(bad||largestSquare(g)>MAXOPEN||!connected(g))continue;
  cells.forEach(([r,c],i)=>g[r][c]=i<3?'tree':i<4?'pond':'rock');
  return{g,seed,salt:hashStr(seed+'#')|0,open:largestSquare(g)}}
 return null}
