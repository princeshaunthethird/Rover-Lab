# Rover Lab — autonomous navigation under uncertainty

An original, interactive Markov decision process (MDP) simulator for a lunar delivery rover. Explore how a model-based agent plans when motion is stochastic, terrain has costs and unsafe cells terminate a mission.

**Features**
- Interactive navigation with an autonomous policy, manual controls, step-by-step execution and value/policy overlays.
- Three original terrain layouts, tunable movement uncertainty, discount factor and hazard penalty.
- Value iteration with convergence diagnostics and a deterministic shortest-path baseline.
- Reproducible, in-browser evaluation: 500 episodes per controller, fixed seed, success/failure/timeout counts, mean return and episode length.

## Run locally

Requires Python 3 and a modern browser. No JavaScript dependencies.

```sh
python -m http.server 8000
```

Open http://localhost:8000. Choose a terrain, adjust parameters, and select **Run policy** or **Step**. Select **Run 500 episodes per policy** to compare controllers.

## Model

State = rover location. Actions = move north, east, south or west. The intended direction occurs with probability 1 − slip; each perpendicular direction has probability slip/2. Collisions with rocks or boundaries keep the rover in place. Reaching the base or a hazard terminates the episode.

The Bellman optimality update is:

```text
V(s) = max_a sum_s' P(s'|s,a) [r(s,a,s') + gamma V(s')]
```

The terminal state values are zero; terminal rewards are awarded on entry. Value iteration runs until the maximum update difference falls below 1e-7 or a sweep limit. The baseline recomputes a deterministic shortest path avoiding known hazards, treating traversable terrain equally and ignoring stochastic motion.

## Experiment results

Default settings: movement slip 0.20, gamma 0.95, normal step reward −0.1, rough terrain −0.6, goal +20, hazard −15, seed 42, 500 episodes per policy and a cap of 150 moves.

| Terrain | Value iteration success | Shortest-path success | VI mean reward | Baseline mean reward |
|---|---:|---:|---:|---:|
| Dust basin | 91.0% | 89.6% | 14.91 | 14.39 |
| Rocky ridge | 100.0% | 97.6% | 17.70 | 16.95 |
| Crater crossing | 99.0% | 76.0% | 17.30 | 9.59 |

These are simulated outcomes on the specified maps and seed rather than real-world robot performance. Value iteration may favour a longer route when it reduces risk. Different parameters, seeds and environments can produce different results.

## Tests

Requires Node.js (18+).

```sh
node test.mjs
```

Checks valid transition distributions, wall exclusion, convergence, deterministic replay, episode accounting and a deterministic one-move goal. The output is recorded in `benchmark-results.txt`.

## Structure

- `index.html` — responsive, dependency-free interface
- `app.mjs` — simulation controls and experiment visualisation
- `mdp.mjs` — original MDP, value iteration, baseline and simulator
- `test.mjs` — automated checks and reproducible benchmarks
- `benchmark-results.txt` — numerical output from tests

## Scope and limitations

This original educational demo is separate from university coursework. It contains no coursework solutions or Berkeley Pacman assets. The planner assumes a fully observable, known, static transition model; it does not learn the model or control physical hardware. Created with AI assistance as an independently developed portfolio demonstration; review and experiment with the implementation before presenting it in an interview.
