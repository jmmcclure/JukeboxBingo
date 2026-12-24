---
name: board-game-balance
description: >-
  Guides the agent through systematic board game balance analysis — tile/card
  distribution, scoring curves, first-player advantage, and economy modeling.
  Activate when designing new game mechanics, tuning existing balance, or
  analyzing playtest results.
---

# Board Game Balance

Systematic approach to analyzing and tuning board game balance.

## When to Use

- Designing new tiles, cards, or game mechanics
- Adjusting scoring formulas or reward curves
- Analyzing playtest data for imbalances
- Evaluating first-player advantage
- Tuning AI difficulty levels
- Comparing game outcomes across strategies

## How to Use

1. **Identify the balance dimension** — What needs balancing? (tile distribution, scoring, economy, player interaction)
2. **Gather data** — Run simulations or review playtest logs. Use deterministic seeds.
3. **Model mathematically** — Express balance as formulas. Scoring curves, expected values, distribution fairness.
4. **Compare scenarios** — Test before/after changes with controlled experiments.
5. **Validate with edge cases** — Test extreme strategies (all one type, aggressive vs passive).
6. **Document decisions** — Record why a number was chosen, not just what it is.

## Guidelines

- Balance is about **interesting choices**, not equal outcomes
- Every mechanic should have a counter-strategy
- Randomness should create variety, not determine winners
- Test with both optimal play and typical play
- Use seed-based deterministic testing for reproducibility
- Track balance metrics over time (win rates by strategy, score distributions)

## Anti-Patterns

- Balancing by gut feel without data
- Over-fitting to a single playtest session
- Making everything equal (boring) instead of balanced (interesting)
- Ignoring second-order effects (how one change affects other mechanics)
