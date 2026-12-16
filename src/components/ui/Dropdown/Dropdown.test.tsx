import { render, screen, fireEvent } from '@testing-library/react';
import { Dropdown } from './Dropdown';

const options = [
  { value: 'a', label: 'Alpha' },
  { value: 'b', label: 'Beta' },
];

describe('Dropdown', () => {
  it('shows the selected label, opens, and emits the chosen value', () => {
    const onChange = jest.fn();
    render(<Dropdown options={options} value="a" onChange={onChange} ariaLabel="demo" />);

    const trigger = screen.getByRole('button', { name: 'demo' });
    expect(trigger).toHaveTextContent('Alpha');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    fireEvent.click(trigger);
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Beta' }));
    expect(onChange).toHaveBeenCalledWith('b');
  });
});
