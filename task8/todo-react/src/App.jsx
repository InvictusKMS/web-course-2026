import { useCallback, useEffect, useMemo, useState } from 'react'
import TodoForm from './components/TodoForm'
import Filters from './components/Filters'
import Stats from './components/Stats'
import TodoList from './components/TodoList'

function App() {
  const [tasks, setTasks] = useState(() => {
    const savedTasks = localStorage.getItem('todo-tasks')

    if (savedTasks) {
      try {
        return JSON.parse(savedTasks)
      } catch {
        return []
      }
    }

    return []
  })

  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('newest')

  useEffect(() => {
    localStorage.setItem('todo-tasks', JSON.stringify(tasks))
  }, [tasks])

  const addTask = useCallback((title, completed) => {
    const newTask = {
      id: Date.now(),
      title: title,
      completed: completed,
      createdAt: Date.now()
    }

    setTasks(prevTasks => [...prevTasks, newTask])
  }, [])

  const toggleTask = useCallback((id) => {
    setTasks(prevTasks =>
      prevTasks.map(task =>
        task.id === id
          ? { ...task, completed: !task.completed }
          : task
      )
    )
  }, [])

  const deleteTask = useCallback((id) => {
    setTasks(prevTasks => prevTasks.filter(task => task.id !== id))
  }, [])

  const visibleTasks = useMemo(() => {
    let result = [...tasks]

    if (filter === 'completed') {
      result = result.filter(task => task.completed)
    } else if (filter === 'active') {
      result = result.filter(task => !task.completed)
    }

    if (sort === 'az') {
      result.sort((a, b) => a.title.localeCompare(b.title, 'ru'))
    } else if (sort === 'za') {
      result.sort((a, b) => b.title.localeCompare(a.title, 'ru'))
    } else if (sort === 'oldest') {
      result.sort((a, b) => a.createdAt - b.createdAt)
    } else {
      result.sort((a, b) => b.createdAt - a.createdAt)
    }

    return result
  }, [tasks, filter, sort])

  return (
    <main className="app">
      <header className="header">
        <p className="subtitle">ПЛАНИРОВЩИК ЗАДАЧ</p>
        <h1>Мой Todo-list</h1>
        <p className="description">
          Записывай задачи, следи за прогрессом и ничего не забывай.
        </p>
      </header>

      <section className="panel">
        <TodoForm onAdd={addTask} />
        <Stats tasks={tasks} />
        <Filters
          filter={filter}
          sort={sort}
          onFilterChange={setFilter}
          onSortChange={setSort}
        />
        <TodoList
          tasks={visibleTasks}
          onToggle={toggleTask}
          onDelete={deleteTask}
        />
      </section>

      <footer>Задачи автоматически сохраняются в браузере</footer>
    </main>
  )
}

export default App
