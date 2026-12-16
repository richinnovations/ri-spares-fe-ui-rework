import { render, screen } from '@testing-library/react';
import { Navbar } from './Navbar';

// Drive the presentational component with a fixed hook state so the test
// stays free of the Redux store, router, and session wiring.
const mockUseNavbar = {
  isHidden: false,
  isHome: false,
  isLoggedIn: false,
  cartCount: 2,
  garageVehicles: [],
  garageOpen: false,
  toggleGarage: jest.fn(),
  closeGarage: jest.fn(),
  garageRef: { current: null },
  cartHref: '/auth/login?redirect=/cart',
  accountHref: '/auth/login?redirect=/account',
  loginHref: '/auth/login',
};

jest.mock('./useNavbar', () => ({
  useNavbar: () => mockUseNavbar,
}));

describe('Navbar', () => {
  it('renders the logo, garage, account, and cart', () => {
    render(<Navbar />);

    expect(screen.getByAltText('PartLogiQ')).toBeInTheDocument();
    expect(screen.getByText(/My Garage/i)).toBeInTheDocument();
    expect(screen.getByText(/Account/i)).toBeInTheDocument();
    expect(screen.getByLabelText('Cart (2 items)')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('gates cart and account behind login when logged out', () => {
    render(<Navbar />);

    expect(screen.getByLabelText('Cart (2 items)')).toHaveAttribute(
      'href',
      '/auth/login?redirect=/cart',
    );
    expect(screen.getByText(/Account/i).closest('a')).toHaveAttribute(
      'href',
      '/auth/login?redirect=/account',
    );
  });
});
