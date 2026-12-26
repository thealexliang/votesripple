// SPDX-License-Identifier: MIT
import {count} from './count.mjs?v=2';
import {sampleForPoll} from './samples.mjs?v=2';
const $=s=>document.querySelector(s), screen=$('#screen');
const wrap=body=>'<svg aria-hidden="true" viewBox="0 0 160 126" xmlns="http://www.w3.org/2000/svg" stroke="#312030" stroke-width="3.8" stroke-linejoin="round" stroke-linecap="round">'+body+'</svg>';
const drawings=[
 wrap('<path d="M23 31Q81 7 136 32L83 111Q80 117 76 111Z" fill="#ed8b4d"/><path d="M27 31Q81 8 133 32L125 44Q81 26 36 45Z" fill="#ffad59"/><path d="M36 46Q82 28 125 44L81 109Z" fill="#fff18b"/><path d="M65 77l4 7m34-26l-4 9M49 53l6 3" stroke="#f7b250" stroke-width="5"/><g fill="#eb5273"><circle cx="65" cy="58" r="9"/><circle cx="96" cy="57" r="8"/><circle cx="81" cy="82" r="8"/></g><path d="M37 30Q59 21 72 21" stroke="#ffe2ad"/>'),
 wrap('<path d="M31 81Q26 94 34 101Q43 112 82 111Q122 109 132 96L129 83Z" fill="#f2a552"/><rect x="24" y="70" width="111" height="18" rx="9" fill="#82404c"/><path d="M26 67q11 17 23 6q10-9 20 0q11 11 23 0q12-10 20 1q11 7 22-7l-5-9H33Z" fill="#90d86a"/><path d="M36 63l51-1l21 15l16-15" fill="#ffdf57"/><path d="M24 56Q28 22 80 18Q131 21 137 55Q140 65 127 65H33Q22 64 24 56Z" fill="#efa650"/><path d="M41 40q12-11 28-13" stroke="#ffdda5"/><path d="M69 42l5-2m14-10l4 2m13 12l4-1m10 8l2 1m-65 3l4-2" stroke="#fff0cf" stroke-width="3.5"/>'),
 wrap('<path d="M31 67Q41 41 80 45Q121 44 131 67Q88 83 31 67Z" fill="#fff2ac"/><path d="M44 59q9-10 19-5q7-9 16-2q10-8 20 1q11-6 20 3M57 63q9-5 17 0m8 1q8-7 20-3" fill="none" stroke="#d58b3b"/><path d="M104 49L138 10m-21 43l34-32" stroke="#e86076" stroke-width="6"/><path d="M23 65h114q-6 38-41 45H64Q28 102 23 65Z" fill="#65d4bb"/><path d="M24 65q57 16 112 0" fill="none"/><path d="M45 81q8 12 19 15" fill="none" stroke="#b4fff0"/><path d="M54 41q-6-8 1-14m19 12q-5-7 2-16" fill="none" stroke="#fef4df"/>')
];
const polls=[
 {name:'Dinner plans',prompt:'Where to eat?',opts:['Pizza','Burgers','Chinese'],arts:drawings},
 {name:'Weekend plans',prompt:'What should we do Saturday?',opts:['Hike','Movie','Arcade'],arts:['🥾','🍿','🕹️']},
 {name:'Sweet tooth',prompt:'What’s for dessert?',opts:['Ice cream','Brownies','Pie'],arts:['🍨','🍫','🥧']},
 {name:'Tiny vacation',prompt:'Where are we escaping to?',opts:['Beach','Cabin','City'],arts:['🏖️','🪵','🌆']},
 {name:'Morning ritual',prompt:'What are we drinking?',opts:['Coffee','Tea','Smoothie'],arts:['☕','🍵','🥤']}
];
const palette=[['#f7abc6','#d9649a'],['#f9d663','#bb8c32'],['#9de5bf','#4aab88']];
let poll=0, ranking=[], rounds=null, step=0, changed=new Set();
const labels=['Top pick','Next pick','Third pick'];
const ordinals=['1st','2nd','3rd'];
const speech=['first choice, top pick','second choice, next pick','third choice'];
const burst='<span class="burst" aria-hidden="true">'+[[-63,-20,'-26deg'],[64,-28,'29deg'],[-39,-44,'-29deg'],[44,29,'47deg'],[-57,29,'-44deg'],[24,-48,'23deg']].map(([x,y,t],n)=>'<i style="--dx:'+x+'px;--dy:'+y+'px;--spin:'+t+'">'+(n%2?'◆':'✦')+'</i>').join('')+'</span>';
function slot(i){
 const id=ranking[i], selected=id!==undefined, klass='rank-slot rank-'+(i+1)+(selected?' filled':'')+(changed.has(id)?' changed':'');
 const body='<span class="slotnum" aria-hidden="true">'+ordinals[i]+'</span><span class="slottext"><small>'+labels[i]+'</small><b>'+(selected?getName(id):'Not ranked')+'</b></span>';
 return selected?'<button class="'+klass+'" type="button" data-add="'+id+'" title="Tap to remove" aria-label="Remove '+getName(id)+' from '+speech[i]+'">'+body+'</button>':'<div class="'+klass+'">'+body+'</div>';
}
const icon=(art)=>art.startsWith('<svg')?art:'<span class="emoji" aria-hidden="true">'+art+'</span>';
const announce=s=>$('#announcer').textContent=s;
const getName=i=>polls[poll].opts[i];
function hero(title,subtitle,isResult=false){return '<div class="hero '+(isResult?'result-hero':'')+'">'+'<h1 tabindex="-1">'+title+'</h1><p>'+subtitle+'</p></div>';}
function updateTitle(){screen.querySelector('h1')?.focus({preventScroll:true});}
function render(focus){
 const p=polls[poll];
 if(rounds===null){
 screen.innerHTML=hero(p.prompt,'<span class="hint">Tap your favorite first.</span> Then choose your backups, or stop at one.')+
 '<div class="choices" aria-label="Choices">'+p.opts.map((x,i)=>{
 const j=ranking.indexOf(i);
 return '<button type="button" class="choice'+(j<0?'':' rank-'+(j+1))+(changed.has(i)?' changed':'')+'" data-add="'+i+'" aria-label="'+x+(j<0?'':', '+speech[j])+'" aria-pressed="'+(j>=0)+'" style="--card:'+palette[i][0]+';--shade:'+palette[i][1]+'">'+
 (j<0?'':'<span class="rankflag" aria-hidden="true"><b>'+ordinals[j]+'</b> '+labels[j]+'</span>')+(j===0?burst:'')+'<span class="art">'+icon(p.arts[i])+'</span><span class="titleline"><span>'+x+'</span><span class="badge" aria-hidden="true">+</span></span></button>';
 }).join('')+'</div><div class="bottom"><div><strong>Your ranking</strong><div class="ranking">'+
 [0,1,2].map(slot).join('')+
 '</div></div><button class="primary" data-vote '+(ranking.length?'':'disabled')+'>Cast vote &amp; see results</button></div>';
 }else{
 const r=rounds[step], done=step===rounds.length-1, width=r.active?100/r.active:0;
 const first=rounds[0], firstMax=Math.max(...first.live.map(id=>first.totals[id]));
 const firstLeaders=first.live.filter(id=>first.totals[id]===firstMax);
 const ballotNote=yourTransferNote(step);

 const delta=!done&&r.eliminated!==null?'<strong>'+getName(r.eliminated)+' is out.</strong> These ballots move to their next ranked choice.':
 r.winner!==null?'<strong>'+(step && firstLeaders.length===1 && firstLeaders[0]!==r.winner?'The lead changed after transfers.':getName(r.winner)+' reaches a majority.')+'</strong>'+(!wonMoves.length?'':' Here’s where the votes went:'):
 '<strong>'+(r.live.length===2?'Tied.':'Tie for last place.')+'</strong> This demo stops rather than picking a tie-break.';
 const winner=r.winner===null?'':'<div class="winner-card" style="--winner:'+palette[r.winner][0]+'"><div><div class="winner-kicker"><svg viewBox="0 0 22 22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M7 3h8v5a4 4 0 0 1-8 0zM7 5H3v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 1v5m-4 2h8"/></svg>Winner</div><h2>'+getName(r.winner)+'</h2><p>'+r.totals[r.winner]+' of '+r.active+' active votes</p></div><span class="art">'+icon(p.arts[r.winner])+'</span></div>';
 const roundMarks='<div class="round-pills" aria-hidden="true">'+rounds.map((_,i)=>'<i class="'+(i<=step?'current':'')+'"></i>').join('')+'</div>';
 screen.innerHTML=hero(p.prompt,'Your vote joins '+sampleForPoll(poll).length+' sample ballots. Follow the count.',true)+
 '<section class="results" aria-label="Poll results">'+winner+'<div class="round-heading"><div><h2>'+(step===0?'First choices':'After transfers')+'</h2><p class="muted">'+r.threshold+' votes to win'+(r.exhausted?' · '+r.exhausted+' with no choice left':'')+'</p></div><div>'+roundMarks+'<span class="step">ROUND '+(step+1)+' / '+rounds.length+'</span></div></div>'+
 p.opts.map((x,i)=>{
 const incoming=wonMoves.find(m=>m.to===i)?.n??0;
 return '<div class="row '+(!r.live.includes(i)?'cut':'')+(r.winner===i?' win':'')+'" data-option="'+i+'"><div class="rowlabel"><strong class="result-name"><i aria-hidden="true" style="--c:'+palette[i][0]+'"></i>'+x+' '+(ranking.includes(i)?'<span class="muted">· Your #'+(ranking.indexOf(i)+1)+'</span>':'')+'</strong><span class="vote-total">'+(!r.live.includes(i)?'Out':r.totals[i]+(r.totals[i]===1?' vote':' votes'))+'</span></div><div class="track" aria-hidden="true" style="--t:'+Math.min(99.5,r.threshold*width)+'%"><div class="bar" style="--c:'+palette[i][0]+';--w:'+(r.totals[i]*width)+'%"></div>'+
 (incoming?'<div class="incoming" style="--c:'+palette[i][0]+';--start:'+((r.totals[i]-incoming)*width)+'%;--share:'+(incoming*width)+'%"></div>':'')+'<div class="threshold"></div></div></div>';
 }).join('')+
 (wonMoves.some(m=>m.to!==null)?'<div class="transfer-key"><i aria-hidden="true"></i> Stripes show votes received this round</div>':'')+
 '<div class="callout '+(done&&r.winner!==null?'good':'')+'">'+delta+(wonMoves.length?'<div class="flow-chips">'+summary(wonMoves,flowSource)+'</div>':'')+(ballotNote?'<div class="flow-chips"><span class="flow-summary">'+ballotNote+'</span></div>':'')+'</div><div class="r-buttons"><div><button type="button" class="quiet" data-retry>Vote again</button>'+
 (step?'<button type="button" class="quiet" data-prev>Previous round</button>':'')+'</div>'+
 (done?'<button type="button" class="primary" data-shuffle>Another poll</button>':'<button type="button" class="primary" data-next>See where votes go</button>')+'</div></section>';
 }
 if(focus)screen.querySelector(focus)?.focus({preventScroll:true});
}
function shuffle(){
 cancelFlow();
 const old=poll;poll=(old+1+Math.floor(Math.random()*(polls.length-1)))%polls.length;
 ranking=[];changed.clear();rounds=null;step=0;render();updateTitle();announce('New poll: '+polls[poll].prompt);
}
$('#shuffle').addEventListener('click',shuffle);
screen.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 if(b.hasAttribute('data-add')){
  const i=+b.dataset.add,j=ranking.indexOf(i), before=[...ranking];
  if(j<0)ranking.push(i);else ranking.splice(j,1);
  changed=new Set(ranking.filter((id,index)=>before[index]!==id));
  render('.choice[data-add="'+i+'"]');
  announce(j<0?getName(i)+' is your '+speech[ranking.length-1]+'.':getName(i)+' removed.'+(ranking.length?' '+getName(ranking[0])+' is your top pick.':' No choices ranked.'));
 }else if(b.hasAttribute('data-vote')&&ranking.length){
  rounds=count([0,1,2],[...sampleForPoll(poll),ranking]);step=0;render();updateTitle();announce('Vote counted. Showing round 1.');
 }else if(b.hasAttribute('data-next')){moveVotes();}
 else if(b.hasAttribute('data-prev')){cancelFlow();step--;render('[data-next]');announce('Round '+(step+1)+'.');}
 else if(b.hasAttribute('data-retry')){cancelFlow();rounds=null;ranking=[];changed.clear();step=0;render();updateTitle();}
 else if(b.hasAttribute('data-shuffle'))shuffle();
});

import {transfers} from './count.mjs?v=2';
const sinkColor='#aea5c3';
function summary(moves, from, compact=false) {
 return moves.map(({to,n})=>'<span class="flow-summary" style="--arrive:'+(to===null?sinkColor:palette[to][0])+'"><i aria-hidden="true"></i><strong>'+n+'</strong> '+(n===1?'vote':'votes')+' '+(compact?'':'from '+getName(from)+' ')+'→ '+(to===null?'No choice left':getName(to))+'</span>').join('');
}
let running=false, frameId=0, wonMoves=[], flowSource=null;
function cancelFlow(){
 cancelAnimationFrame(frameId);running=false;frameId=0;wonMoves=[];flowSource=null;
}
function yourTransferNote(roundIndex){
 if(roundIndex===0)return '';
 const before=ranking.find(id=>rounds[roundIndex-1].live.includes(id));
 const after=ranking.find(id=>rounds[roundIndex].live.includes(id));
 if(before===after)return '';
 return after===undefined?'Your ballot stopped counting: no ranked choices remain.':'Your ballot moved to '+getName(after)+', your #'+(ranking.indexOf(after)+1)+' choice.';
}
function moveVotes(){
 if(running||step>=rounds.length-1)return;
 const before=rounds[step], after=rounds[step+1], from=before.eliminated;
 const moves=transfers(before,after);
 wonMoves=moves;flowSource=from;
 const finish=()=>{
   running=false; frameId=0; step++;
   render(step===rounds.length-1?'[data-shuffle]':'[data-next]');
   announce(summaryWords(moves,from)+' '+yourTransferNote(step)+(rounds[step].winner!==null?' Winner: '+getName(rounds[step].winner)+'.':rounds[step].tie?' The count is tied.':''));
 };
 const panel=screen.querySelector('.results');
 if(!panel||!moves.length||matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return;}
 running=true;panel.setAttribute('aria-busy','true');
 panel.querySelectorAll('.r-buttons button').forEach(b=>{b.disabled=true;});
 panel.querySelector('[data-next]').textContent='Transferring votes…';
 panel.querySelector('.callout').innerHTML='<strong>Moving '+getName(from)+' ballots</strong><div class="flow-chips">'+summary(moves,from,true)+'</div>';
 announce('Transferring ballots from '+getName(from)+'.');
 const starts=before.totals, received=Object.fromEntries(before.live.map(i=>[i,0]));
 const exits=moves.find(m=>m.to===null);
 if(exits)panel.querySelector('.callout').insertAdjacentHTML('afterbegin','<span class="sink-dot" aria-hidden="true"></span>');
 const origin=palette[from][0];
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.classList.add('vote-flight');svg.setAttribute('aria-hidden','true');
 const make=(tag,attrs={})=>{const el=document.createElementNS(svg.namespaceURI,tag);Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));return el;};
 const defs=make('defs');svg.append(defs);
 const bounds=panel.getBoundingClientRect();
 svg.setAttribute('viewBox','0 0 '+bounds.width+' '+bounds.height);
 panel.append(svg);
 const point=(el,portion=.5)=>{const r=el.getBoundingClientRect();return{x:r.left-bounds.left+r.width*portion,y:r.top-bounds.top+r.height/2};};
 const track=i=>panel.querySelector('[data-option="'+i+'"] .track');
 const trackWidth=track(from).clientWidth;
 const at=(i,v)=>point(track(i),Math.min(.98,Math.max(.02,v/Math.max(1,before.active))));
 const source=at(from,starts[from]);
 const particles=[];
 let delay=0;
 const toHex=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16));
 const blend=(a,b,t)=>'rgb('+a.map((x,i)=>Math.round(x+(b[i]-x)*t)).join(',')+')';
 for(const [k,{to,n}] of moves.entries()){
   const destination=to===null?point(panel.querySelector('.sink-dot')):at(to,starts[to]+n);
   const destColor=to===null?sinkColor:palette[to][0];
   const bend=Math.min(70,trackWidth*.14);
   const sway=Math.max(11,Math.min(bounds.width-12,Math.max(source.x,destination.x)+bend/(k+1)));
   const d='M '+source.x+' '+source.y+' C '+sway+' '+source.y+', '+sway+' '+destination.y+', '+destination.x+' '+destination.y;
   const g=make('linearGradient',{id:'transfer-'+k,x1:source.x,y1:source.y,x2:destination.x,y2:destination.y,gradientUnits:'userSpaceOnUse'});
   g.append(make('stop',{offset:'0%','stop-color':origin}),make('stop',{offset:'62%','stop-color':origin}),make('stop',{offset:'100%','stop-color':destColor}));defs.append(g);
   const outline=make('path',{d,fill:'none',stroke:'url(#transfer-'+k+')','stroke-width':6,'stroke-linecap':'round',class:'flight-rail'});
   const path=make('path',{d,fill:'none',stroke:'url(#transfer-'+k+')','stroke-width':1.8,'stroke-linecap':'round',class:'flight-line'});svg.append(outline,path);
   const len=path.getTotalLength();
   for(let j=0;j<n;j++){
     const bead=make('circle',{r:6,fill:origin,stroke:'#fff','stroke-width':1.25,class:'flight-bead',opacity:0});
     const tail=make('path',{class:'flight-tail',fill:'none','stroke-width':4,'stroke-linecap':'round',opacity:0});
     svg.append(tail,bead);particles.push({bead,delay:delay++*96,path,len,tail,destination,destColor,fromColor:toHex(origin),toColor:toHex(destColor),to,landed:false});
   }
 }
 const patchBar=(i,v)=>{
   const row=panel.querySelector('[data-option="'+i+'"]');
   row.querySelector('.bar').style.setProperty('--w',Math.min(100,100*v/Math.max(1,before.active))+'%');
   row.querySelector('.vote-total').textContent=v+' '+(v===1?'vote':'votes');
 };
 let t0=null, lastSent=0, settledAt=null;
 const paint=(now)=>{
   if(!running||!panel.isConnected)return;
   if(Math.abs(panel.clientWidth-bounds.width)>5){finish();return;}
   if(t0===null)t0=now;
   let sent=0, active=false;
   for(const p of particles){
     const elapsed=now-t0-p.delay;
     if(elapsed<0){active=true;continue;}
     sent++;
     const f=Math.min(1,elapsed/860);
     if(f<1){
       active=true;
       const progress=f<.5?2*f*f:1-Math.pow(-2*f+2,2)/2;
       const pt=p.path.getPointAtLength(p.len*progress);
       p.bead.setAttribute('opacity','1');
       p.bead.setAttribute('cx',pt.x);p.bead.setAttribute('cy',pt.y);
       const color=blend(p.fromColor,p.toColor,Math.max(0,Math.min(1,(f-.30)/.53)));
       p.bead.setAttribute('fill',color);p.bead.style.color=color;
       const tailLength=Math.min(34,Math.max(5,progress*p.len));
       const trail=Array.from({length:5},(_,i)=>p.path.getPointAtLength(Math.max(0,p.len*progress-tailLength*(4-i)/4)));
       p.tail.setAttribute('d',trail.map((q,i)=>(i?'L ':'M ')+q.x+' '+q.y).join(' '));
       p.tail.setAttribute('stroke',color);p.tail.setAttribute('opacity','.62');p.tail.style.color=color;
     }else if(!p.landed){
       p.landed=true;
       p.bead.remove();p.tail.remove();
       const impact=make('circle',{cx:p.destination.x,cy:p.destination.y,r:7,fill:'none',stroke:p.destColor,'stroke-width':2,class:'svg-impact'});
       svg.append(impact);
       if(p.to!==null){
         patchBar(p.to,starts[p.to]+(++received[p.to]));
         const target=track(p.to);target.classList.add('landed');
       }
     }
   }
   if(sent!==lastSent){patchBar(from,starts[from]-sent);lastSent=sent;}
   if(!active&&settledAt===null)settledAt=now;
   if(active||now-settledAt<260)frameId=requestAnimationFrame(paint);else finish();
 };
 frameId=requestAnimationFrame(paint);
}
function summaryWords(moves,from){
 if(!moves.length||from===null)return 'Next round.';
 return moves.map(({to,n})=>n+' '+(n===1?'vote':'votes')+' from '+getName(from)+(to===null?' had no remaining choice.':' moved to '+getName(to)+'.')).join(' ');
}

render();
