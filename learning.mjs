// Teaching views use exactly the transition model used by the simulator.
import {ACTIONS} from './mdp.mjs';
export function explainActions(model, state, values) {
  return ACTIONS.map((_, action) => {
    const outcomes = model.transitions(state, action).map(t => {
      const future = model.gamma * values[t.state];
      const combined = t.reward + future;
      return {...t, value: values[t.state], future, combined, contribution: t.p * combined};
    });
    return {action, outcomes, q: outcomes.reduce((sum, t) => sum + t.contribution, 0)};
  });
}
export function traceSweeps(model, sweeps) {
  const trace = [new Float64Array(model.tiles.length)];
  for (let k = 0; k < sweeps; k++) {
    const previous = trace[k], next = new Float64Array(previous.length);
    for (const s of model.states) {
      if (!model.terminal(s)) next[s] = Math.max(...explainActions(model, s, previous).map(a => a.q));
    }
    trace.push(next);
  }
  return trace;
}
