import { afterEach, describe, expect, it, vi } from 'vitest';
import { ConfigService } from '@nestjs/config';
import { ServiceTelemetryService } from '../services/service-telemetry.service';

afterEach(() => vi.restoreAllMocks());
describe('service telemetry', () => {
  it('queries Loki with an escaped service selector and bearer token', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(
        JSON.stringify({
          status: 'success',
          data: { resultType: 'streams', result: [] },
        }),
        { status: 200 },
      ),
    );
    const service = new ServiceTelemetryService(
      new ConfigService({
        LOKI_URL: 'http://localhost:3100',
        LOKI_API_KEY: 'secret',
      }),
    );
    const result = await service.query('logs', {
      serviceName: 'a"b',
      start: '2026-01-01T00:00:00Z',
      end: '2026-01-01T01:00:00Z',
    });
    expect(result.data?.result).toEqual([]);
    const [url, options] = fetchMock.mock.calls[0];
    expect((url as URL).searchParams.get('query')).toBe('{service="a\\"b"}');
    expect((options?.headers as Record<string, string>).Authorization).toBe(
      'Bearer secret',
    );
  });
  it('routes Grafana metrics through the configured datasource', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(
        new Response(
          JSON.stringify({ status: 'success', data: { result: [] } }),
          { status: 200 },
        ),
      );
    const service = new ServiceTelemetryService(
      new ConfigService({
        GRAFANA_URL: 'http://localhost:3000',
        GRAFANA_PROMETHEUS_DATASOURCE_UID: 'prom',
      }),
    );
    await service.query('metrics', {
      serviceName: 'api',
      provider: 'grafana',
      query: 'rate(requests_total[5m])',
    });
    const url = fetchMock.mock.calls[0][0] as URL;
    expect(url.pathname).toBe(
      '/api/datasources/proxy/uid/prom/api/v1/query_range',
    );
    expect(url.searchParams.get('query')).toBe('rate(requests_total[5m])');
  });
  it('applies configured query defaults and caps log limits', async () => {
    const fetchMock = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(
        new Response(
          JSON.stringify({ status: 'success', data: { result: [] } }),
        ),
      );
    const service = new ServiceTelemetryService(
      new ConfigService({
        LOKI_URL: 'http://localhost:3100',
        PROMETHEUS_URL: 'http://localhost:9090',
        DEFAULT_QUERY_RANGE_MINUTES: '30',
        DEFAULT_LOG_LIMIT: '40',
        MAX_LOG_LIMIT: '50',
        DEFAULT_METRICS_STEP_SECONDS: '15',
      }),
    );
    const end = '2026-01-01T01:00:00Z';
    await service.query('logs', { serviceName: 'api', end });
    await service.query('logs', { serviceName: 'api', end, limit: 100 });
    await service.query('metrics', { serviceName: 'api', end });
    const urls = fetchMock.mock.calls.map(([url]) => url as URL);
    expect(urls[0].searchParams.get('limit')).toBe('40');
    expect(urls[1].searchParams.get('limit')).toBe('50');
    expect(urls[2].searchParams.get('step')).toBe('15');
    expect(
      Number(urls[2].searchParams.get('end')) -
        Number(urls[2].searchParams.get('start')),
    ).toBe(1800);
  });
  it('reports invalid ranges without making a request', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch');
    const service = new ServiceTelemetryService(
      new ConfigService({ PROMETHEUS_URL: 'http://localhost:9090' }),
    );
    expect(
      await service.query('metrics', { serviceName: 'api', start: 'bad' }),
    ).toMatchObject({ error: 'Invalid time range' });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('optional telemetry configuration', () => {
  it('reports the missing endpoint when the source is called', async () => {
    const service = new ServiceTelemetryService(new ConfigService({}));
    expect(await service.query('logs', { serviceName: 'api' })).toMatchObject({
      provider: 'loki',
      error: expect.stringContaining('LOKI_URL is not configured'),
    });
  });

  it('identifies the missing Grafana datasource setting without exposing configuration values', async () => {
    const service = new ServiceTelemetryService(
      new ConfigService({
        GRAFANA_URL: 'https://private.example',
        GRAFANA_API_KEY: 'secret',
      }),
    );
    const result = await service.query('metrics', {
      serviceName: 'api',
      provider: 'grafana',
    });
    expect(result.error).toContain(
      'GRAFANA_PROMETHEUS_DATASOURCE_UID is not configured',
    );
    expect(JSON.stringify(result)).not.toMatch(/private\.example|secret/);
  });
});
