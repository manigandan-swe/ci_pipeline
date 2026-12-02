import { useState, type FormEvent } from 'react';
import type { Task } from '../types';

interface TaskListProps {
  tasks: Task[];
  onAdd: (title: string) => void;
  onToggle: (id: number) => void;
  onRemove: (id: number) => void;
}

export function TaskList({ tasks, onAdd, onToggle, onRemove }: TaskListProps) {
  const [draft, setDraft] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const title = draft.trim();
    if (!title) return;
    onAdd(title);
    setDraft('');
  };

  return (
    <section aria-label="tasks">
      <h2>Tasks</h2>
      <form onSubmit={handleSubmit}>
        <input
          aria-label="New task"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
        />
        <button type="submit">Add</button>
      </form>

      {tasks.length === 0 ? (
        <p>No tasks found.</p>
      ) : (
        <ul>
          {tasks.map((task) => (
            <li key={task.id}>
              <label>
                <input
                  type="checkbox"
                  checked={task.done}
                  onChange={() => onToggle(task.id)}
                />
                <span
                  style={{
                    textDecoration: task.done ? 'line-through' : 'none',
                  }}
                >
                  {task.title}
                </span>
              </label>
              <button
                aria-label={`Remove ${task.title}`}
                onClick={() => onRemove(task.id)}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
