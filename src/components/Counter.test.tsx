import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Counter } from './Counter';

describe('Counter', () => {
  it('renders the initial value', () => {
    render(<Counter initial={5} />);
    expect(screen.getByTestId('count')).toHaveTextContent('Count: 5');
  });

  it('increments and decrements by the step', async () => {
    const user = userEvent.setup();
    render(<Counter step={2} />);

    await user.click(screen.getByRole('button', { name: 'Increment' }));
    expect(screen.getByTestId('count')).toHaveTextContent('Count: 2');

    await user.click(screen.getByRole('button', { name: 'Decrement' }));
    await user.click(screen.getByRole('button', { name: 'Decrement' }));
    expect(screen.getByTestId('count')).toHaveTextContent('Count: -2');
  });

  it('resets to the initial value', async () => {
    const user = userEvent.setup();
    render(<Counter initial={3} />);

    await user.click(screen.getByRole('button', { name: 'Increment' }));
    await user.click(screen.getByRole('button', { name: 'Reset' }));
    expect(screen.getByTestId('count')).toHaveTextContent('Count: 3');
  });
});
