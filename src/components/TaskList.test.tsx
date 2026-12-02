import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TaskList } from './TaskList';
import type { Task } from '../types';

const tasks: Task[] = [
  { id: 1, title: 'Write tests', done: false },
  { id: 2, title: 'Fix lint', done: true },
];

function setup(list: Task[] = tasks) {
  const handlers = {
    onAdd: vi.fn(),
    onToggle: vi.fn(),
    onRemove: vi.fn(),
  };
  render(<TaskList tasks={list} {...handlers} />);
  return handlers;
}

describe('TaskList', () => {
  it('renders every task', () => {
    setup();
    expect(screen.getByText('Write tests')).toBeInTheDocument();
    expect(screen.getByText('Fix lint')).toBeInTheDocument();
  });

  it('shows an empty state', () => {
    setup([]);
    expect(screen.getByText('No tasks found.')).toBeInTheDocument();
  });

  it('adds a trimmed task and clears the input', async () => {
    const user = userEvent.setup();
    const { onAdd } = setup();

    const input = screen.getByLabelText('New task');
    await user.type(input, '  Deploy  ');
    await user.click(screen.getByRole('button', { name: 'Add' }));

    expect(onAdd).toHaveBeenCalledWith('Deploy');
    expect(input).toHaveValue('');
  });

  it('ignores blank submissions', async () => {
    const user = userEvent.setup();
    const { onAdd } = setup();

    await user.type(screen.getByLabelText('New task'), '   ');
    await user.click(screen.getByRole('button', { name: 'Add' }));

    expect(onAdd).not.toHaveBeenCalled();
  });

  it('toggles and removes tasks', async () => {
    const user = userEvent.setup();
    const { onToggle, onRemove } = setup();

    await user.click(screen.getAllByRole('checkbox')[0]);
    expect(onToggle).toHaveBeenCalledWith(1);

    await user.click(screen.getByRole('button', { name: 'Remove Fix lint' }));
    expect(onRemove).toHaveBeenCalledWith(2);
  });
});
