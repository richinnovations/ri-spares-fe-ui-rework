import { render, screen } from '@testing-library/react';
import { VinPlateHint } from './VinPlateHint';

describe('VinPlateHint', () => {
  it('shows typed characters uppercased plus the live counter', () => {
    render(<VinPlateHint value="wba3b" />);
    expect(screen.getByText('5/17')).toBeInTheDocument();
    // Group 1 fully typed: WBA
    expect(screen.getByText('W')).toBeInTheDocument();
    expect(screen.getByText('A')).toBeInTheDocument();
  });

  it('exposes progress to assistive tech', () => {
    render(<VinPlateHint value="wba3b" />);
    expect(screen.getByLabelText('VIN format: 5 of 17 characters entered')).toBeInTheDocument();
  });

  it('renders ghost placeholders for untyped positions', () => {
    const { container } = render(<VinPlateHint value="wba3b" />);
    // 17 - 5 = 12 ghost cells
    expect(container.querySelectorAll('[data-ghost="true"]')).toHaveLength(12);
  });

  it('flags overflow past 17 characters', () => {
    render(<VinPlateHint value="WBA3B1C51EK1326931" />);
    const counter = screen.getByText('18/17');
    expect(counter.className).toContain('over');
  });
});
