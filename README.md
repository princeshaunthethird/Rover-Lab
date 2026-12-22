<div align="center">

# Rover Lab | Autonomous Decision-Making

**A model-based AI simulator for navigation under uncertainty**

[![Live demo](https://img.shields.io/badge/Play-Live%20Demo-2db98d?style=for-the-badge&logo=githubpages&logoColor=white)](https://princeshaunthethird.github.io/Rover-Lab/)
![Language](https://img.shields.io/badge/JavaScript-ES%20Modules-f7df1e?style=for-the-badge&logo=javascript&logoColor=black)
![Algorithm](https://img.shields.io/badge/AI-Value%20Iteration-327ac2?style=for-the-badge)
![Tests](https://img.shields.io/badge/Simulation-Seeded%20experiments-278f6e?style=for-the-badge)

[**Launch the interactive simulator**](https://princeshaunthethird.github.io/Rover-Lab/) · [**Experiments**](#reproducible-experiments) · [**Coursework background**](#coursework-background-and-publication-restrictions)

<img src="assets/rover-policy.gif" width="680" alt="A seeded autonomous rover run navigating around rocks and hazards to reach the research base, showing its path and accumulated reward">

*Recorded from the actual Dust Basin simulation, seed 42; movement slip 0.20.*

</div>

## Coursework background and publication restrictions

As part of my MSc Artificial Intelligence at King's College London, I developed an autonomous Pacman agent for coursework using the [UC Berkeley Pacman AI teaching framework](https://ai.berkeley.edu/). The assignment explored sequential decision-making, Markov decision processes, stochastic transitions, reward design, value iteration and experimental evaluation.

**Rover Lab is a separate, original portfolio demonstration, developed with AI assistance to explore these same ideas.** It is not the submitted Pacman solution, not a recreation of Berkeley's game, and was not submitted as coursework. It contains no Berkeley game assets, assignment starter code or restricted solution files.

The licensing notice in the provided Pacman coursework code explicitly prohibits distributing or publishing solutions. Publishing the assessed implementation would therefore conflict with that restriction. I keep the original submission private and use this independent simulator to demonstrate the concepts publicly.

The Berkeley AI projects and their contributors are credited at the project website linked above; the original coursework's attribution and licence remain intact in the private submission.

## What the simulator does

- Calculates an optimal action policy from a known stochastic MDP using synchronous Bellman value iteration.
- Visualises per-state values and recommended actions across three terrain layouts.
- Supports autonomous missions, manual control, step-by-step execution and resets.
- Allows interactive adjustment of discount factor, movement uncertainty and hazard penalties.
- Compares policies with 500 seeded simulation episodes per controller, recording success, failure, timeout, mean return and mean moves.

## Technical architecture

```mermaid
flowchart LR
    A[Terrain and reward model] --> B[State and transition model]
    B --> C[Bellman value iteration]
    C --> D[Policy extraction]
    D --> E[Stochastic simulator]
    B --> F[Deterministic shortest-path baseline]
    F --> E
    E --> G[Metrics and comparisons]
    E --> H[Interactive visualisation]
```

| Module | Responsibility |
|---|---|
| `mdp.mjs` | State space, transition distributions, reward functions, dynamic programming, shortest-path planning, seeded rollouts |
| `app.mjs` | Browser controls, policy overlays, mission state and benchmark visualisation |
| `index.html` | Responsive browser interface; no external JavaScript dependencies |
| `test.mjs` | Automated correctness and repeatability checks |
| `benchmark-results.txt` | Reproducible default experiment outputs |

## The Markov decision process

The environment is represented by the tuple $(S,A,P,R,\gamma)$.

| Component | Definition |
|---|---|
| $S$ | Rover location on any traversable grid cell |
| $A$ | Move north, east, south or west |
| $P(s' \mid s,a)$ | Actual direction follows the intended action with probability $1-p$ or either perpendicular direction with probability $p/2$ |
| $R(s,a,s')$ | Reward on arrival: normal movement −0.1, rough terrain −0.6, hazard −15, destination +20 by default |
| $\gamma$ | Discount factor, 0.95 by default; controls the importance of future rewards |

Rock or boundary collisions keep the rover in its current state. Entering the destination or a hazard terminates the mission. Terminal values are zero; terminal rewards are received once, on entry.

### Bellman optimality and policy extraction

The implementation uses the following value iteration update:

$$V_{k+1}(s) = \max_{a\in A}\sum_{s'} P(s'\mid s,a)\left[R(s,a,s')+\gamma V_k(s')\right]$$

After convergence, the policy is extracted by choosing the action with the largest expected discounted return:

$$\pi^*(s) = \arg\max_{a\in A}\sum_{s'}P(s'\mid s,a)\left[R(s,a,s')+\gamma V^*(s')\right]$$

```text
Initialise all state values to zero
Repeat:
    For each non-terminal state:
        Estimate expected reward + discounted successor value for each action
        Store the largest expected value in the next value vector
    Measure maximum absolute change across all states
    Replace the previous vector with the new vector
Until the residual <= 1e-7 or 2,000 sweeps have completed
Extract the best action for each non-terminal state
```

<div align="center">
<img src="assets/bellman-sweeps.gif" width="680" alt="Animated value iteration showing state values changing from zero to convergence after 53 sweeps">

*Actual synchronous Bellman sweeps on the Dust Basin map with the default parameters.*

</div>

Complexity per sweep is $O(|S||A|b)$, where $b$ is the maximum number of transition outcomes per state-action pair (at most three before merging duplicate outcomes). The planner uses $O(|S|)$ working storage for value vectors and the policy. The number of sweeps depends on the discount factor, convergence threshold and environment.

### Why compare against shortest path?

The baseline uses breadth-first search for a deterministic shortest route, excluding known hazards while ignoring movement slip and unequal terrain costs. Both controllers receive the same terrain and motion model during simulation. This tests whether accounting for uncertainty and reward trade-offs improves outcomes instead of comparing against a deliberately weak random agent.

## Reproducible experiments

Default configuration: 20% movement slip, $\gamma=0.95$, goal +20, hazard −15, seed 42, 500 episodes per controller per terrain, maximum 150 moves per episode. Both controllers use deterministically initialised pseudo-random generators.

| Terrain | Value iteration success | Shortest-path success | VI mean reward | Baseline mean reward |
|---|---:|---:|---:|---:|
| Dust Basin | 91.0% | 89.6% | 14.91 | 14.39 |
| Rocky Ridge | 100.0% | 97.6% | 17.70 | 16.95 |
| Crater Crossing | 99.0% | 76.0% | 17.30 | 9.59 |

On Crater Crossing, the model-based planner improved success by **23 percentage points** relative to the deterministic baseline. Across the three terrains the benchmark ran **3,000 total episodes** (two controllers × three maps × 500 episodes).

A longer path can be worthwhile when it avoids probabilistic hazards. These results describe a simulated experiment with the stated maps, parameters and seed; they are not an estimate of real robot performance or a guarantee of generalisation.

## Run locally

No JavaScript dependencies or backend server are required. Clone the repository and launch a static server with Python 3:

```bash
git clone https://github.com/princeshaunthethird/Rover-Lab.git
cd Rover-Lab
python -m http.server 8000
```

Open [localhost:8000](http://localhost:8000). Alternatively, use the [hosted demo](https://princeshaunthethird.github.io/Rover-Lab/).

### Automated tests

Requires Node.js 18 or later:

```bash
node test.mjs
```

Checks transition probability normalisation, wall exclusion, convergence and terminal-state values, deterministic replay, episode accounting, and a deterministic one-step terminal reward.

## Scope and future work

The simulator assumes a fully observable environment with a known, static transition model; it plans from that model rather than learning it from interaction. It does not control physical hardware. Future experiments could investigate partial observability, dynamic obstacles, model-free learning baselines and performance across independent seeds.

This public project was created as an AI-assisted, independently developed demonstration. The private assessed Pacman solution is not included.
