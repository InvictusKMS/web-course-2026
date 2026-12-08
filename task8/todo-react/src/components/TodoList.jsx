import { memo } from 'react'
import TodoItem from './TodoItem'

function TodoList({ tasks, onToggle, onDelete }) {
  if (tasks.length === 0) {
    return (
      <div className="empty">
        <div className="empty-icon">✓</div>
        <p>Задач пока нет</p>
        <span>Добавь новую задачу или измени фильтр</span>
      </div>
    )
  }

  return (
    <ul className="todo-list">
      {tasks.map(task => (
        <TodoItem
          key={task.id}
          task={task}
          onToggle={onToggle}
          onDelete={onDelete}
        />
      ))}
    </ul>
  )
}

export default memo(TodoList)
