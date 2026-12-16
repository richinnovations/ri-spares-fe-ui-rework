import { render, screen, fireEvent } from '@testing-library/react';
import { Select } from './Select';

describe('Select', () => {
  it('renders options, reflects the value, and emits onChange', () => {
    const onChange = jest.fn();
    render(
      <Select
        options={[
          { value: 'a', label: 'Alpha' },
          { value: 'b', label: 'Beta' },
        ]}
        value="a"
        onChange={onChange}
        ariaLabel="demo"
      />,
    );

    const select = screen.getByLabelText('demo') as HTMLSelectElement;
    expect(select.value).toBe('a');
    expect(screen.getByRole('option', { name: 'Alpha' })).toBeInTheDocument();

    fireEvent.change(select, { target: { value: 'b' } });
    expect(onChange).toHaveBeenCalledWith('b');
  });
});
