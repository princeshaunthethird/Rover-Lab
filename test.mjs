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
