import { useState, useEffect, useRef, useCallback } from 'react'

const DEFAULT_CONFIG = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  longBreakAfter: 4,
  autoStart: false,
  soundEnabled: true,
}

const MODE_LABELS = {
  focus: '专注',
  shortBreak: '短休息',
  longBreak: '长休息',
}

function loadFromStorage(key, fallback) {
  try {
    const v = localStorage.getItem(key)
    return v ? JSON.parse(v) : fallback
  } catch {
    return fallback
  }
}

export function usePomodoro() {
  const [config, setConfig] = useState(() => loadFromStorage('pomodoro-config', DEFAULT_CONFIG))
  const [mode, setMode] = useState('focus')
  const [timeLeft, setTimeLeft] = useState(config.focusMinutes * 60)
  const [running, setRunning] = useState(false)
  const [pomodoroCount, setPomodoroCount] = useState(0)
  const [records, setRecords] = useState(() => loadFromStorage('pomodoro-records', []))
  const [currentTask, setCurrentTask] = useState('')
  const intervalRef = useRef(null)
  const startTimeRef = useRef(null)

  const getDuration = useCallback((m) => {
    if (m === 'focus') return config.focusMinutes * 60
    if (m === 'shortBreak') return config.shortBreakMinutes * 60
    return config.longBreakMinutes * 60
  }, [config])

  const notify = useCallback((title, body) => {
    if (window.electronAPI) {
      window.electronAPI.notify(title, body)
    } else if (Notification.permission === 'granted') {
      new Notification(title, { body })
    }
  }, [])

  const switchMode = useCallback((newMode, auto = false) => {
    setMode(newMode)
    setTimeLeft(getDuration(newMode))
    setRunning(auto && config.autoStart)
    window.electronAPI?.updateTrayTitle(MODE_LABELS[newMode])
  }, [getDuration, config.autoStart])

  const completeSession = useCallback(() => {
    clearInterval(intervalRef.current)
    setRunning(false)

    if (mode === 'focus') {
      const newCount = pomodoroCount + 1
      setPomodoroCount(newCount)

      const record = {
        id: Date.now(),
        task: currentTask || '专注',
        date: new Date().toISOString(),
        duration: config.focusMinutes,
      }
      const newRecords = [record, ...records].slice(0, 200)
      setRecords(newRecords)
      localStorage.setItem('pomodoro-records', JSON.stringify(newRecords))

      const isLong = newCount % config.longBreakAfter === 0
      notify('专注完成！', `第 ${newCount} 个番茄钟完成，${isLong ? '该长休息了' : '短休息一下'}`)
      switchMode(isLong ? 'longBreak' : 'shortBreak', true)
    } else {
      notify('休息结束！', '准备好开始下一个番茄钟了吗？')
      switchMode('focus', config.autoStart)
    }
  }, [mode, pomodoroCount, currentTask, config, records, notify, switchMode])

  useEffect(() => {
    if (!running) {
      clearInterval(intervalRef.current)
      return
    }

    startTimeRef.current = Date.now()
    intervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          completeSession()
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(intervalRef.current)
  }, [running, completeSession])

  useEffect(() => {
    if (window.electronAPI) {
      const mins = Math.ceil(timeLeft / 60)
      const secs = timeLeft % 60
      window.electronAPI.updateTrayTitle(`${MODE_LABELS[mode]} ${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`)
    }
  }, [timeLeft, mode])

  const start = () => setRunning(true)
  const pause = () => setRunning(false)
  const reset = () => {
    setRunning(false)
    setTimeLeft(getDuration(mode))
  }
  const skip = () => {
    setRunning(false)
    if (mode === 'focus') {
      const newCount = pomodoroCount + 1
      setPomodoroCount(newCount)
      const isLong = newCount % config.longBreakAfter === 0
      switchMode(isLong ? 'longBreak' : 'shortBreak')
    } else {
      switchMode('focus')
    }
  }

  const updateConfig = (newConfig) => {
    const merged = { ...config, ...newConfig }
    setConfig(merged)
    localStorage.setItem('pomodoro-config', JSON.stringify(merged))
    setTimeLeft(getDuration({ ...merged, ...newConfig }[mode] ? getDuration(mode) : merged.focusMinutes * 60))
    setRunning(false)
  }

  const selectMode = (newMode) => {
    setRunning(false)
    setMode(newMode)
    setTimeLeft(getDuration(newMode))
  }

  return {
    mode, timeLeft, running, pomodoroCount,
    records, currentTask, config,
    start, pause, reset, skip,
    selectMode, setCurrentTask, updateConfig,
  }
}
