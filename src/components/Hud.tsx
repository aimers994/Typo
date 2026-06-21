import type { GameStats } from '../types/game'

interface HudProps {
  stats: GameStats
  startingLives: number
}

function liveWpm(stats: GameStats): number {
  const elapsedMin = Math.max((performance.now() - stats.startTime) / 60000, 0.001)
  return Math.round(stats.correctChars / 5 / elapsedMin)
}

function accuracy(stats: GameStats): number {
  return stats.totalChars > 0 ? Math.round((stats.correctChars / stats.totalChars) * 100) : 100
}

const HEART_PATH =
  'M12 21s-7.5-4.6-10.1-9.1C.4 9 1.6 5.6 4.7 4.6c2-.6 4 .1 5.3 1.9C11.3 4.7 13.3 4 15.3 4.6c3.1 1 4.3 4.4 2.8 7.3C15.5 16.4 12 21 12 21z'

export function Hud({ stats, startingLives }: HudProps) {
  return (
    <div className="hud" style={{ justifyContent: 'space-between', display: 'flex' }}>
      <div style={{ display: 'flex', gap: 14 }}>
        <div className="hud__stat">
          <div className="hud__stat-label">Score</div>
          <div className="hud__stat-value">{stats.score}</div>
        </div>
        <div className="hud__stat">
          <div className="hud__stat-label">Combo</div>
          <div className="hud__stat-value">{stats.combo}</div>
        </div>
        <div className="hud__stat">
          <div className="hud__stat-label">WPM</div>
          <div className="hud__stat-value">{liveWpm(stats)}</div>
        </div>
        <div className="hud__stat">
          <div className="hud__stat-label">Accuracy</div>
          <div className="hud__stat-value">{accuracy(stats)}%</div>
        </div>
      </div>
      <div className="hud__lives">
        {Array.from({ length: startingLives }).map((_, i) => (
          <svg
            key={i}
            className={`hud__heart${i >= stats.lives ? ' hud__heart--lost' : ''}`}
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d={HEART_PATH} />
          </svg>
        ))}
      </div>
    </div>
  )
}
