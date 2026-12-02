import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App, { filterTasks } from './App';

describe('filterTasks', () => {
  const tasks = [
    { id: 1, title: 'Write CI', done: false },
    { id: 2, title: 'Ship it', done: false },
  ];

  it('returns everything for an empty query', () => {
    expect(filterTasks(tasks, '  ')).toHaveLength(2);
  });

  it('matches case-insensitively', () => {
    expect(filterTasks(tasks, 'ci')).toEqual([tasks[0]]);
  });
});

describe('App', () => {
  it('filters the list from the search box', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText('Search tasks'), 'unit');

    expect(screen.getByText('Add unit tests')).toBeInTheDocument();
    expect(screen.queryByText('Write CI pipeline')).not.toBeInTheDocument();
  });

  it('adds, toggles and removes a task', async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.type(screen.getByLabelText('New task'), 'Deploy app');
    await user.click(screen.getByRole('button', { name: 'Add' }));
    expect(screen.getByText('Deploy app')).toBeInTheDocument();

    const checkbox = screen.getByRole('checkbox', { name: 'Deploy app' });
    await user.click(checkbox);
    expect(checkbox).toBeChecked();

    await user.click(screen.getByRole('button', { name: 'Remove Deploy app' }));
    expect(screen.queryByText('Deploy app')).not.toBeInTheDocument();
  });
});
