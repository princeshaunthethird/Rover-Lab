// Original standalone Markov decision process for a lunar delivery rover.
export const ACTIONS = [[-1,0],[0,1],[1,0],[0,-1]];
export const ARROWS = ['↑','→','↓','←'];
export const MAPS = {
  basin: [
    'S..#.....G',
    '.~.#.##...',
    '...#..~...',
    '.#...#..X.',
    '.#X..#....',
    '....~.....'
  ],
  ridge: [
    'S...#....G',
    '.##.#.##..',
    '....~....X',
    '.X##..##..',
    '...~......',
    '..........'
  ],
  crater: [
    'S..~#....G',
    '.#..#..X..',
    '.#....###.',
    '...X...~..',
    '.##.##....',
    '..........'
  ]
};
export function createModel(layout, {slip=.2, gamma=.95, stepCost=-.1, roughCost=-.6, hazard=-15, goal=20}={}) {
  const h=layout.length,w=layout[0].length;
  if(!layout.every(r=>r.length===w)) throw Error('Unequal row lengths');
  if(slip<0||slip>1||gamma<0||gamma>=1) throw Error('Invalid MDP parameters');
  const tiles=layout.join('').split(''), states=tiles.map((v,i)=>v==='#'?null:i).filter(x=>x!==null);
  const start=tiles.indexOf('S'), target=tiles.indexOf('G');
  if(start<0||target<0) throw Error('Missing start or target');
  const terminal=s=>['G','X'].includes(tiles[s]);
  const reward=s=>tiles[s]==='G'?goal:tiles[s]==='X'?hazard:tiles[s]==='~'?roughCost:stepCost;
  function move(s,a){
    const r=Math.floor(s/w)+ACTIONS[a][0], c=s%w+ACTIONS[a][1];
    if(r<0||r>=h||c<0||c>=w||tiles[r*w+c]==='#') return s;
    return r*w+c;
  }
  function transitions(s,a){
    if(terminal(s)) return [{state:s,p:1,reward:0}];
    const outcomes=new Map();
    for(const [dir,p] of [[a,1-slip],[(a+1)%4,slip/2],[(a+3)%4,slip/2]]){
      if(!p)continue;
      const next=move(s,dir); outcomes.set(next,(outcomes.get(next)||0)+p);
    }
    return [...outcomes].map(([state,p])=>({state,p,reward:reward(state)}));
  }
  return {tiles,states,w,h,start,target,terminal,reward,move,transitions,gamma};
}
export function solve(model,{epsilon=1e-7,maxSweeps=2000}={}){
  let values=new Float64Array(model.tiles.length),delta=Infinity,sweeps=0;
  function q(s,a,v){return model.transitions(s,a).reduce((sum,t)=>sum+t.p*(t.reward+model.gamma*v[t.state]),0)}
  while(sweeps<maxSweeps&&delta>epsilon){
    let next=new Float64Array(values.length);delta=0;
    for(const s of model.states) if(!model.terminal(s)){
      next[s]=Math.max(...ACTIONS.map((_,a)=>q(s,a,values)));
      delta=Math.max(delta,Math.abs(next[s]-values[s]));
    }
    values=next;sweeps++;
  }
  const policy=new Int8Array(values.length).fill(-1);
  for(const s of model.states)if(!model.terminal(s)){
    const scores=ACTIONS.map((_,a)=>q(s,a,values));policy[s]=scores.indexOf(Math.max(...scores));
  }
  return {values,policy,sweeps,residual:delta,converged:delta<=epsilon};
}
// Deterministic shortest-path baseline: avoids mapped hazards, ignores slips and terrain cost.
export function shortestPath(model,s){
  const queue=[{cell:s,first:-1}], seen=new Set([s]);
  for(let i=0;i<queue.length;i++){
    const {cell,first}=queue[i];
    if(cell===model.target)return first;
    for(let a=0;a<4;a++){
      const next=model.move(cell,a);
      if(model.tiles[next]==='X'||seen.has(next))continue;
      seen.add(next);queue.push({cell:next,first:first===-1?a:first});
    }
  }
  return 0;
}
export function seeded(seed){
  let a=seed>>>0;
  return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;}
}
export function sample(model,s,a,rng){
  const ts=model.transitions(s,a);let n=rng();
  for(const t of ts){n-=t.p;if(n<0)return t}
  return ts.at(-1);
}
export function benchmark(model,policy,{episodes=500,seed=42,maxSteps=150}={}){
  const rng=seeded(seed);let successes=0,failures=0,timeouts=0,returns=0,steps=0;
  for(let i=0;i<episodes;i++){
    let s=model.start,total=0,j=0;
    while(j<maxSteps&&!model.terminal(s)){
      const out=sample(model,s,policy(s),rng);s=out.state;total+=out.reward;j++;
    }
    if(s===model.target)successes++;else if(model.terminal(s))failures++;else timeouts++;
    returns+=total;steps+=j;
  }
  return {episodes,seed,successes,failures,timeouts,successRate:successes/episodes,meanReturn:returns/episodes,meanSteps:steps/episodes};
}
