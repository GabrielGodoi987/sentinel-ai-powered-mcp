import { ConfigService } from '@nestjs/config';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PrometheusAdapter } from '../adapters/prometheus.adapter';

const adapter = () =>
  new PrometheusAdapter(
    new ConfigService({ PROMETHEUS_URL: 'http://localhost:9090' }),
  );
const response = (values: string[]) => ({
  ok: true,
  json: async () => ({
    status: 'success',
    data: {
      resultType: 'vector',
      result: values.map((value) => ({ value: [1, value] })),
    },
  }),
});

describe('PrometheusAdapter', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('queries the exact service label and reports all targets up', async () => {
    const fetchMock = vi.fn().mockResolvedValue(response(['1', '1']));
    vi.stubGlobal('fetch', fetchMock);
    expect((await adapter().healthCheck('service"name')).status).toBe(
      'healthy',
    );
    const url = fetchMock.mock.calls[0][0] as URL;
    expect(url.searchParams.get('query')).toBe('up{service="service\\"name"}');
  });

  it('reports unhealthy if any matching target is down', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response(['1', '0'])));
    expect((await adapter().healthCheck('failure-lab')).status).toBe(
      'unhealthy',
    );
  });

  it('reports unknown for missing data and connection errors', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(response([]))
        .mockRejectedValueOnce(new Error('offline')),
    );
    expect((await adapter().healthCheck('missing')).status).toBe('unknown');
    expect((await adapter().healthCheck('missing')).status).toBe('unknown');
  });
});
