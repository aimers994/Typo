import { useCallback, useEffect, useRef, useState } from 'react'
import type { FallingWord, GamePhase, GameStats, LaneAccent, SessionResult } from '../types/game'
import {
  fallDurationMs,
  maxConcurrentWords,
  spawnGapMs,
  wordDifficultyForWpm,
} from '../lib/difficulty'
import { randomWord } from '../data/words'

const LANES = 4
const ACCENTS: LaneAccent[] = ['teal', 'coral', 'amber', 'pink']
const BOARD_TOP_PX = -36
const BOARD_BOTTOM_PX = 296

function makeInitialStats(lives: number): GameStats {
  return {
    score: 0,
    combo: 0,
    maxCombo: 0,
    lives,
    correctChars: 0,
    totalChars: 0,
    startTime: performance.now(),
  }
}

export interface UseFallingTilesOptions {
  targetWpm: number
  startingLives?: number
  onMiss?: (word: FallingWord) => void
  onHit?: (word: FallingWord) => void
  onGameEnd?: (result: SessionResult) => void
}

export function useFallingTiles({
  targetWpm,
  startingLives = 5,
  onMiss,
  onHit,
  onGameEnd,
}: UseFallingTilesOptions) {
  const [phase, setPhase] = useState<GamePhase>('idle')
  const [words, setWords] = useState<FallingWord[]>([])
  const [stats, setStats] = useState<GameStats>(() => makeInitialStats(startingLives))

  const rafRef = useRef<number | null>(null)
  const wordsRef = useRef<FallingWord[]>([])
  const statsRef = useRef<GameStats>(stats)
  const nextSpawnAtRef = useRef(0)
  const lastLaneRef = useRef(-1)
  const idCounterRef = useRef(0)

  wordsRef.current = words
  statsRef.current = stats

  const trySpawn = useCallback(
    (now: number) => {
      if (now < nextSpawnAtRef.current) return
      const limit = maxConcurrentWords(targetWpm)
      if (wordsRef.current.length >= limit) return

      const difficulty = wordDifficultyForWpm(targetWpm)
      const word = randomWord(difficulty)

      let lane = Math.floor(Math.random() * LANES)
      const usedLanes = new Set(wordsRef.current.map((w) => w.lane))
      let tries = 0
      while ((usedLanes.has(lane) || lane === lastLaneRef.current) && tries < 10) {
        lane = Math.floor(Math.random() * LANES)
        tries++
      }
      lastLaneRef.current = lane

      const duration = fallDurationMs(word, targetWpm)
      const newWord: FallingWord = {
        id: `w${idCounterRef.current++}`,
        word,
        lane,
        accent: ACCENTS[lane % ACCENTS.length],
        typedIndex: 0,
        spawnTime: now,
        durationMs: duration,
        resolved: false,
      }
      wordsRef.current = [...wordsRef.current, newWord]
      setWords(wordsRef.current)
      nextSpawnAtRef.current = now + spawnGapMs(duration)
    },
    [targetWpm]
  )

  const finishRun = useCallback(() => {
    setPhase('ended')
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    const elapsedMin = Math.max((performance.now() - statsRef.current.startTime) / 60000, 0.001)
    const actualWpm = Math.round(statsRef.current.correctChars / 5 / elapsedMin)
    const accuracy =
      statsRef.current.totalChars > 0
        ? Math.round((statsRef.current.correctChars / statsRef.current.totalChars) * 100)
        : 100
    onGameEnd?.({
      targetWpm,
      actualWpm,
      accuracy,
      score: statsRef.current.score,
      maxCombo: statsRef.current.maxCombo,
      durationMs: performance.now() - statsRef.current.startTime,
    })
  }, [onGameEnd, targetWpm])

  const resolveMiss = useCallback(
    (id: string) => {
      const word = wordsRef.current.find((w) => w.id === id)
      if (!word || word.resolved) return
      word.resolved = true
      wordsRef.current = wordsRef.current.filter((w) => w.id !== id)
      setWords(wordsRef.current)

      const next: GameStats = {
        ...statsRef.current,
        combo: 0,
        lives: statsRef.current.lives - 1,
      }
      statsRef.current = next
      setStats(next)
      onMiss?.(word)

      if (next.lives <= 0) finishRun()
    },
    [finishRun, onMiss]
  )

  const resolveHit = useCallback(
    (id: string) => {
      const word = wordsRef.current.find((w) => w.id === id)
      if (!word || word.resolved) return
      word.resolved = true
      wordsRef.current = wordsRef.current.filter((w) => w.id !== id)
      setWords(wordsRef.current)

      const combo = statsRef.current.combo + 1
      const comboBonus = Math.floor(combo / 5) * 5
      const next: GameStats = {
        ...statsRef.current,
        score: statsRef.current.score + 10 + comboBonus,
        combo,
        maxCombo: Math.max(statsRef.current.maxCombo, combo),
        correctChars: statsRef.current.correctChars + word.word.length,
      }
      statsRef.current = next
      setStats(next)
      onHit?.(word)
    },
    [onHit]
  )

  // keystroke handling
  useEffect(() => {
    if (phase !== 'running') return

    function handleKeydown(e: KeyboardEvent) {
      if (e.key.length !== 1 || !/[a-z-]/i.test(e.key)) return
      const ch = e.key.toLowerCase()

      statsRef.current = { ...statsRef.current, totalChars: statsRef.current.totalChars + 1 }
      setStats(statsRef.current)

      for (const word of wordsRef.current) {
        if (word.resolved) continue
        if (word.word[word.typedIndex] === ch) {
          word.typedIndex++
          wordsRef.current = [...wordsRef.current]
          setWords(wordsRef.current)
          if (word.typedIndex >= word.word.length) {
            resolveHit(word.id)
          }
          break
        }
      }
    }

    window.addEventListener('keydown', handleKeydown)
    return () => window.removeEventListener('keydown', handleKeydown)
  }, [phase, resolveHit])

  // game loop: spawn + fall progress + miss detection
  useEffect(() => {
    if (phase !== 'running') return

    function tick() {
      const now = performance.now()
      trySpawn(now)
      for (const word of wordsRef.current) {
        if (word.resolved) continue
        const progress = Math.min((now - word.spawnTime) / word.durationMs, 1)
        if (progress >= 1) {
          resolveMiss(word.id)
        }
      }
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [phase, trySpawn, resolveMiss])

  const start = useCallback(() => {
    idCounterRef.current = 0
    wordsRef.current = []
    nextSpawnAtRef.current = 0
    lastLaneRef.current = -1
    setWords([])
    const initial = makeInitialStats(startingLives)
    statsRef.current = initial
    setStats(initial)
    setPhase('running')
  }, [startingLives])

  const reset = useCallback(() => {
    setPhase('idle')
  }, [])

  return {
    phase,
    words,
    stats,
    start,
    reset,
    boardTopPx: BOARD_TOP_PX,
    boardBottomPx: BOARD_BOTTOM_PX,
  }
}
