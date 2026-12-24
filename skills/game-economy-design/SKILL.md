---
name: game-economy-design
description: >-
  Guides design and analysis of in-game economies — currency systems, reward
  curves, sink/faucet balance, and progression modeling. Activate when designing
  scoring systems, reward mechanisms, or analyzing economic balance.
---

# Game Economy Design

Designing and analyzing in-game economic systems.

## When to Use

- Designing scoring or currency systems
- Tuning reward curves and progression
- Analyzing economic balance (inflation, deflation)
- Modeling sink/faucet relationships
- Evaluating monetization impact on game balance

## How to Use

1. **Map the economy** — Identify all sources (faucets) and drains (sinks) of each currency/resource
2. **Model flow rates** — Calculate expected income and spending per turn/session
3. **Simulate progression** — Model player wealth over a full game
4. **Test edge cases** — What happens with optimal play? Worst play? AFK?
5. **Validate feel** — Numbers must feel right, not just be mathematically balanced
6. **Iterate** — Adjust based on playtest feedback and simulation data

## Guidelines

- Every faucet needs a corresponding sink
- Reward curves should feel generous early, require skill later
- Avoid runaway leaders (rich-get-richer without catch-up mechanics)
- Capital/score should reflect strategic decisions, not just luck
- Document the economic model and update it when mechanics change

## Anti-Patterns

- Adding rewards without corresponding costs
- Linear progression (boring) — use curves
- Ignoring the feel of numbers (mathematically correct but feels wrong)
- Not modeling the full game arc from start to finish
