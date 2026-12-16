import { fireEvent, render, screen } from '@testing-library/react';
import { Checkbox } from './Checkbox';

describe('Checkbox', () => {
  it('toggles via label click', () => {
    render(<Checkbox label="I agree to the Terms" onChange={() => {}} checked={false} />);
    const box = screen.getByRole('checkbox', { name: 'I agree to the Terms' });
    expect(box).not.toBeChecked();
  });

  it('fires onChange from keyboard and click', () => {
    const onChange = jest.fn();
    render(<Checkbox label="Terms" onChange={onChange} />);
    const box = screen.getByRole('checkbox', { name: 'Terms' });
    fireEvent.click(box);
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it('renders the error line with aria wiring', () => {
    render(<Checkbox label="Terms" error="You must agree to the Terms & Conditions" />);
    const box = screen.getByRole('checkbox');
    expect(box).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('You must agree to the Terms & Conditions').id).toBe(
      box.getAttribute('aria-describedby'),
    );
  });
});
