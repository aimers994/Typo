/**
 * WPM difficulty engine.
 *
 * Standard typing convention: 1 "word" = 5 characters. So a target of
 * N words-per-minute means N*5 characters per minute, i.e. (N*5/60)
 * characters per second.
 *
 * A word should finish being typed exactly as it reaches the hit-line
 * IF the player is typing at exactly their target speed. So each
 * word's fall duration is just: length / charsPerSecond.
 *
 * This is intentionally locked for the whole run (see design decision
 * in chat history) — difficulty does not adapt mid-session. That's
 * what makes a completed run a trustworthy measurement: "I played at
 * 60 WPM and got 92% accuracy" means the difficulty never moved
 * under the player.
 */

export function charsPerSecond(targetWpm: number): number {
  return (targetWpm * 5) / 60
}

export function fallDurationMs(word: string, targetWpm: number): number {
  const cps = charsPerSecond(targetWpm)
  return (word.length / cps) * 1000
}

/**
 * How many words can be in flight at once. Locked low at low WPM so
 * a 20 WPM session never feels like it's demanding multitasking — at
 * higher WPM, words fall fast enough that some overlap is needed or
 * there'd be long dead gaps between words.
 */
export function maxConcurrentWords(targetWpm: number): number {
  if (targetWpm < 50) return 1
  if (targetWpm < 110) return 2
  return 3
}

/**
 * Word pool selection. Real typing includes a mix of short and long
 * words; using a fixed pool would over- or under-train depending on
 * target speed, since the fall-duration formula already handles
 * length variance. Longer pools at higher WPM keep the challenge
 * honest rather than just "the same short words, faster".
 */
export type WordDifficulty = 'short' | 'medium' | 'long'

export function wordDifficultyForWpm(targetWpm: number): WordDifficulty {
  if (targetWpm < 50) return 'short'
  if (targetWpm < 110) return 'medium'
  return 'long'
}

/**
 * Gap between word spawns, derived from how long the current word
 * takes to fall. Keeps pacing proportional to difficulty instead of
 * a fixed timer that would feel wrong across the 20-200 WPM range.
 */
export function spawnGapMs(wordFallDurationMs: number): number {
  return Math.max(wordFallDurationMs * 0.55, 350)
}
