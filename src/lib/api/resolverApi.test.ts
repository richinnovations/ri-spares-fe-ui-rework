// src/lib/api/resolverApi.test.ts
//
// Verifies the third backend target (apresolver) has its own use-case profile: public —
// no x-tenant-id, no Authorization (even when a token exists), and no redirect on 401.

import MockAdapter from 'axios-mock-adapter';
import apiClient from './client';
import { resolverApi } from './client';

const mockGetAccessToken = jest.fn<string | null, []>();
const mockClearSession = jest.fn<void, [string]>();

jest.mock('./auth', () => ({
  getAccessToken: () => mockGetAccessToken(),
  clearSession:   (module: string) => mockClearSession(module),
}));

const mock = new MockAdapter(apiClient);

describe('resolverApi (apresolver preset)', () => {
  afterEach(() => {
    mock.reset();
    mockGetAccessToken.mockReset();
    mockClearSession.mockReset();
  });

  it('sends no tenant header and no Authorization (public), even if a token exists', async () => {
    mockGetAccessToken.mockReturnValue('would-be-token');
    mock.onPost('/vehicles/resolve-by-vin').reply(200, { ktype_id: 123 });

    const res = await resolverApi.post('/vehicles/resolve-by-vin', { vin: 'WVWZZZ...' });

    expect(res.config.headers['x-tenant-id']).toBeUndefined();
    expect(res.config.headers['Authorization']).toBeUndefined();
    expect(res.data).toEqual({ ktype_id: 123 });
  });

  it('does not clear the session or redirect on 401', async () => {
    mockGetAccessToken.mockReturnValue(null);
    mock.onPost('/pipeline/v1/parse').reply(401, { message: 'nope' });

    await expect(resolverApi.post('/pipeline/v1/parse', {})).rejects.toThrow();
    expect(mockClearSession).not.toHaveBeenCalled();
  });
});
