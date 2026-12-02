import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SearchBox } from './SearchBox';

describe('SearchBox', () => {
  it('shows the current value', () => {
    render(<SearchBox value="abc" onChange={() => {}} />);
    expect(screen.getByLabelText('Search tasks')).toHaveValue('abc');
  });

  it('calls onChange as the user types', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<SearchBox value="" onChange={onChange} />);

    await user.type(screen.getByLabelText('Search tasks'), 'hi');

    expect(onChange).toHaveBeenCalledTimes(2);
    expect(onChange).toHaveBeenLastCalledWith('i');
  });
});
