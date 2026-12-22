import assert from 'node:assert/strict';
import{MAPS,createModel,solve,benchmark,shortestPath}from './mdp.mjs';
for(const [name,layout]of Object.entries(MAPS)){
 const model=createModel(layout);const sol=solve(model);
 assert(sol.converged);assert(sol.residual<1e-7);assert.equal(sol.values[model.target],0);
 for(const s of model.states)for(let a=0;a<4;a++){const ts=model.transitions(s,a);assert(Math.abs(ts.reduce((sum,t)=>sum+t.p,0)-1)<1e-9);assert(ts.every(t=>model.tiles[t.state]!=='#'))}
 const vi=benchmark(model,s=>sol.policy[s]);const base=benchmark(model,s=>shortestPath(model,s));
 assert.equal(vi.successes+vi.failures+vi.timeouts,500);assert.deepEqual(vi,benchmark(model,s=>sol.policy[s]));console.log(name, JSON.stringify({valueIteration:vi,shortestPath:base}));
}
const deterministic=createModel(['SG'],{slip:0});const sol=solve(deterministic);assert.equal(sol.policy[0],1);assert.equal(sol.values[0],20);assert.equal(benchmark(deterministic,s=>sol.policy[s],{episodes:10}).successes,10);
console.log('All MDP checks passed.');

// The teaching calculations must match the real solver at every state.
import {explainActions, traceSweeps} from './learning.mjs';
for(const layout of Object.values(MAPS)) for (const slip of [0,.2,.6]) {
 const model=createModel(layout,{slip,gamma:.95}),sol=solve(model),trace=traceSweeps(model,sol.sweeps);
 assert.deepEqual(trace.at(-1),sol.values);
 for(const state of model.states) if(!model.terminal(state)){
  const scores=explainActions(model,state,sol.values);
  assert.equal(scores.indexOf(scores.reduce((a,b)=>a.q>=b.q?a:b)),sol.policy[state]);
  for(const score of scores){
   assert(Math.abs(score.outcomes.reduce((sum,t)=>sum+t.p,0)-1)<1e-9);
   assert.equal(score.q,score.outcomes.reduce((sum,t)=>sum+t.contribution,0));
  }
 }
}
const corridor=createModel(['S.G'],{slip:0,gamma:.9});
const teaching=traceSweeps(corridor,2);
assert.equal(teaching[0][0],0);
assert.equal(teaching[1][1],20);
assert.equal(teaching[2][0],17.9);
console.log('All teaching calculations match the solver.');
