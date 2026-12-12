---
name: pixijs-2d-stage
description: >-
  2D layered character rendering, PixiJS / Canvas stage composition, smooth idle breathing,
  blink and tail-sway animations, and high-DPI dress-up photo card export.
---

# PixiJS / 2D Dress-Up Stage Architecture

## Layer Stack Order (Back to Front)
Always render dress-up character layers in a strict deterministic z-order:
1. `bg_scene` — Full-bleed illustrated fairytale background (parallax gentle drift)
2. `aura_back` — Soft magical back-glow, floating snowflakes, sparkles behind character
3. `base_character` — Locked human princess base (strictly human ears, NO animal ears or tail; icy silver-white hair + golden starry eyes) OR mochi snow leopard cub base
4. `dress_outfit` — Full gown / princess dress or cub capelet/ribbon (pixel-aligned to base silhouette)
5. `hair_style` — Swappable icy silver-white hairstyles (wavy long, blue-ribbon twin braids, princess updo, starlit curls)
6. `expression` — Swappable facial expression + periodic natural blink overlay
7. `headwear` — Tiara, crown, ribbons, snowflake clips
8. `handheld_prop` — Wand, bouquet, plushie, or floating magic accessory
9. `aura_front` — Foreground sparkle particles, falling petals/snowflakes

## Dual-Form Switching (Princess <-> Snow Leopard Cub)
- Maintain a unified `CharacterStage` controller supporting `form: 'princess' | 'cub'`.
- On transformation, trigger a 600ms radial starlight/snowflake burst + scale/alpha cross-fade so the swap feels magical and hides texture swaps cleanly.

## Retina & Photo Card Export
- Render stage at `devicePixelRatio` (clamped to `2`) for razor-sharp manhwa lineart on iPad/Retina displays.
- Export "Princess Cover Card" via offscreen Canvas compositing: stage snapshot + ornate fairytale frame + custom princess name badge + date stamp.
