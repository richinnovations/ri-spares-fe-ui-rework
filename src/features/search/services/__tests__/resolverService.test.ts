import MockAdapter from 'axios-mock-adapter';
import apiClient from '@/lib/api/client';
import { resolverService } from '../resolverService';

jest.mock('@/lib/api/auth', () => ({
  getAccessToken: () => null,
  clearSession: () => undefined,
}));

// resolverService routes through the single underlying apiClient (resolver preset).
const mock = new MockAdapter(apiClient);

describe('resolverService', () => {
  afterEach(() => mock.reset());

  it('parseQuery posts the query to /parse-query and returns the result', async () => {
    mock.onPost('/parse-query').reply(200, {
      status: 'SELECT_VARIANT',
      candidates: [{ variant_display: '2.0 TDI', ktype_id: 123 }],
    });

    const res = await resolverService.parseQuery('toyota corolla 2018');
    expect(mock.history.post[0].url).toBe('/parse-query');
    expect(JSON.parse(mock.history.post[0].data)).toEqual({ query: 'toyota corolla 2018' });
    expect(res.status).toBe('SELECT_VARIANT');
  });

  it('resolveByVin posts the vin and returns the selector response', async () => {
    mock.onPost('/pipeline/v1/ui/vehicles/resolve-by-vin').reply(200, {
      status: 'completed',
      result: { suggestions: [{ label: 'HYUNDAI | Sonata | 2017' }] },
    });

    const res = await resolverService.resolveByVin('KMHE341EBHA000000');
    expect(JSON.parse(mock.history.post[0].data)).toEqual({ vin: 'KMHE341EBHA000000' });
    expect(res.result?.suggestions?.[0].label).toContain('HYUNDAI');
  });

  it('searchPartNumber posts the part number and returns matches', async () => {
    mock.onPost('/pipeline/v1/ui/partnumber-search').reply(200, {
      status: 'completed',
      parts: [{ partNumber: '1004430', brandName: 'BOSCH' }],
    });

    const res = await resolverService.searchPartNumber('1004430');
    expect(JSON.parse(mock.history.post[0].data)).toEqual({ partNumber: '1004430' });
    expect(res.parts?.[0].partNumber).toBe('1004430');
  });
});
