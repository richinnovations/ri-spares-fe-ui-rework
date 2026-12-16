import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { CustomerLoginForm } from './CustomerLoginForm';
import { loginCustomer } from '@/features/auth/services/authService';

jest.mock('@/features/auth/services/authService');
const mockedLogin = loginCustomer as jest.MockedFunction<typeof loginCustomer>;

const push = jest.fn();
let redirectParam: string | null = null;
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
  useSearchParams: () => ({ get: () => redirectParam }),
}));

const dispatch = jest.fn();
jest.mock('@/store/hooks', () => ({
  useAppDispatch: () => dispatch,
}));

function renderForm() {
  return render(
    <MantineProvider>
      <CustomerLoginForm />
    </MantineProvider>,
  );
}

function fillAndSubmit(email = 'user@example.com', password = 'secret123') {
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: email } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: password } });
  fireEvent.click(screen.getByRole('button', { name: 'Login' }));
}

describe('CustomerLoginForm', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    redirectParam = null;
    localStorage.removeItem('pending_cart_item');
  });

  it('submits credentials and routes home when nothing is pending', async () => {
    mockedLogin.mockResolvedValue({} as Awaited<ReturnType<typeof loginCustomer>>);

    renderForm();
    fillAndSubmit();

    await waitFor(() => expect(push).toHaveBeenCalledWith('/'));
    expect(mockedLogin).toHaveBeenCalledWith({
      email: 'user@example.com',
      password: 'secret123',
    });
  });

  it('routes to /cart when a guest add-to-cart is pending (listener restores it)', async () => {
    mockedLogin.mockResolvedValue({} as Awaited<ReturnType<typeof loginCustomer>>);
    localStorage.setItem('pending_cart_item', JSON.stringify({ id: 'p1' }));

    renderForm();
    fillAndSubmit();

    await waitFor(() => expect(push).toHaveBeenCalledWith('/cart'));
    // The hook announces the login; the store listener owns the actual restore.
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'auth/authLoggedIn' }),
    );
  });

  it('honours a valid ?redirect= target', async () => {
    mockedLogin.mockResolvedValue({} as Awaited<ReturnType<typeof loginCustomer>>);
    redirectParam = '/account';

    renderForm();
    fillAndSubmit();

    await waitFor(() => expect(push).toHaveBeenCalledWith('/account'));
  });

  it('renders a rejection as role="alert" and keeps the user on the page', async () => {
    mockedLogin.mockRejectedValue(new Error('Invalid credentials'));

    renderForm();
    fillAndSubmit();

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid credentials');
    expect(push).not.toHaveBeenCalled();
  });

  it('disables the submit button while the request is pending', async () => {
    let resolveLogin: (v: Awaited<ReturnType<typeof loginCustomer>>) => void;
    mockedLogin.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveLogin = resolve;
        }),
    );

    renderForm();
    fillAndSubmit();

    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Login' })).toBeDisabled(),
    );

    await act(async () => {
      resolveLogin!({} as Awaited<ReturnType<typeof loginCustomer>>);
    });
  });
});
