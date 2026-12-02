import { useState } from 'react';

interface CounterProps {
  initial?: number;
  step?: number;
}

export function Counter({ initial = 0, step = 1 }: CounterProps) {
  const [count, setCount] = useState(initial);

  return (
    <section aria-label="counter">
      <h2>Counter</h2>
      <p data-testid="count">Count: {count}</p>
      <button onClick={() => setCount((c) => c - step)}>Decrement</button>
      <button onClick={() => setCount((c) => c + step)}>Increment</button>
      <button onClick={() => setCount(initial)}>Reset</button>
    </section>
  );
}
