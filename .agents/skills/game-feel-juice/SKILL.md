---
name: game-feel-juice
description: >-
  Game Feel & Juice patterns for cozy dress-up and reward games: tactile micro-interactions,
  sparkle bursts, flying currency animations, gentle spring physics, and character reaction bubbles.
---

# Game Feel & Juice (Dress-Up & Reward Loops)

## Core Feedback Bundles
Never change game state silently — pair every child action with visual + motion + audio feedback:
- **Equipping an item**: 220ms gentle spring bounce (`scale 0.96 -> 1.03 -> 1.0`) on the character + starburst particle ring around the equipped slot + soft crystalline chime.
- **Completing a parent-approved task**: Spawn animated "Snowflake Star Diamonds" flying along curved Bezier trajectories from the task card into the top currency counter, with rolling number increment + confetti shimmer + warm parent praise banner.
- **Opening a Surprise Gift Box (Gacha)**: 3-beat anticipation (gentle shake -> golden glow bloom -> lid pop + ribbon burst -> new item reveal card with "立即试穿" CTA).
- **Character Touch Interaction**: Clicking/tapping the human princess's hair/dress or the mochi snow leopard cub's cheeks/plush tail triggers a gentle bounce/sparkle and pops a warm, pampered speech bubble (personalized with the princess's name, and linked to the Two-Worlds Chat companion).
- **Story Chapter Level-Up**: Reaching a new 《黑豹家族的雪豹小千金》 chapter milestone triggers a full-screen fairytale golden-star banner, story snippet modal, and free milestone gift unlock!

## Motion & Accessibility Rules
- Use smooth spring/ease-out curves (`cubic-bezier(0.34, 1.56, 0.64, 1)`), avoiding harsh screen shakes.
- Keep touch targets >= 48x48px for comfortable 9-year-old iPad/tablet interaction.
- Respect `prefers-reduced-motion` when enabled.
