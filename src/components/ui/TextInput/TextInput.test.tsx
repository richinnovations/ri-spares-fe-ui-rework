import { fireEvent, render, screen } from '@testing-library/react';
import { TextInput } from './TextInput';

describe('TextInput', () => {
  it('associates the label with the input', () => {
    render(<TextInput label="Email address" />);
    expect(screen.getByLabelText('Email address')).toBeInTheDocument();
  });

  it('renders the error with aria wiring', () => {
    render(<TextInput label="Email" error="Email is required" />);
    const input = screen.getByLabelText('Email');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByText('Email is required').id).toBe(input.getAttribute('aria-describedby'));
  });

  it('shows the hint only when there is no error', () => {
    const { rerender } = render(<TextInput label="VIN" hint="17 characters" />);
    expect(screen.getByText('17 characters')).toBeInTheDocument();
    rerender(<TextInput label="VIN" hint="17 characters" error="Invalid VIN" />);
    expect(screen.queryByText('17 characters')).not.toBeInTheDocument();
    expect(screen.getByText('Invalid VIN')).toBeInTheDocument();
  });

  it('propagates typing', () => {
    const onChange = jest.fn();
    render(<TextInput label="Name" onChange={onChange} />);
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Bosch' } });
    expect(onChange).toHaveBeenCalled();
  });
});
