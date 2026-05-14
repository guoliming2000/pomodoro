import { useEffect } from 'react'

const MODE_CONFIG = {
  focus:      { label: '专注',   color: '#e74c3c' },
  shortBreak: { label: '短休息', color: '#2ecc71' },
  longBreak:  { label: '长休息', color: '#3498db' },
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

function Ring({ timeLeft, totalTime, mode }) {
  const R = 90
  const circumference = 2 * Math.PI * R
  const progress = totalTime > 0 ? timeLeft / totalTime : 1
  const dashoffset = circumference * (1 - progress)
  const color = MODE_CONFIG[mode]?.color || '#e74c3c'

  return (
    <svg className="ring" viewBox="0 0 220 220" width="220" height="220">
      <circle cx="110" cy="110" r={R} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="10" />
      <circle
        cx="110" cy="110" r={R}
        fill="none"
        stroke={color}
        strokeWidth="10"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={dashoffset}
        transform="rotate(-90 110 110)"
        style={{ transition: 'stroke-dashoffset 0.8s ease, stroke 0.3s' }}
      />
    </svg>
  )
}

export default function Timer({ pomodoro }) {
  const { mode, timeLeft, running, pomodoroCount, currentTask, config, start, pause, reset, skip, selectMode, setCurrentTask } = pomodoro

  const totalTime = mode === 'focus' ? config.focusMinutes * 60
    : mode === 'shortBreak' ? config.shortBreakMinutes * 60
    : config.longBreakMinutes * 60

  useEffect(() => {
    document.title = `${formatTime(timeLeft)} - ${MODE_CONFIG[mode].label}`
  }, [timeLeft, mode])

  return (
    <div className="timer-page">
      <div className="mode-tabs">
        {Object.entries(MODE_CONFIG).map(([key, { label }]) => (
          <button
            key={key}
            className={`mode-tab ${mode === key ? 'active' : ''}`}
            onClick={() => selectMode(key)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="ring-container">
        <Ring timeLeft={timeLeft} totalTime={totalTime} mode={mode} />
        <div className="time-display">
          <span className="time-text">{formatTime(timeLeft)}</span>
          <span className="mode-label">{MODE_CONFIG[mode].label}</span>
        </div>
      </div>

      <input
        className="task-input"
        placeholder="正在做什么？（可选）"
        value={currentTask}
        onChange={e => setCurrentTask(e.target.value)}
        maxLength={50}
      />

      <div className="controls">
        <button className="ctrl-round" onClick={reset} title="重置">↺</button>
        <button className="btn-main" onClick={running ? pause : start}>
          {running ? '暂停' : '开始'}
        </button>
        <button className="ctrl-round" onClick={skip} title="跳过">⏭</button>
      </div>

      <div className="pomodoro-dots">
        {Array.from({ length: config.longBreakAfter }).map((_, i) => (
          <span key={i} className={`dot ${i < (pomodoroCount % config.longBreakAfter || (pomodoroCount > 0 && pomodoroCount % config.longBreakAfter === 0 ? config.longBreakAfter : 0)) ? 'filled' : ''}`} />
        ))}
      </div>

      <p className="session-count">今日已完成 <strong>{pomodoroCount}</strong> 个番茄钟</p>
    </div>
  )
}
