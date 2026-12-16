// src/lib/api/mainApi.test.ts
import MockAdapter from 'axios-mock-adapter';
import apiClient from './client';
import mainApi from './mainApi';

const mockGetAccessToken = jest.fn<string | null, []>();
const mockClearSession = jest.fn<void, [string]>();

jest.mock('./auth', () => ({
  getAccessToken: () => mockGetAccessToken(),
  clearSession:   (module: string) => mockClearSession(module),
}));

// mainApi is the server preset over the single underlying apiClient — mock that instance.
const mock = new MockAdapter(apiClient);

describe('mainApi (server preset) interceptors', () => {
  afterEach(() => {
    mock.reset();
    mockGetAccessToken.mockReset();
    mockClearSession.mockReset();
    localStorage.clear();
  });

  it('attaches Authorization header when token is present', async () => {
    mockGetAccessToken.mockReturnValue('test-token');
    mock.onGet('/ping').reply(200, { ok: true });

    const res = await mainApi.get('/ping');
    expect(res.config.headers['Authorization']).toBe('Bearer test-token');
  });

  it('does not attach Authorization header when no token', async () => {
    mockGetAccessToken.mockReturnValue(null);
    mock.onGet('/ping').reply(200, { ok: true });

    const res = await mainApi.get('/ping');
    expect(res.config.headers['Authorization']).toBeUndefined();
  });

  it('clears the session on 401 (and attempts a login redirect)', async () => {
    mockGetAccessToken.mockReturnValue(null);
    // jsdom's location is non-configurable and its navigation is a no-op, so the redirect
    // itself isn't observable here — assert the session clear, the meaningful side effect.
    // Default jsdom pathname ('/') resolves to the customer module.
    mock.onGet('/protected').reply(401, { message: 'Unauthorized' });

    await expect(mainApi.get('/protected')).rejects.toThrow();
    expect(mockClearSession).toHaveBeenCalledWith('customer');
  });
});
