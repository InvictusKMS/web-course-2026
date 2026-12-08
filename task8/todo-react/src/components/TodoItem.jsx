import { memo } from 'react'

function TodoItem({ task, onToggle, onDelete }) {
  return (
    <li className={`todo-item ${task.completed ? 'completed' : ''}`}>
      <label className="task-label">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={() => onToggle(task.id)}
        />
        <span className="custom-checkbox"></span>
        <span className="task-title">{task.title}</span>
      </label>

      <button
        className="delete-button"
        onClick={() => onDelete(task.id)}
        aria-label="Удалить задачу"
        title="Удалить задачу"
      >
        ×
      </button>
    </li>
  )
}

export default memo(TodoItem)
