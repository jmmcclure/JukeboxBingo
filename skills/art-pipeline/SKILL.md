---
name: art-pipeline
description: >-
  Guides the art asset pipeline — SVG generation, asset management, visual
  consistency, and accessibility. Activate when generating art assets, updating
  the visual pipeline, or ensuring art consistency across the game.
---

# Art Pipeline

Managing the art asset pipeline for game development.

## When to Use

- Generating or updating game art assets (SVG, PNG, sprites)
- Managing the art generation pipeline (Python SVG generators)
- Ensuring visual consistency across game elements
- Implementing accessibility features (colorblind modes, contrast)
- Updating art specifications

## How to Use

1. **Check art specs** — Review existing specs in `ArtSpecs/` before creating new assets
2. **Generate programmatically** — Use Python SVG generators for consistent, reproducible art
3. **Validate consistency** — Ensure new assets match existing color palette and style
4. **Test accessibility** — Check contrast ratios, colorblind simulation, readable at small sizes
5. **Optimize for delivery** — Compress SVGs, optimize PNGs for web delivery
6. **Document in specs** — Update art specs with new asset descriptions and guidelines

## Guidelines

- Programmatic generation > manual creation for consistency
- All art assets must be reproducible from source scripts
- Color palettes are defined centrally — never hardcode individual colors
- Test at multiple resolutions (mobile, tablet, desktop, 4K)
- ASCII art (console client) should use consistent 3-letter abbreviations
- Art specs are documentation — keep them updated

## Anti-Patterns

- Creating art manually when a generator exists
- Inconsistent colors or styles across similar elements
- Forgetting accessibility (colorblind users, low contrast)
- Not testing at target resolutions
- Art specs that don't match actual assets
