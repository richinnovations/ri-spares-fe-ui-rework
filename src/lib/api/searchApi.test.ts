// src/lib/api/searchApi.test.ts
import MockAdapter from 'axios-mock-adapter';
import apiClient from './client';
import searchApi from './searchApi';

const mockGetAccessToken = jest.fn<string | null, []>();

jest.mock('./auth', () => ({
  getAccessToken: () => mockGetAccessToken(),
  clearSession: () => undefined,
}));

// searchApi routes through the single underlying apiClient — mock that instance.
const mock = new MockAdapter(apiClient);

describe('searchApi interceptors', () => {
  afterEach(() => {
    mock.reset();
    mockGetAccessToken.mockReset();
  });

  it('always attaches x-tenant-id header', async () => {
    mock.onPost('/search/suggest').reply(200, {});
    const res = await searchApi.post('/search/suggest', { text: 'brake' });
    expect(res.config.headers['x-tenant-id']).toBeDefined();
  });

  it('attaches Authorization header when token present', async () => {
    mockGetAccessToken.mockReturnValue('user-tok');
    mock.onPost('/search/search').reply(200, {});
    const res = await searchApi.post('/search/search', {});
    expect(res.config.headers['Authorization']).toBe('Bearer user-tok');
  });

  it('does not redirect on 401 (guest search must still work)', async () => {
    mockGetAccessToken.mockReturnValue(null);
    const hrefBefore = window.location.href;
    mock.onPost('/search/search').reply(401, {});

    await expect(searchApi.post('/search/search', {})).rejects.toThrow();
    // searchApi must not navigate — href unchanged
    expect(window.location.href).toBe(hrefBefore);
  });
});
