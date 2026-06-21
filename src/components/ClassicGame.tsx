import { useEffect, useRef, useState } from 'react'
import { useFallingTiles } from '../hooks/useFallingTiles'
import { Tile } from './Tile'
import { Hud } from './Hud'
import { AudioEngine } from '../lib/AudioEngine'
import { getTrackById, DEFAULT_TRACK_ID } from '../data/tracks'
import type { SessionResult } from '../types/game'

const LANE_WIDTH_PERCENT = 25
const STARTING_LIVES = 5

export function ClassicGame() {
  const [targetWpm, setTargetWpm] = useState(40)
  const [lastResult, setLastResult] = useState<SessionResult | null>(null)
  const [audioReady, setAudioReady] = useState(false)
  const [audioError, setAudioError] = useState<string | null>(null)
  const audioRef = useRef<AudioEngine | null>(null)

  const { phase, words, stats, start, reset, boardTopPx, boardBottomPx } = useFallingTiles({
    targetWpm,
    startingLives: STARTING_LIVES,
    onGameEnd: (result) => {
      setLastResult(result)
      audioRef.current?.stop()
    },
  })

  useEffect(() => {
    audioRef.current = new AudioEngine()
    return () => audioRef.current?.dispose()
  }, [])

  async function handleStart() {
    const track = getTrackById(DEFAULT_TRACK_ID)
    if (track && audioRef.current) {
      try {
        await audioRef.current.loadTrack(track)
        audioRef.current.play()
        setAudioReady(true)
        setAudioError(null)
      } catch (err) {
        // Game still works without music — audio failure should never
        // block gameplay. Surface a quiet message instead of throwing.
        setAudioError(err instanceof Error ? err.message : 'Audio failed to load')
      }
    }
    start()
  }

  function handleRetry() {
    audioRef.current?.stop()
    setLastResult(null)
    reset()
  }

  return (
    <div>
      {phase === 'running' && <Hud stats={stats} startingLives={STARTING_LIVES} />}

      <div className="game-board">
        <div className="game-board__cloud game-board__cloud--md" />
        <div style={{ position: 'absolute', inset: 0 }}>
          {words.map((w) => (
            <Tile
              key={w.id}
              word={w}
              topStartPx={boardTopPx}
              topEndPx={boardBottomPx}
              laneWidthPercent={LANE_WIDTH_PERCENT}
            />
          ))}
        </div>
        <div className="game-board__hitline" style={{ bottom: 64 }} />

        {phase === 'idle' && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 16,
              background: 'var(--paper)',
            }}
          >
            <p style={{ fontFamily: 'var(--font-display)', fontSize: 18, margin: 0 }}>
              Set your target WPM
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, width: 280 }}>
              <input
                type="range"
                min={20}
                max={200}
                step={1}
                value={targetWpm}
                onChange={(e) => setTargetWpm(Number(e.target.value))}
                style={{ flex: 1 }}
              />
              <span style={{ fontWeight: 600, minWidth: 64 }}>{targetWpm} WPM</span>
            </div>
            <button className="btn btn--primary" onClick={handleStart}>
              Start
            </button>
            {audioError && (
              <p style={{ fontSize: 12, color: 'var(--ink-500)', maxWidth: 280, textAlign: 'center' }}>
                Playing without music — {audioError}
              </p>
            )}
          </div>
        )}

        {phase === 'ended' && lastResult && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              background: 'var(--paper)',
            }}
          >
            <p style={{ fontFamily: 'var(--font-display)', fontSize: 18, margin: 0 }}>Run ended</p>
            <p style={{ fontSize: 13, color: 'var(--ink-500)', margin: 0 }}>
              Target {lastResult.targetWpm} WPM · Actual {lastResult.actualWpm} WPM · Score{' '}
              {lastResult.score} · Max combo {lastResult.maxCombo} · {lastResult.accuracy}% accuracy
            </p>
            <button className="btn btn--secondary" onClick={handleRetry} style={{ marginTop: 8 }}>
              Try again
            </button>
          </div>
        )}
      </div>

      {audioReady && phase === 'running' && (
        <p style={{ fontSize: 11, color: 'var(--ink-500)', marginTop: 8 }}>
          Music: On & On (Cartoon x Jéja x HAVSUN x WAYOUT Remix) — feat. Daniel Levi (NCS)
        </p>
      )}
    </div>
  )
}
