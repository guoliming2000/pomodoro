function groupByDate(records) {
  const map = {}
  for (const r of records) {
    const date = r.date.slice(0, 10)
    if (!map[date]) map[date] = []
    map[date].push(r)
  }
  return map
}

function getLast7Days() {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    return d.toISOString().slice(0, 10)
  })
}

export default function Stats({ records }) {
  const byDate = groupByDate(records)
  const last7 = getLast7Days()
  const maxCount = Math.max(...last7.map(d => byDate[d]?.length || 0), 1)

  const today = new Date().toISOString().slice(0, 10)
  const todayCount = byDate[today]?.length || 0
  const totalMinutes = (byDate[today] || []).reduce((s, r) => s + (r.duration || 25), 0)
  const totalAll = records.length

  return (
    <div className="stats-page">
      <div className="stats-cards">
        <div className="stat-card">
          <span className="stat-num">{todayCount}</span>
          <span className="stat-desc">今日番茄</span>
        </div>
        <div className="stat-card">
          <span className="stat-num">{totalMinutes}</span>
          <span className="stat-desc">今日专注(分钟)</span>
        </div>
        <div className="stat-card">
          <span className="stat-num">{totalAll}</span>
          <span className="stat-desc">历史总计</span>
        </div>
      </div>

      <h3 className="chart-title">最近 7 天</h3>
      <div className="bar-chart">
        {last7.map(date => {
          const count = byDate[date]?.length || 0
          const height = maxCount > 0 ? Math.max((count / maxCount) * 100, count > 0 ? 8 : 0) : 0
          const isToday = date === today
          return (
            <div key={date} className="bar-col">
              <span className="bar-num">{count || ''}</span>
              <div className="bar-track">
                <div className={`bar-fill ${isToday ? 'today' : ''}`} style={{ height: `${height}%` }} />
              </div>
              <span className="bar-label">{date.slice(5).replace('-', '/')}</span>
            </div>
          )
        })}
      </div>

      <h3 className="chart-title">历史记录</h3>
      <div className="record-list">
        {records.length === 0 && <p className="empty">暂无记录，开始你的第一个番茄钟吧！</p>}
        {Object.entries(groupByDate(records)).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 14).map(([date, recs]) => (
          <div key={date} className="record-group">
            <div className="record-date">{date} · {recs.length} 个番茄</div>
            {recs.slice(0, 5).map(r => (
              <div key={r.id} className="record-item">
                <span className="record-task">{r.task}</span>
                <span className="record-dur">{r.duration} 分钟</span>
              </div>
            ))}
            {recs.length > 5 && <div className="record-more">还有 {recs.length - 5} 条…</div>}
          </div>
        ))}
      </div>
    </div>
  )
}
