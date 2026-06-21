import { useEffect, useRef, useState } from 'react'
import type { FallingWord } from '../types/game'

interface TileProps {
  word: FallingWord
  topStartPx: number
  topEndPx: number
  laneWidthPercent: number
}

export function Tile({ word, topStartPx, topEndPx, laneWidthPercent }: TileProps) {
  const [topPx, setTopPx] = useState(topStartPx)
  const rafRef = useRef<number | null>(null)

  useEffect(() => {
    function tick() {
      const now = performance.now()
      const progress = Math.min((now - word.spawnTime) / word.durationMs, 1)
      setTopPx(topStartPx + progress * (topEndPx - topStartPx))
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick)
      }
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [word.spawnTime, word.durationMs, topStartPx, topEndPx])

  const typed = word.word.slice(0, word.typedIndex)
  const rest = word.word.slice(word.typedIndex)

  return (
    <div
      className="tile"
      data-accent={word.accent}
      style={{
        left: `${word.lane * laneWidthPercent}%`,
        width: `${laneWidthPercent}%`,
        top: `${topPx}px`,
        justifyContent: 'center',
        transform: 'translateY(0)',
      }}
    >
      <span className="tile__typed">{typed}</span>
      <span>{rest}</span>
    </div>
  )
}
