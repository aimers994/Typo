import type { WordDifficulty } from '../lib/difficulty'

export const WORD_POOLS: Record<WordDifficulty, string[]> = {
  short: [
    'cat', 'sun', 'run', 'sky', 'key', 'red', 'fire', 'wind', 'rain', 'desk',
    'book', 'door', 'wall', 'road', 'game', 'play', 'time', 'life', 'work',
    'love', 'calm', 'bold', 'good', 'kind', 'true', 'easy', 'open', 'near',
    'jump', 'code',
  ],
  medium: [
    'build', 'react', 'speed', 'logic', 'array', 'fetch', 'render', 'state',
    'style', 'cache', 'query', 'token', 'stack', 'queue', 'debug', 'merge',
    'branch', 'commit', 'focus', 'train', 'grind', 'level', 'power', 'scale',
    'client', 'pitch', 'brand', 'local', 'launch', 'growth',
  ],
  long: [
    'debugger', 'async-await', 'middleware', 'refactor', 'dependency',
    'algorithm', 'throughput', 'concurrency', 'optimization', 'architecture',
    'scalability', 'deployment', 'repository', 'abstraction', 'encapsulation',
    'performance', 'accessibility', 'integration',
  ],
}

export function randomWord(difficulty: WordDifficulty): string {
  const pool = WORD_POOLS[difficulty]
  return pool[Math.floor(Math.random() * pool.length)]
}
