import test from 'node:test';
import assert from 'node:assert/strict';
import {count} from './count.mjs';
test('transfers rank preferences and elects a different first-round leader', () => {
 const b=[...Array.from({length:8},()=>[0,1]),...Array.from({length:7},()=>[1,0]),...Array.from({length:5},()=>[2,1]),...Array.from({length:3},()=>[3,1])];
 const r=count([0,1,2,3],b);
 assert.equal(r[0].eliminated,3); assert.equal(r[1].eliminated,2);
 assert.equal(r[2].winner,1); assert.equal(r[2].totals[1],15);
});
test('no remaining choices reduce the majority denominator',()=>{
 const r=count([0,1,2],[[0],[0],[1],[1],[1],[2]]);
 assert.equal(r[1].exhausted,1); assert.equal(r[1].active,5); assert.equal(r[1].threshold,3); assert.equal(r[1].winner,1);
});
test('ties stop rather than silently eliminating a choice',()=>assert.equal(count([0,1,2],[[0],[1],[2]])[0].tie,true));
test('strict majority wins immediately',()=>assert.equal(count([0,1,2],[[0],[0],[1]])[0].winner,0));
test('empty votes remain uncounted and duplicate rankings do not double count',()=>{
 assert.deepEqual(count([0,1,2],[]),[]);
 assert.deepEqual(count([0,1,2],[[0,0,1],[1],[0]])[0].totals,{'0':2,'1':1,'2':0});
});
test('transfers match the actual destinations, including exhausted ballots',async()=>{
 const {transfers}=await import('./count.mjs');
 const b=[...Array.from({length:7},()=>[0,1,2]),...Array.from({length:6},()=>[1,0,2]),...Array.from({length:4},()=>[2,1,0])];
 for(const [vote,expected] of [[[0],[{to:1,n:4}]],[[2,0],[{to:0,n:1},{to:1,n:4}]],[[2],[{to:1,n:4},{to:null,n:1}]]]){
 const [a,z]=count([0,1,2],[...b,vote]);const f=transfers(a,z);
 assert.deepEqual(f,expected);assert.equal(f.reduce((s,{n})=>s+n,0),a.totals[a.eliminated]);
 }
});
