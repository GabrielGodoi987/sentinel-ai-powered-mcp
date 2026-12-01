import { ConfigService } from '@nestjs/config';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { PrometheusAdapter } from '../adapters/prometheus.adapter';

const adapter = () =>
  new PrometheusAdapter(
    new ConfigService({ PROMETHEUS_URL: 'http://localhost:9090' }),
  );
const response = (values: string[]) => ({
  ok: true,
  json: () => ({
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

describe('Prometheus service discovery', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('lists distinct sorted service labels, including down targets', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => ({
        status: 'success',
        data: {
          resultType: 'vector',
          result: [
            { metric: { service: 'beta' }, value: [1, '0'] },
            { metric: { service: 'alpha' }, value: [1, '1'] },
            { metric: { service: 'beta' }, value: [1, '1'] },
          ],
        },
      }),
    });
    vi.stubGlobal('fetch', fetchMock);
    expect(await adapter().listServices()).toEqual({
      provider: 'prometheus',
      services: ['alpha', 'beta'],
    });
    expect((fetchMock.mock.calls[0][0] as URL).searchParams.get('query')).toBe(
      'up{service!=""}',
    );
  });

  it('distinguishes no services from a failed request', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce({
          ok: true,
          json: () => ({
            status: 'success',
            data: { resultType: 'vector', result: [] },
          }),
        })
        .mockRejectedValueOnce(new Error('offline')),
    );
    expect(await adapter().listServices()).toEqual({
      provider: 'prometheus',
      services: [],
    });
    expect(await adapter().listServices()).toEqual({
      provider: 'prometheus',
      services: [],
      error: 'Unable to query Prometheus',
    });
  });

  it('uses a configured label and rejects invalid labels', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => ({
        status: 'success',
        data: { resultType: 'vector', result: [{ metric: { job: 'lab' } }] },
      }),
    });
    vi.stubGlobal('fetch', fetchMock);
    const custom = new PrometheusAdapter(
      new ConfigService({
        PROMETHEUS_URL: 'http://localhost:9090',
        PROMETHEUS_SERVICE_LABEL: 'job',
      }),
    );
    expect((await custom.listServices()).services).toEqual(['lab']);
    expect((fetchMock.mock.calls[0][0] as URL).searchParams.get('query')).toBe(
      'up{job!=""}',
    );
    const invalid = new PrometheusAdapter(
      new ConfigService({
        PROMETHEUS_URL: 'http://localhost:9090',
        PROMETHEUS_SERVICE_LABEL: 'bad-label',
      }),
    );
    expect((await invalid.listServices()).error).toBe(
      'PROMETHEUS_SERVICE_LABEL is invalid',
    );
  });
});

describe('Prometheus process resource usage', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('queries CPU and memory using an escaped configured service label', async () => {
    const fetchMock = vi.fn().mockResolvedValue(response(['1.25']));
    vi.stubGlobal('fetch', fetchMock);
    const result = await adapter().getSourceUsage({ serviceName: 'api"test' });
    expect(result.cpu).toMatchObject({
      unit: 'cores',
      samples: [{ value: [1, '1.25'] }],
    });
    expect(result.memory).toMatchObject({
      unit: 'bytes',
      samples: [{ value: [1, '1.25'] }],
    });
    expect(
      fetchMock.mock.calls.map(([url]) =>
        (url as URL).searchParams.get('query'),
      ),
    ).toEqual([
      'rate(process_cpu_seconds_total{service="api\\"test"}[5m])',
      'process_resident_memory_bytes{service="api\\"test"}',
    ]);
  });

  it('preserves empty samples and reports failures separately', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce(response([]))
        .mockRejectedValueOnce(new Error('offline')),
    );
    const result = await adapter().getSourceUsage({ serviceName: 'lab' });
    expect(result.cpu).toEqual({ unit: 'cores', samples: [] });
    expect(result.memory).toEqual({
      unit: 'bytes',
      error: 'Unable to query Prometheus',
    });
  });
});
