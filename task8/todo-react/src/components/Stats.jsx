import { memo } from 'react'

function Stats({ tasks }) {
  const completedCount = tasks.filter(task => task.completed).length
  const activeCount = tasks.length - completedCount

  return (
    <div className="stats">
      <div className="stat">
        <span className="stat-number">{tasks.length}</span>
        <span className="stat-label">Всего</span>
      </div>
      <div className="stat">
        <span className="stat-number">{activeCount}</span>
        <span className="stat-label">Осталось</span>
      </div>
      <div className="stat">
        <span className="stat-number">{completedCount}</span>
        <span className="stat-label">Выполнено</span>
      </div>
    </div>
  )
}

export default memo(Stats)
