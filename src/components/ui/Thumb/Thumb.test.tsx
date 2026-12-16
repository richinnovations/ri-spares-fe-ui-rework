import { fireEvent, render, screen } from '@testing-library/react';
import { Thumb } from './Thumb';

describe('Thumb', () => {
  it('renders the image when src is provided', () => {
    render(<Thumb src="http://localhost:8000/static/images/models/bmw/3-series_160.webp" alt="BMW 3 Series" />);
    const img = screen.getByRole('img', { name: 'BMW 3 Series' });
    expect(img).toBeInTheDocument();
  });

  it('renders the fallback icon when src is null', () => {
    const { container } = render(<Thumb src={null} fallbackIcon="car" />);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(container.querySelector('svg')).toBeInTheDocument();
  });

  it('falls back to the icon when the image fails to load', () => {
    const { container } = render(<Thumb src="http://localhost:8000/broken.webp" alt="broken" />);
    fireEvent.error(screen.getByRole('img', { name: 'broken' }));
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(container.querySelector('svg')).toBeInTheDocument();
  });

  it('applies the explicit size when given', () => {
    const { container } = render(<Thumb src={null} size={64} />);
    const box = container.firstElementChild as HTMLElement;
    expect(box.style.width).toBe('64px');
    expect(box.style.height).toBe('64px');
  });
});
