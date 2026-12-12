---
name: web-audio-design
description: >-
  Zero-dependency Web Audio API sound design: gentle music-box BGM loop, crystalline dress-up
  chimes, reward fanfare, transformation shimmer, and clean mute/volume bus controls.
---

# Web Audio Design (Fairytale Music-Box & SFX)

## Audio Bus Architecture
- Maintain separate `bgmGain` and `sfxGain` nodes connected to a `masterGain` node, persisted in local storage (`bgmEnabled`, `sfxEnabled`).
- Lazily initialize/resume `AudioContext` on the first user gesture (required by iOS Safari / iPadOS).

## Procedural Fairytale Sound Palette
Synthesize warm, copyright-free sounds with pure Web Audio oscillators + gentle low-pass filters & reverb envelopes:
- **Music-box BGM**: Soft pentatonic/waltz arpeggio using triangle + sine harmonics with delicate decay.
- **Dress Equip**: Ascending sparkling harp/celesta triad (`C5 -> E5 -> G5 -> C6`).
- **Star Diamond Earned**: Cheerful glockenspiel cascade.
- **Transformation (Princess <-> Cub)**: Shimmering upward chime sweep + soft wind-chime sparkle.
- **Cute Interaction / Bubble**: Soft playful marimba pop.
- **Parent Approve**: Warm celebratory chord.
