import { useMemo, useState } from 'react';
import { Counter } from './components/Counter';
import { SearchBox } from './components/SearchBox';
import { TaskList } from './components/TaskList';
import type { Task } from './types';

export function filterTasks(tasks: Task[], query: string): Task[] {
  const q = query.trim().toLowerCase();
  if (!q) return tasks;
  return tasks.filter((t) => t.title.toLowerCase().includes(q));
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([
    { id: 1, title: 'Write CI pipeline', done: false },
    { id: 2, title: 'Add unit tests', done: true },
  ]);
  const [query, setQuery] = useState('');

  const visible = useMemo(() => filterTasks(tasks, query), [tasks, query]);

  const addTask = (title: string) =>
    setTasks((prev) => [...prev, { id: Date.now(), title, done: false }]);

  const toggleTask = (id: number) =>
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    );

  const removeTask = (id: number) =>
    setTasks((prev) => prev.filter((t) => t.id !== id));

  return (
    <main>
      <h1>CI Demo - Task Manager</h1>
      <SearchBox value={query} onChange={setQuery} />
      <TaskList
        tasks={visible}
        onAdd={addTask}
        onToggle={toggleTask}
        onRemove={removeTask}
      />
      <Counter />
    </main>
  );
}
