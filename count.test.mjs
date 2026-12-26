import test from 'node:test';
import assert from 'node:assert/strict';
import {count, transfers} from './count.mjs';
import {dinnerSample, standardSample} from './samples.mjs';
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
test('strict majority with winner ID 0 stops immediately, without a tie or elimination',()=>{
 for(const ballot of [[[0],[0],[1]], [[0],[0],[0],[1],[2]], [[0],[0],[0],[0],[1],[1],[2]]]){
  const r=count([0,1,2],ballot);
  assert.equal(r.length,1); assert.equal(r[0].winner,0); assert.equal(r[0].eliminated,null); assert.equal(r[0].tie,false);
 }
});
test('empty votes remain uncounted and duplicate rankings do not double count',()=>{
 assert.deepEqual(count([0,1,2],[]),[]);
 assert.deepEqual(count([0,1,2],[[0,0,1],[1],[0]])[0].totals,{'0':2,'1':1,'2':0});
});
test('transfers match the actual destinations, including exhausted ballots',async()=>{
 const b=standardSample;
 for(const [vote,expected] of [[[0],[{to:1,n:4}]],[[2,0],[{to:0,n:1},{to:1,n:4}]],[[2],[{to:1,n:4},{to:null,n:1}]]]){
 const [a,z]=count([0,1,2],[...b,vote]);const f=transfers(a,z);
 assert.deepEqual(f,expected);assert.equal(f.reduce((s,{n})=>s+n,0),a.totals[a.eliminated]);
 }
});

test('dinner backup is decisive, and unranked backups exhaust',()=>{
 assert.equal(dinnerSample.length,16);
 for(const [vote,totals,winner,exhausted,tie,expectedMoves] of [
  [[2,0],{0:9,1:8,2:0},0,0,false,[{to:0,n:3},{to:1,n:2}]],
  [[2,1],{0:8,1:9,2:0},1,0,false,[{to:0,n:2},{to:1,n:3}]],
  [[2],{0:8,1:8,2:0},null,1,true,[{to:0,n:2},{to:1,n:2},{to:null,n:1}]],
 ]){
  const r=count([0,1,2],[...dinnerSample,vote]); assert.equal(r.length,2);
  assert.deepEqual(r[0].totals,{0:6,1:6,2:5}); assert.equal(r[0].eliminated,2);
  const final=r[1]; assert.deepEqual(final.totals,totals); assert.equal(final.winner,winner);
  assert.equal(final.exhausted,exhausted); assert.equal(final.active,17-exhausted); assert.equal(final.eliminated,null); assert.equal(final.tie,tie);
  assert.deepEqual(transfers(r[0],final),expectedMoves);
 }
});
