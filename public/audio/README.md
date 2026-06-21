# Audio files go here

This folder holds music tracks used by the game. MP3s ARE committed to
this repo (decided deliberately — simplest option, works automatically
on every clone and on Vercel without extra setup). If the audio library
grows very large later, revisit this (Git LFS or cloud storage) — not a
concern yet at one track.

## Currently included files

- `on-and-on.mp3` — "On & On (Cartoon x Jéja x HAVSUN x WAYOUT Remix)"
  feat. Daniel Levi. This is the VIP remix, not the 2015 original — it's
  in G#/Ab minor, base tempo 87 BPM (used double-time at 174 in the game
  engine, see `src/data/tracks.ts`). Free download via ncs.io/OnAndOnRMX.
  Required credit per NCS terms: "WAYOUT, HAVSUN, Cartoon, Jéja - On & On
  (feat. Daniel Levi) (Cartoon x Jéja x HAVSUN x WAYOUT Remix) | NCS -
  Copyright Free Music"

## Adding a new track

1. Download the MP3 from ncs.io (Free Download button on the track page)
2. Drop it in this folder
3. Look up its BPM (e.g. on tunebat.com or songbpm.com) — note if the
   site lists both a base tempo and a "double-time" value, like this
   track; pick whichever actually matches the beat you'd nod your head
   to, then sanity-check by ear once it's running
4. Add an entry to `src/data/tracks.ts` with the filename, BPM, and mood
5. Commit the MP3 along with the code change

See `src/data/tracks.ts` for the full track registry and how mood
categories (energetic / cinematic / dramatic / calm) are used.
