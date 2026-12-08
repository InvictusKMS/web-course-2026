import { memo, useState } from 'react'

function TodoForm({ onAdd }) {
  const [title, setTitle] = useState('')
  const [completed, setCompleted] = useState('active')

  function handleSubmit(event) {
    event.preventDefault()

    const trimmedTitle = title.trim()

    if (!trimmedTitle) {
      return
    }

    onAdd(trimmedTitle, completed === 'completed')
    setTitle('')
    setCompleted('active')
  }

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <input
        type="text"
        value={title}
        onChange={event => setTitle(event.target.value)}
        placeholder="Например, подготовиться к лабораторной..."
      />

      <div className="form-bottom">
        <select
          value={completed}
          onChange={event => setCompleted(event.target.value)}
          aria-label="Начальный статус задачи"
        >
          <option value="active">Не выполнена</option>
          <option value="completed">Выполнена</option>
        </select>

        <button type="submit" className="add-button">
          Добавить задачу
        </button>
      </div>
    </form>
  )
}

export default memo(TodoForm)
