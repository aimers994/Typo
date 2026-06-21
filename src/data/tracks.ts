import type { TrackMeta } from '../types/game'

/**
 * Track registry.
 *
 * To add a new track:
 *   1. Download the MP3 from ncs.io (Free Download button on the track page)
 *   2. Drop the file into /public/audio/
 *   3. Add an entry below with its real BPM (search "<track name> BPM" or
 *      use a site like tunebat.com / songbpm.com to look it up)
 *
 * `mood` drives which tracks are offered in which context (see
 * getTracksByMood). Nothing else in the engine needs to change when you
 * add a track here.
 */
export const TRACKS: TrackMeta[] = [
  {
    id: 'on-and-on',
    title: 'On & On (Cartoon x Jéja x HAVSUN x WAYOUT Remix)',
    artist: 'Cartoon, Jéja, Daniel Levi, HAVSUN, WAYOUT',
    bpm: 174,
    key: 'G#/Ab minor',
    mood: 'energetic',
    src: '/audio/on-and-on.mp3',
    credit:
      'WAYOUT, HAVSUN, Cartoon, Jéja - On & On (feat. Daniel Levi) (Cartoon x Jéja x HAVSUN x WAYOUT Remix) | NCS - Copyright Free Music',
  },
]

export function getTracksByMood(mood: TrackMeta['mood']): TrackMeta[] {
  return TRACKS.filter((t) => t.mood === mood)
}

export function getTrackById(id: string): TrackMeta | undefined {
  return TRACKS.find((t) => t.id === id)
}

export const DEFAULT_TRACK_ID = 'on-and-on'
