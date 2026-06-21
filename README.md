# Typo

A typing arcade — a collection of typing-skill mini-games sharing one
core engine, instead of a single typing test.

## Status: v1 in progress

**Classic** — the first game. Set a target WPM (20-200), and word
fall-speed is locked to that exact pace for the whole run, so a
completed session is a trustworthy measurement of real typing speed
at that difficulty.

More games (Dictator, Tower Builder) are planned — see project notes.

## Stack

- Vite + React + TypeScript
- Web Audio API for sample-accurate, beat-aware music playback (no
  audio libraries — built directly on the browser API)
- Plain CSS design system (`src/styles/theme.css`,
  `src/styles/components.css`) — soft directional lighting, rounded
  shapes, warm natural palette. No CSS framework.

## Getting started

```bash
npm install
npm run dev
```

### Music

`public/audio/on-and-on.mp3` is committed to the repo, so sound works
out of the box after `npm install && npm run dev` — no extra download
needed. See `public/audio/README.md` for how to add more tracks.

## Project structure

```
src/
  components/     UI: Tile, Hud, ClassicGame, ...
  games/          (future) per-game logic for Dictator, Tower Builder
  hooks/          useFallingTiles - the core game loop
  lib/            AudioEngine, difficulty formula
  data/           word lists, track registry
  types/          shared TypeScript types
  styles/         design system CSS
public/
  audio/          MP3 files (not committed - see README there)
```

## Design notes

- WPM difficulty formula and rationale: `src/lib/difficulty.ts`
- Track registry and how to add new music: `src/data/tracks.ts`
- Audio timing approach (known-BPM, not runtime beat-detection):
  `src/lib/AudioEngine.ts`
