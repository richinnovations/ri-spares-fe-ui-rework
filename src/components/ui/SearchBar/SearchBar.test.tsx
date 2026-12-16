import { render, screen } from '@testing-library/react';
import { SearchBar } from './SearchBar';

describe('SearchBar', () => {
  const baseProps = {
    value: '',
    onValueChange: jest.fn(),
  };

  it('renders a search input with the given placeholder', () => {
    render(<SearchBar {...baseProps} placeholder="Find a part…" />);
    expect(screen.getByPlaceholderText('Find a part…')).toBeInTheDocument();
  });

  it('is not marked invalid by default', () => {
    render(<SearchBar {...baseProps} ariaLabel="Search" />);
    expect(screen.getByLabelText('Search')).not.toHaveAttribute('aria-invalid', 'true');
  });

  it('marks the input aria-invalid and styles the shell when invalid', () => {
    render(<SearchBar {...baseProps} ariaLabel="Search" invalid />);
    const input = screen.getByLabelText('Search');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('search').className).toContain('invalid');
  });
});
