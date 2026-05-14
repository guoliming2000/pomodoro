import { useState } from 'react'
import Timer from './components/Timer'
import Stats from './components/Stats'
import Settings from './components/Settings'
import TitleBar from './components/TitleBar'
import { usePomodoro } from './hooks/usePomodoro'
import './App.css'

export default function App() {
  const [tab, setTab] = useState('timer')
  const pomodoro = usePomodoro()

  return (
    <div className="app" data-mode={pomodoro.mode}>
      <TitleBar mode={pomodoro.mode} />
      <nav className="nav">
        {[['timer', '计时'], ['stats', '统计'], ['settings', '设置']].map(([key, label]) => (
          <button
            key={key}
            className={`nav-btn ${tab === key ? 'active' : ''}`}
            onClick={() => setTab(key)}
          >
            {label}
          </button>
        ))}
      </nav>
      <main className="main-content">
        {tab === 'timer' && <Timer pomodoro={pomodoro} />}
        {tab === 'stats' && <Stats records={pomodoro.records} />}
        {tab === 'settings' && <Settings config={pomodoro.config} onSave={pomodoro.updateConfig} />}
      </main>
    </div>
  )
}
