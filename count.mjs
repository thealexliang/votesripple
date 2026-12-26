// SPDX-License-Identifier: MIT
export function count(candidates, ballots) {
 const ids = new Set(candidates);
 if(ids.size!==candidates.length || ids.size<2) throw Error('Use at least two distinct choices.');
 const clean = ballots.map(b=>[...new Set(b.filter(x=>ids.has(x)))]);
 if(!clean.some(b=>b.length)) return [];
 const live = new Set(ids), rounds=[];
 while(live.size){
   const totals=Object.fromEntries(candidates.map(x=>[x,0]));
   let exhausted=0;
   for(const b of clean){const p=b.find(x=>live.has(x)); if(p===undefined) exhausted++; else totals[p]++;}
   const active=clean.length-exhausted, threshold=Math.floor(active/2)+1;
   const winner=[...live].find(x=>totals[x]>=threshold)??null;
   const low=Math.min(...[...live].map(x=>totals[x]));
   const lowest=[...live].filter(x=>totals[x]===low);
   const eliminated=(winner===null && active && lowest.length===1 && live.size>1)?lowest[0]:null;
   const tie=Boolean(winner===null && active && live.size>1 && lowest.length>1);
   rounds.push({totals,active,exhausted,threshold,live:[...live],winner,eliminated,tie});
   if(eliminated===null)break; live.delete(eliminated);
 }
 return rounds;
}

export function transfers(before, next) {
 if(!before||!next||before.eliminated===null)return [];
 const routes=next.live.flatMap(to=>{const n=next.totals[to]-before.totals[to]; return n>0?[{to,n}]:[];});
 const n=next.exhausted-before.exhausted;if(n>0)routes.push({to:null,n});
 return routes;
}
