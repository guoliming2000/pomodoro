export default function TitleBar({ mode }) {
  const isElectron = !!window.electronAPI

  return (
    <div className="titlebar">
      <span className="titlebar-title">🍅 番茄钟</span>
      {isElectron && (
        <div className="titlebar-controls">
          <button className="ctrl-btn minimize" onClick={() => window.electronAPI.minimizeWindow()} title="最小化">─</button>
          <button className="ctrl-btn tray" onClick={() => window.electronAPI.minimizeToTray()} title="托盘">⊡</button>
          <button className="ctrl-btn close" onClick={() => window.electronAPI.closeApp()} title="关闭">✕</button>
        </div>
      )}
    </div>
  )
}
