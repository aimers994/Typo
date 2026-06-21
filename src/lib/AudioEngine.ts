import type { TrackMeta } from '../types/game'

/**
 * Audio engine built on the Web Audio API rather than a plain <audio>
 * tag. Web Audio gives sample-accurate timing (audioCtx.currentTime),
 * which matters for keeping word-spawns locked to the beat — a plain
 * <audio> element's playback position is not precise enough for that.
 *
 * Usage:
 *   const engine = new AudioEngine()
 *   await engine.loadTrack(track)
 *   engine.play()
 *   const beatLength = 60 / track.bpm   // seconds per beat
 *   const elapsed = engine.getElapsedSeconds()
 *   const currentBeat = Math.floor(elapsed / beatLength)
 *
 * This intentionally does NOT do automatic beat-detection. We use the
 * track's known BPM (looked up once, stored in tracks.ts) and assume a
 * steady tempo — true for nearly all NCS tracks, which are produced to
 * a fixed click. This is far more reliable than runtime onset-detection
 * and is what the team agreed on as "good enough" for v1.
 */
export class AudioEngine {
  private ctx: AudioContext | null = null
  private buffer: AudioBuffer | null = null
  private sourceNode: AudioBufferSourceNode | null = null
  private gainNode: GainNode | null = null
  private startedAtCtxTime = 0
  private pausedAtSeconds = 0
  private isPlaying = false
  private currentTrack: TrackMeta | null = null

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)()
      this.gainNode = this.ctx.createGain()
      this.gainNode.gain.value = 0.6
      this.gainNode.connect(this.ctx.destination)
    }
    return this.ctx
  }

  async loadTrack(track: TrackMeta): Promise<void> {
    const ctx = this.ensureContext()
    const response = await fetch(track.src)
    if (!response.ok) {
      throw new Error(
        `Could not load audio file at ${track.src}. Make sure the MP3 has been added to /public/audio/.`
      )
    }
    const arrayBuffer = await response.arrayBuffer()
    this.buffer = await ctx.decodeAudioData(arrayBuffer)
    this.currentTrack = track
    this.pausedAtSeconds = 0
  }

  play(): void {
    if (!this.ctx || !this.buffer || !this.gainNode) return
    if (this.ctx.state === 'suspended') void this.ctx.resume()

    this.sourceNode = this.ctx.createBufferSource()
    this.sourceNode.buffer = this.buffer
    this.sourceNode.connect(this.gainNode)
    this.sourceNode.start(0, this.pausedAtSeconds)
    this.startedAtCtxTime = this.ctx.currentTime
    this.isPlaying = true
  }

  pause(): void {
    if (!this.ctx || !this.sourceNode || !this.isPlaying) return
    this.pausedAtSeconds += this.ctx.currentTime - this.startedAtCtxTime
    this.sourceNode.stop()
    this.sourceNode = null
    this.isPlaying = false
  }

  stop(): void {
    if (this.sourceNode) {
      this.sourceNode.stop()
      this.sourceNode = null
    }
    this.isPlaying = false
    this.pausedAtSeconds = 0
  }

  setVolume(volume: number): void {
    if (this.gainNode) this.gainNode.gain.value = Math.max(0, Math.min(1, volume))
  }

  /** Apply a lowpass filter sweep — used by chaos/tension systems
   *  (e.g. Dictator mode, low-lives tension) to muffle the track
   *  without stopping it. cutoffHz of ~20000 = effectively off. */
  setMuffle(cutoffHz: number): void {
    if (!this.ctx || !this.gainNode) return
    // Lazily insert a filter node between gain and destination on first use.
    if (!this.filterNode) {
      this.filterNode = this.ctx.createBiquadFilter()
      this.filterNode.type = 'lowpass'
      this.gainNode.disconnect()
      this.gainNode.connect(this.filterNode)
      this.filterNode.connect(this.ctx.destination)
    }
    this.filterNode.frequency.setTargetAtTime(cutoffHz, this.ctx.currentTime, 0.1)
  }

  private filterNode: BiquadFilterNode | null = null

  getElapsedSeconds(): number {
    if (!this.ctx) return 0
    if (!this.isPlaying) return this.pausedAtSeconds
    return this.pausedAtSeconds + (this.ctx.currentTime - this.startedAtCtxTime)
  }

  getCurrentTrack(): TrackMeta | null {
    return this.currentTrack
  }

  /** Seconds per beat for the loaded track, or null if none loaded. */
  getBeatLength(): number | null {
    if (!this.currentTrack) return null
    return 60 / this.currentTrack.bpm
  }

  /** Which beat number (0-indexed) playback is currently on. */
  getCurrentBeat(): number {
    const beatLength = this.getBeatLength()
    if (!beatLength) return 0
    return Math.floor(this.getElapsedSeconds() / beatLength)
  }

  dispose(): void {
    this.stop()
    this.ctx?.close()
    this.ctx = null
  }
}
