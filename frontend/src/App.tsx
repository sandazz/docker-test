import { useState, useEffect } from 'react'
import './App.css'

interface Todo {
  id: number
  title: string
  completed: boolean
}

const API_URL = '/api/todos'

function App() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [inputValue, setInputValue] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchTodos()
  }, [])

  const fetchTodos = async () => {
    try {
      const res = await fetch(API_URL)
      if (!res.ok) throw new Error('Failed to fetch')
      const data: Todo[] = await res.json()
      setTodos(data)
    } catch {
      setError('Could not connect to the server. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  const addTodo = async () => {
    const title = inputValue.trim()
    if (!title) return
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title }),
      })
      if (!res.ok) throw new Error('Failed to create')
      const created: Todo = await res.json()
      setTodos(prev => [...prev, created])
      setInputValue('')
    } catch {
      setError('Failed to add todo.')
    }
  }

  const toggleTodo = async (id: number) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'PUT' })
      if (!res.ok) throw new Error('Failed to toggle')
      const updated: Todo = await res.json()
      setTodos(prev => prev.map(t => (t.id === id ? updated : t)))
    } catch {
      setError('Failed to update todo.')
    }
  }

  const deleteTodo = async (id: number) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete')
      setTodos(prev => prev.filter(t => t.id !== id))
    } catch {
      setError('Failed to delete todo.')
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') addTodo()
  }

  const completedCount = todos.filter(t => t.completed).length

  return (
    <div className="app">
      <div className="card">
        <h1 className="title">📝 Todo List</h1>

        {error && (
          <div className="error" onClick={() => setError(null)}>
            {error} <span className="dismiss">✕</span>
          </div>
        )}

        <div className="input-row">
          <input
            className="todo-input"
            type="text"
            placeholder="What needs to be done?"
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button className="btn-add" onClick={addTodo}>
            Add
          </button>
        </div>

        {loading ? (
          <p className="status">Loading...</p>
        ) : todos.length === 0 ? (
          <p className="status">No todos yet. Add one above!</p>
        ) : (
          <>
            <ul className="todo-list">
              {todos.map(todo => (
                <li key={todo.id} className={`todo-item${todo.completed ? ' done' : ''}`}>
                  <input
                    type="checkbox"
                    className="checkbox"
                    checked={todo.completed}
                    onChange={() => toggleTodo(todo.id)}
                  />
                  <span className="todo-title">{todo.title}</span>
                  <button className="btn-delete" onClick={() => deleteTodo(todo.id)}>
                    ✕
                  </button>
                </li>
              ))}
            </ul>
            <p className="summary">
              {completedCount} / {todos.length} completed
            </p>
          </>
        )}
      </div>
    </div>
  )
}

export default App
