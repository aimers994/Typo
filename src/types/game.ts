export type LaneAccent = 'teal' | 'coral' | 'amber' | 'pink'

export interface FallingWord {
  id: string
  word: string
  lane: number
  accent: LaneAccent
  typedIndex: number
  spawnTime: number
  durationMs: number
  resolved: boolean
}

export interface GameStats {
  score: number
  combo: number
  maxCombo: number
  lives: number
  correctChars: number
  totalChars: number
  startTime: number
}

export interface SessionResult {
  targetWpm: number
  actualWpm: number
  accuracy: number
  score: number
  maxCombo: number
  durationMs: number
}

export type GamePhase = 'idle' | 'running' | 'ended'

export interface TrackMeta {
  id: string
  title: string
  artist: string
  bpm: number
  /** musical key, informational only */
  key: string
  mood: 'energetic' | 'cinematic' | 'dramatic' | 'calm'
  /** path relative to /public, e.g. "/audio/on-and-on.mp3" */
  src: string
  credit: string
}
