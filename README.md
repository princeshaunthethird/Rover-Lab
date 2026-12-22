<div align="center">

# Rover Lab | Autonomous Decision-Making

**A model-based AI simulator for navigation under uncertainty**

[![Live demo](https://img.shields.io/badge/Play-Live%20Demo-2db98d?style=for-the-badge&logo=githubpages&logoColor=white)](https://princeshaunthethird.github.io/Rover-Lab/)
![Language](https://img.shields.io/badge/JavaScript-ES%20Modules-f7df1e?style=for-the-badge&logo=javascript&logoColor=black)
![Algorithm](https://img.shields.io/badge/AI-Value%20Iteration-327ac2?style=for-the-badge)
![Tests](https://img.shields.io/badge/Simulation-Seeded%20experiments-278f6e?style=for-the-badge)

[**Launch the interactive simulator**](https://princeshaunthethird.github.io/Rover-Lab/) · [**How the AI works**](#how-does-the-ai-make-decisions) · [**Experiments**](#reproducible-experiments) · [**Coursework background**](#coursework-background-and-publication-restrictions)

<img src="assets/rover-policy.gif" width="680" alt="A seeded autonomous rover run navigating around rocks and hazards to reach the research base, showing its path and accumulated reward">

*Recorded from the actual Dust Basin simulation, seed 42; movement slip 0.20.*

</div>

## What is Rover Lab?

Imagine a small research rover has to deliver supplies to a base. Its surroundings contain rocks, rough ground and dangerous areas. It can choose which direction to move, but sometimes it slips sideways.

**How can a machine decide where to go if it cannot be completely sure what will happen next?**

Rover Lab answers this question using a technique called a **Markov Decision Process (MDP)**. Instead of blindly following a path, the rover considers possible outcomes, estimates how valuable each decision is and chooses an action with the greatest expected long-term benefit.

You can play the simulator yourself, watch the AI control the rover, adjust its environment and compare its performance with a conventional pathfinding algorithm. No installation or account is required to use the [live demo](https://princeshaunthethird.github.io/Rover-Lab/).

### Try it in 60 seconds

1. Choose a terrain: Dust Basin, Rocky Ridge or Crater Crossing.
2. Click **Take one step** to see one decision, or **Auto-run** to let the AI navigate slowly.
3. Observe the arrows and numbers. Each arrow recommends an action; each number estimates the value of a state.
4. Change the movement slip or hazard penalty. Notice that the preferred route can change.
5. Select **Shortest-path baseline** and compare its behaviour against value iteration.
6. Click **Run 500 episodes per policy** to collect experimental evidence.

### Learn the maths interactively

The live **Decision lab** explains each decision using the simulator's real calculations:

- Inspect all four actions and compare their expected discounted returns.
- Expand any action into its possible next states, transition probabilities, immediate rewards, discounted future values and probability-weighted contributions.
- See the exact Bellman substitution, the action selected by the actual controller, the sampled random number, the interval it falls into and the observed reward.
- Review previous decisions or preview the next one. Follow the actual discounted return separately from the model's expected value.

The **Planning lab** shows how the estimates are built before the rover moves. Click a cell or select it from the dropdown, then scrub through the Bellman sweeps from zero to the final estimate. Each sweep uses the previous sweep's values, shows the four action values and reports the convergence residual across the map. Try changing the slip probability, discount factor or hazard penalty to see how these calculations change.

The numerical explanations are computed from the same transition model as the simulator; no example values are hard-coded. Tests compare the teaching sweep history and the greedy actions with the actual solver.

## Coursework background and publication restrictions

As part of my MSc Artificial Intelligence at King's College London, I developed an autonomous Pacman agent using the [UC Berkeley Pacman AI teaching framework](https://ai.berkeley.edu/). The assignment explored MDPs, stochastic transitions, reward design, value iteration and experimental evaluation.

In Pacman, the agent must decide how to collect food whilst avoiding ghosts. That involves a trade-off between pursuing a reward and surviving the consequences of an uncertain action. The same general problem occurs in robot navigation, autonomous systems and resource management.

**Rover Lab is a separate, original AI-assisted portfolio demonstration of these concepts.** It is not the submitted Pacman agent and does not reproduce the original game, its code, its levels or its assets.

The licensing notice in the supplied educational Pacman code explicitly prohibits distributing or publishing solutions. For that reason, my assessed implementation stays private. This repository instead provides an independent simulator that anyone can run and learn from.

The Berkeley AI projects and their contributors are credited at the project website linked above. The original coursework retains its attribution and licence.

---

## How does the AI make decisions?

### 1. The agent and its environment

An **agent** is a system that observes an environment and chooses an action. In Rover Lab, the agent is the rover and the environment is the grid surrounding it.

The rover's task is to reach the research base while avoiding hazards and unnecessary movement. Unlike an agent that simply follows a fixed sequence of commands, it uses a model of the environment to plan what to do.

```mermaid
flowchart LR
    E[Environment] -->|Current location| A[Rover agent]
    A -->|Choose a direction| E
    E -->|Next location and reward| A
```

The environment has discrete locations and actions, and it is stochastic: choosing an action does not guarantee one particular outcome. It is fully observable in this simplified model because the rover's position and map are known.

### 2. States and actions

A **state** describes the information needed to make a decision. Here, the state is the rover's current grid cell. We do not need to remember the complete path to determine the next state's probability, because the map and transition rules are fixed.

An **action** is something the agent can choose: north, east, south or west.

For example, when a rover is in the middle cell of a row:

```text
[  .  ] [ROVER] [  .  ]
          State
                 → Choose east
```

The **Markov property** means that the current state and chosen action are sufficient to determine the probability distribution over the next state. In a more complex robot, the state might also need to include velocity, battery charge or moving obstacles. A location alone would not necessarily be enough.

### 3. Deterministic versus stochastic movement

In a deterministic environment, choosing east always moves the rover east (or keeps it in place at a wall).

In Rover Lab, movement is uncertain. With the default setting of 20% slip:

| Outcome when choosing east | Probability |
|---|---:|
| Move east as intended | 80% |
| Slip north | 10% |
| Slip south | 10% |
| **Total** | **100%** |

The probabilities describe what can happen, not what the rover decides. It still chooses east, but the environment samples one possible outcome. If an outcome leads into a rock or outside the grid, the rover remains in its current cell.

### 4. What motivates the agent? Rewards

A reward is a numerical signal that expresses whether a transition is desirable. Positive rewards encourage outcomes; negative rewards discourage them.

| Cell entered | Default reward | Reason |
|---|---:|---|
| Research base | +20 | Mission completed |
| Ordinary ground | −0.1 | Every movement costs something |
| Rough ground | −0.6 | More difficult or costly terrain |
| Hazard | −15 | Mission failed |

The base and hazards are **terminal states**: reaching either ends the mission. The reward is received when entering the terminal cell, and no further rewards follow. Therefore, the value of a terminal state itself is zero.

Reward design matters. If we increase the hazard penalty, the rover may prefer a safer route even if it is longer. If we increase the cost of movement, the rover is encouraged to complete its mission more efficiently.

### 5. Bringing everything together: an MDP

A Markov Decision Process provides a mathematical way to describe sequential decisions under uncertainty.

| Symbol | Meaning in plain English | In Rover Lab |
|---|---|---|
| S | Where can the agent be? | Traversable grid cells |
| A | What can the agent choose? | Four movement directions |
| P | What might happen after a choice? | Movement and slip probabilities |
| R | Is the outcome good or bad? | Rewards and penalties |
| γ (gamma) | How much do future rewards matter? | Adjustable discount factor |

We write this as:

```text
MDP = (S, A, P, R, γ)
```

The MDP describes the problem. Value iteration is the algorithm that solves the planning problem.

---

## From rewards to intelligent decisions

### 6. Immediate reward versus long-term return

Suppose one safe route gives the rover a reward of −0.1 for the first two moves and +20 on reaching the base.

If the rover only looked at immediate reward, it might never discover why a small cost now can lead to a large benefit later. Instead, we consider its **return**: the accumulated rewards, with future rewards discounted.

```math
G_t = R_{t+1} + \gamma R_{t+2} + \gamma^{2}R_{t+3} + \cdots
```

With gamma = 0.95:

```text
Return = -0.1 + 0.95 × (-0.1) + 0.95² × 20
       = 17.855
```

Without discounting, the total would be 19.8. The discount factor makes nearer rewards more influential. A gamma closer to 1 places more emphasis on future rewards, while a smaller gamma makes the agent more short-sighted.

The benchmark's **mean reward** is the average undiscounted episode reward. The coloured values on the board instead represent expected discounted return.

### 7. V and Q: what do the numbers mean?

There are two closely related ideas that I studied when learning MDPs and reinforcement learning:

- **State value, V(s):** How good is it to be in this state, considering future decisions?
- **Action value, Q(s,a):** How good is choosing this specific action in this state, considering what follows?

A state value is not simply the number of points already earned. It is an estimate of what the rover can achieve from that position onward.

The action value helps the agent compare alternative moves. Consider a simplified illustrative example:

| Action | Expected discounted return |
|---|---:|
| North | 3.2 |
| East | 8.5 |
| South | −2.0 |
| West | 1.1 |

East is the best action in this example, so the optimal value of that state is 8.5. The corresponding policy arrow points east.

### 8. Expected value: what if things go wrong?

The agent must account for ALL possible outcomes of an action.

Suppose choosing east has an 80% chance of reaching a cell whose immediate reward plus discounted future value is 10, and two slip outcomes with combined 20% probability:

| Possible outcome | Probability | Immediate reward + discounted future value |
|---|---:|---:|
| Intended direction | 0.80 | 10 |
| Slip upwards | 0.10 | −15 |
| Slip downwards | 0.10 | 4 |

The expected action value is:

```text
Q(state, east) = (0.80 × 10) + (0.10 × -15) + (0.10 × 4)
               = 8 - 1.5 + 0.4
               = 6.9
```

If moving north has an expected value of 7.5, the rover should prefer north, even though east has a more attractive intended outcome. This illustrates **risk-aware planning**, not a guarantee that hazards will never occur.

### 9. The Bellman equation, explained simply

The Bellman equation connects the value of a decision now with the rewards and values of the states that might come next.

The idea in words is:

> The value of an action is its expected immediate reward plus the discounted expected value of the next state.

```math
Q_k(s,a) = \sum_{s'} P(s' \mid s,a)\left[R(s,a,s') + \gamma V_k(s')\right]
```

Here s represents the current state, a the chosen action and s' the possible next state. The algorithm evaluates each of the four actions and keeps the largest expected value.

```math
V_{k+1}(s) = \max_{a \in A} Q_k(s,a)
```

The Bellman equation is not a different definition of value. It provides a recursive relationship that allows values to be calculated using the rewards and successor values.

### 10. Value iteration: how the rover learns what a location is worth

Value iteration starts with estimated values of zero. At each sweep it updates every non-terminal state using the previous sweep's values.

Imagine a three-cell corridor without uncertainty. For this illustrative example, moving into a regular cell costs 0.1, entering the base gives +20, and gamma is 0.95. The base is terminal.

| Sweep | Start | Middle | Base |
|---|---:|---:|---:|
| 0: initialise | 0 | 0 | 0 |
| 1: update | −0.1 | 20 | 0 |
| 2: update | 18.9 | 20 | 0 |

At first the start cannot see the high reward two moves away because the middle state's estimated value is still zero. After the next sweep, its value is updated using the middle state:

```text
Start value = -0.1 + 0.95 × 20 = 18.9
```

This is why information about good outcomes spreads backwards through the grid.

<div align="center">
<img src="assets/bellman-sweeps.gif" width="680" alt="Animated value iteration showing state values changing from zero to convergence after 53 sweeps">

*Actual simulation: the values propagate through the Dust Basin grid, and the default configuration converges in 53 sweeps.*

</div>

The real simulator considers the probabilities of every possible outcome, as explained above. It repeats these updates until the maximum absolute change in the value vector is at most 0.0000001 (or a cap of 2,000 sweeps is reached).

```text
Initialise every state value to 0
Repeat:
    For each non-terminal state:
        For each action:
            Calculate its expected immediate reward
            Add the discounted expected next-state value
        Keep the highest action value
    Use the new values for the next sweep
Stop when the values converge or the sweep limit is reached
```

### 11. What is a policy?

A policy is a rule that tells the agent which action to take in a state. A policy is different from a value function:

- The value function tells the rover how desirable a location is.
- The policy tells the rover what to do there.

After value iteration, the optimal policy is extracted by selecting the action with the greatest action value.

```math
\pi^{\star}(s) = \mathop{\mathrm{arg\,max}}_{a \in A} Q^{\star}(s,a)
```

In plain language: look at the four possible moves, compare their estimated long-term benefits, and choose the best one.

The arrows in Rover Lab show this policy. If the rover slips, the next decision is based on its new location, rather than blindly continuing a predetermined route.

### 12. Value iteration versus policy iteration

Both methods solve an MDP with a known transition and reward model. They differ in how they reach a solution.

| Value iteration (used here) | Policy iteration |
|---|---|
| Updates the state values using the best available action | Starts with a policy and evaluates it |
| Action maximisation happens in every Bellman backup | Alternates policy evaluation with policy improvement |
| Extracts the policy after the values have converged | Stops when policy improvement no longer changes the policy |

Rover Lab does not implement policy iteration or Q-learning. It uses **model-based planning**, because the probabilities and rewards are known in advance. Model-free reinforcement learning, such as Q-learning, would instead learn action values through experience without requiring that transition model.

---

## Implementation examples

Below are small excerpts from the [public Rover Lab source code](mdp.mjs). I have included these to connect the mathematics to a working implementation. The private Pacman coursework implementation is not included or reproduced.

### Example 1: Handling wall collisions

```js
function move(s, a) {
    const r = Math.floor(s / w) + ACTIONS[a][0];
    const c = s % w + ACTIONS[a][1];

    if (r < 0 || r >= h || c < 0 || c >= w ||
        tiles[r * w + c] === '#') return s;

    return r * w + c;
}
```

A grid location is stored as a single index. Division and remainder recover its row and column. The movement action proposes a new cell; if that cell is blocked or outside the world, the function returns the current state. This ensures the agent never occupies a wall.

### Example 2: Connecting the Bellman equation to code

```js
function q(s, a, v) {
    return model.transitions(s, a).reduce(
        (sum, t) =>
            sum + t.p * (t.reward + model.gamma * v[t.state]),
        0
    );
}
```

For every possible outcome, the code:

1. Obtains the probability of the transition, `t.p`.
2. Adds the immediate reward to the discounted successor value.
3. Multiplies that result by the probability.
4. Sums over all outcomes to obtain the action's expected value.

This is exactly the expectation described by the Bellman equation earlier in the README. The variable `v` is the value vector from the previous sweep.

### Example 3: The value iteration update

```js
for (const s of model.states) {
    if (!model.terminal(s)) {
        next[s] = Math.max(
            ...ACTIONS.map((_, a) => q(s, a, values))
        );
        delta = Math.max(delta, Math.abs(next[s] - values[s]));
    }
}
```

For every non-terminal state, the planner calculates the value of each action and stores the maximum. It compares the new value to the old one to measure convergence. All updates go into the separate `next` vector so a sweep uses the same previous set of values throughout.

### Example 4: Extracting the policy

```js
const scores = ACTIONS.map((_, a) => q(s, a, values));
policy[s] = scores.indexOf(Math.max(...scores));
```

After the values have converged, the action with the highest expected value is selected. Its index represents north, east, south or west. The arrow displayed in a cell is the action recommended by this policy.

### Example 5: Sampling the environment

```js
export function sample(model, s, a, rng) {
    const ts = model.transitions(s, a);
    let n = rng();
    for (const t of ts) {
        n -= t.p;
        if (n < 0) return t;
    }
    return ts.at(-1);
}
```

Planning uses probabilities to estimate expected rewards; simulation uses a random number to choose one actual outcome according to those probabilities. The seeded generator makes a run reproducible, which is important when evaluating different policies.

These excerpts illustrate individual functions from the public simulator, not the assessed coursework solution. See the complete [Rover Lab module](mdp.mjs) for the independent implementation.

---

## Reproducible experiments

### Why is a shortest-path algorithm not always enough?

Breadth-first search (BFS) finds a shortest route in an unweighted grid by examining locations in order of distance. The baseline in Rover Lab uses BFS to avoid known hazard cells, but it does not account for movement slip probabilities or different terrain costs when choosing the route.

Imagine two routes:

- A shorter route passes close to a hazard.
- A longer route stays away from it.

If there is no uncertainty, the shorter route may be perfectly reasonable. If the rover might slip sideways, the extra distance may be worthwhile.

Value iteration can account for that trade-off through its model. It is not necessarily trying to minimise the number of moves.

### Experimental methodology

The comparison runs 500 episodes per controller on each terrain: **3,000 total episodes**. Both controllers use the same map, reward and transition rules, with RNGs initialised to seed 42. The baseline and value-iteration policy can take different numbers of actions, so they do not necessarily experience identical random outcomes.

| Parameter | Default |
|---|---|
| Movement slip | 20% |
| Discount factor | 0.95 |
| Goal reward | +20 |
| Hazard penalty | −15 |
| Maximum moves per episode | 150 |
| Random seed | 42 |
| Episodes per controller per map | 500 |

We record successes, hazard failures, timeouts, average accumulated reward and average number of moves. We compare success rates as well as reward, rather than treating the fastest route as the best one.

### Benchmark results

| Terrain | Value iteration success | Shortest-path success | VI mean reward | Baseline mean reward |
|---|---:|---:|---:|---:|
| Dust Basin | 91.0% | 89.6% | 14.91 | 14.39 |
| Rocky Ridge | 100.0% | 97.6% | 17.70 | 16.95 |
| Crater Crossing | 99.0% | 76.0% | 17.30 | 9.59 |

The biggest difference in this experiment occurs on Crater Crossing, where value iteration improves success by **23 percentage points**. This is an example of how taking uncertainty and reward into account can improve decisions.

The results are specific to these three simulated terrains and the stated settings. They are not physical robot measurements or a guarantee that value iteration will outperform BFS on every map and seed.

### Try your own experiments

Change one variable at a time and rerun the comparison:

| Experiment | What to investigate |
|---|---|
| Increase movement slip | Does the policy avoid risky cells more often? |
| Lower gamma | Does the rover prioritise nearer rewards? |
| Increase hazard penalty | Does the policy choose longer but safer routes? |
| Change the terrain | How does the layout affect planning and success? |

For a stronger scientific evaluation, test more maps and independent random seeds and report the variability of the outcomes, not only the average. I use the same principle of controlled experimentation, quantitative evaluation and failure analysis that I studied during my MSc.

---

## Technical architecture

```mermaid
flowchart LR
    A[Terrain and reward model] --> B[State transitions]
    B --> C[Bellman value iteration]
    C --> D[Policy extraction]
    B --> F[Shortest-path baseline]
    D --> E[Stochastic simulator]
    F --> E
    E --> G[Metrics and comparisons]
    E --> H[Browser visualisation]
```

| File | Purpose |
|---|---|
| `learning.mjs` | Live action-value breakdowns and Bellman sweep history for the teaching panels |
| `mdp.mjs` | MDP model, value iteration, shortest-path baseline and seeded simulation |
| `app.mjs` | Mission controls, state-value overlays and experiment visualisation |
| `index.html` | Responsive browser interface, without external JavaScript dependencies |
| `test.mjs` | Correctness tests and reproducible benchmarks |
| `benchmark-results.txt` | Recorded default experiment outputs |
| `assets/` | Animations generated from actual simulation data |

For readers interested in computational complexity, each value-iteration sweep examines all states, actions and possible successor outcomes. With n states, m actions and b outcomes per action, a sweep costs O(n × m × b). Since there are four actions and at most three outcomes here, each sweep scales linearly with the number of states. Value vectors and the policy require linear working storage. The number of sweeps required depends on the model and chosen convergence tolerance.

## Run locally

No backend server or JavaScript dependencies are needed. With Python 3 installed:

```bash
git clone https://github.com/princeshaunthethird/Rover-Lab.git
cd Rover-Lab
python -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000), or use the [free hosted demo](https://princeshaunthethird.github.io/Rover-Lab/).

### Automated tests

With Node.js 18 or later:

```bash
node test.mjs
```

Tests check the transition probabilities, exclusion of wall states, convergence, terminal values, deterministic replay, episode accounting and a simple one-step goal. Testing the model matters just as much as testing the UI: an incorrect transition model can make a perfectly implemented planner produce the wrong decisions.

## Limitations and future work

- The planner assumes a fully observable, known, static model; it does not learn new transition probabilities from interaction.
- It uses simulation rather than physical hardware or real sensor data.
- Practical extensions could include moving obstacles, uncertain observations, battery-aware planning, additional policy algorithms and broader benchmarking across independent seeds.

This is an original AI-assisted portfolio demonstration, inspired by the concepts I studied in my MSc Artificial Intelligence programme. The restricted assessed Pacman solution is not included.

[Back to the live simulator](https://princeshaunthethird.github.io/Rover-Lab/)
