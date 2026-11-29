---
name: phaser-performance
description: Maintain responsive Phaser rendering and efficient browser game-loop behavior.
---

# Phaser Performance Skill

Use for Phaser scenes, rendering entities, input loops, camera behavior and optimization.

## Guidelines
- Phaser owns world rendering and simulation; React is presentation-only.
- Use delta-time-safe movement and clamp frame delta after tab suspension.
- Avoid per-frame React updates and unnecessary allocations.
- Centralize physics/handling tuning values.
- Use world bounds and local collision/interaction checks.
- Handle resize, device pixel ratio and page visibility.
- Keep assets original/appropriately licensed; geometric placeholders are fine early.

## Validation
Run typecheck, unit tests and production build. Confirm playability after resize and tab switching. Profile before introducing pooling or complex optimization.
