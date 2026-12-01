import { useState } from 'react'

export default function TodoItem({ todo, onToggle, onDelete, onNotesChange }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(todo.notes ?? '')
  const [saving, setSaving] = useState(false)

  function startEditing() {
    setDraft(todo.notes ?? '')
    setEditing(true)
  }

  async function save() {
    setSaving(true)
    const saved = await onNotesChange(draft.trim())
    setSaving(false)
    if (saved) setEditing(false)
  }

  return (
    <li className="flex items-start gap-3 px-4 py-3">
      <input
        type="checkbox"
        checked={todo.done}
        onChange={() => onToggle(todo)}
        className="mt-1 size-5 accent-indigo-600"
      />
      <div className="min-w-0 flex-1">
        <p className={`${todo.done ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
          {todo.title}
        </p>

        {editing ? (
          <div className="mt-2">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Add a note…"
              rows={3}
              autoFocus
              className="w-full resize-y rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
            <div className="mt-1 flex gap-3">
              <button
                onClick={save}
                disabled={saving}
                className="text-sm font-medium text-indigo-600 hover:text-indigo-800 disabled:opacity-60"
              >
                {saving ? 'Saving…' : 'Save note'}
              </button>
              <button
                onClick={() => setEditing(false)}
                className="text-sm text-slate-500 hover:text-slate-700"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            {todo.notes ? (
              <p
                className={`mt-1 whitespace-pre-line text-sm ${
                  todo.done ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                {todo.notes}
              </p>
            ) : null}
            <button
              onClick={startEditing}
              className="mt-1 text-xs text-slate-400 hover:text-indigo-600"
            >
              {todo.notes ? 'Edit note' : 'Add note'}
            </button>
          </>
        )}
      </div>
      <button
        onClick={() => onDelete(todo)}
        className="text-sm text-slate-400 hover:text-red-600"
        aria-label={`Delete ${todo.title}`}
      >
        Delete
      </button>
    </li>
  )
}
