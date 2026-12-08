import { memo } from 'react'

function Filters({ filter, sort, onFilterChange, onSortChange }) {
  return (
    <div className="filters">
      <div className="filter-field">
        <label htmlFor="task-filter">Показать</label>
        <select
          id="task-filter"
          value={filter}
          onChange={event => onFilterChange(event.target.value)}
        >
          <option value="all">Все задачи</option>
          <option value="active">Невыполненные</option>
          <option value="completed">Выполненные</option>
        </select>
      </div>

      <div className="filter-field">
        <label htmlFor="task-sort">Сортировка</label>
        <select
          id="task-sort"
          value={sort}
          onChange={event => onSortChange(event.target.value)}
        >
          <option value="newest">Сначала новые</option>
          <option value="oldest">Сначала старые</option>
          <option value="az">По алфавиту А–Я</option>
          <option value="za">По алфавиту Я–А</option>
        </select>
      </div>
    </div>
  )
}

export default memo(Filters)
