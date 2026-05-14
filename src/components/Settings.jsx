import { useState } from 'react'

export default function Settings({ config, onSave }) {
  const [form, setForm] = useState({ ...config })
  const [saved, setSaved] = useState(false)

  const set = (key, value) => setForm(f => ({ ...f, [key]: value }))

  const handleSave = () => {
    onSave(form)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="settings-page">
      <h3 className="settings-title">时间设置（分钟）</h3>

      <div className="settings-group">
        <label className="settings-label">
          <span>专注时长</span>
          <div className="number-input">
            <button onClick={() => set('focusMinutes', Math.max(1, form.focusMinutes - 1))}>-</button>
            <input type="number" min="1" max="120" value={form.focusMinutes}
              onChange={e => set('focusMinutes', parseInt(e.target.value) || 1)} />
            <button onClick={() => set('focusMinutes', Math.min(120, form.focusMinutes + 1))}>+</button>
          </div>
        </label>

        <label className="settings-label">
          <span>短休息时长</span>
          <div className="number-input">
            <button onClick={() => set('shortBreakMinutes', Math.max(1, form.shortBreakMinutes - 1))}>-</button>
            <input type="number" min="1" max="60" value={form.shortBreakMinutes}
              onChange={e => set('shortBreakMinutes', parseInt(e.target.value) || 1)} />
            <button onClick={() => set('shortBreakMinutes', Math.min(60, form.shortBreakMinutes + 1))}>+</button>
          </div>
        </label>

        <label className="settings-label">
          <span>长休息时长</span>
          <div className="number-input">
            <button onClick={() => set('longBreakMinutes', Math.max(1, form.longBreakMinutes - 1))}>-</button>
            <input type="number" min="1" max="60" value={form.longBreakMinutes}
              onChange={e => set('longBreakMinutes', parseInt(e.target.value) || 1)} />
            <button onClick={() => set('longBreakMinutes', Math.min(60, form.longBreakMinutes + 1))}>+</button>
          </div>
        </label>

        <label className="settings-label">
          <span>长休息间隔（番茄数）</span>
          <div className="number-input">
            <button onClick={() => set('longBreakAfter', Math.max(2, form.longBreakAfter - 1))}>-</button>
            <input type="number" min="2" max="10" value={form.longBreakAfter}
              onChange={e => set('longBreakAfter', parseInt(e.target.value) || 4)} />
            <button onClick={() => set('longBreakAfter', Math.min(10, form.longBreakAfter + 1))}>+</button>
          </div>
        </label>
      </div>

      <h3 className="settings-title">行为设置</h3>
      <div className="settings-group">
        <label className="settings-toggle">
          <span>自动开始下一阶段</span>
          <div className={`toggle ${form.autoStart ? 'on' : ''}`} onClick={() => set('autoStart', !form.autoStart)}>
            <div className="toggle-knob" />
          </div>
        </label>
      </div>

      <button className={`btn-save ${saved ? 'saved' : ''}`} onClick={handleSave}>
        {saved ? '已保存 ✓' : '保存设置'}
      </button>
    </div>
  )
}
