import { ClassicGame } from './components/ClassicGame'
import './styles/theme.css'
import './styles/components.css'

export default function App() {
  return (
    <div style={{ maxWidth: 920, margin: '0 auto', padding: '40px 24px' }}>
      <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28, marginBottom: 4 }}>Typo</h1>
      <p style={{ color: 'var(--ink-700)', marginTop: 0, marginBottom: 36 }}>Classic</p>
      <ClassicGame />
    </div>
  )
}
