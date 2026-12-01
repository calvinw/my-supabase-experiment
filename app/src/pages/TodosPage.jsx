import { useEffect, useState } from 'react'
import Header from '../components/Header.jsx'
import TodoItem from '../components/TodoItem.jsx'
import { listTodos, addTodo, updateTodo, deleteTodo } from '../lib/todos.js'
import { useUser } from '../lib/auth.jsx'

function todosErrorMessage(error) {
  const message = (error?.message ?? '').toLowerCase()

  if (message.includes('row-level security') || message.includes('permission denied')) {
    return "You don't have access to that todo."
  }
  if (message.includes('failed to fetch') || message.includes('network')) {
    return "Couldn't reach the server. Check your internet connection and try again."
  }
  return 'Something went wrong with your todos. Please try again.'
}

export default function TodosPage() {
  const user = useUser()
  const [todos, setTodos] = useState([])
  const [newTitle, setNewTitle] = useState('')
  const [newNotes, setNewNotes] = useState('')
  const [error, setError] = useState('')

  // Load this person's list again whenever the signed-in user changes.
  useEffect(() => {
    let active = true
    setTodos([])
    setError('')

    if (!user) return

    listTodos()
      .then((loaded) => {
        if (active) setTodos(loaded)
      })
      .catch((err) => {
        if (active) setError(todosErrorMessage(err))
      })

    return () => {
      active = false
    }
  }, [user?.id])

  async function handleAdd(e) {
    e.preventDefault()
    const title = newTitle.trim()
    if (!title) return

    setError('')
    try {
      const todo = await addTodo(title, newNotes.trim())
      setTodos((previous) => [...previous, todo])
      setNewTitle('')
      setNewNotes('')
    } catch (err) {
      setError(todosErrorMessage(err))
    }
  }

  async function handleNotesChange(todo, notes) {
    setError('')
    try {
      await updateTodo(todo.id, { notes })
      setTodos((previous) => previous.map((t) => (t.id === todo.id ? { ...t, notes } : t)))
      return true
    } catch (err) {
      setError(todosErrorMessage(err))
      return false
    }
  }

  async function handleToggle(todo) {
    setError('')
    try {
      await updateTodo(todo.id, { done: !todo.done })
      setTodos((previous) =>
        previous.map((t) => (t.id === todo.id ? { ...t, done: !t.done } : t)),
      )
    } catch (err) {
      setError(todosErrorMessage(err))
    }
  }

  async function handleDelete(todo) {
    setError('')
    try {
      await deleteTodo(todo.id)
      setTodos((previous) => previous.filter((t) => t.id !== todo.id))
    } catch (err) {
      setError(todosErrorMessage(err))
    }
  }

  const left = todos.filter((t) => !t.done).length

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8">
      <div className="mx-auto max-w-md">
        <Header />

        <h1 className="mb-6 text-3xl font-bold text-slate-900">My Todos</h1>

        <form onSubmit={handleAdd} className="mb-4 space-y-2">
          <div className="flex gap-2">
            <input
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="What needs doing?"
              className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2 focus:border-indigo-500 focus:outline-none"
            />
            <button className="rounded-lg bg-indigo-600 px-4 py-2 font-medium text-white hover:bg-indigo-700">
              Add
            </button>
          </div>
          <textarea
            value={newNotes}
            onChange={(e) => setNewNotes(e.target.value)}
            placeholder="Notes (optional)"
            rows={2}
            className="w-full resize-y rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm focus:border-indigo-500 focus:outline-none"
          />
        </form>

        {error && (
          <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
        )}

        {todos.length === 0 ? (
          <p className="rounded-lg bg-white px-4 py-8 text-center text-slate-500">
            Nothing to do yet. Add your first todo above.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 rounded-lg bg-white shadow-sm">
            {todos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={handleToggle}
                onDelete={handleDelete}
                onNotesChange={(notes) => handleNotesChange(todo, notes)}
              />
            ))}
          </ul>
        )}

        {todos.length > 0 && (
          <p className="mt-3 text-sm text-slate-500">
            {left} {left === 1 ? 'thing' : 'things'} left to do
          </p>
        )}
      </div>
    </main>
  )
}
