import { ConfigService } from '@nestjs/config';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GrafanaComponentAdapter } from '../adapters/grafana-component.adapter';
import { LokiComponentAdapter } from '../adapters/loki-component.adapter';
import { AlloyComponentAdapter } from '../adapters/alloy-component.adapter';
import { AlertmanagerComponentAdapter } from '../adapters/alertmanager-component.adapter';
import { PrometheusComponentAdapter } from '../adapters/prometheus-component.adapter';

describe('observability component checks', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('uses each component’s health endpoint', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200 });
    vi.stubGlobal('fetch', fetchMock);
    const config = new ConfigService({
      GRAFANA_URL: 'http://example.test',
      LOKI_URL: 'http://example.test',
      ALLOY_URL: 'http://example.test',
      ALERTMANAGER_URL: 'http://example.test',
      PROMETHEUS_URL: 'http://example.test',
    });
    const adapters = [
      new GrafanaComponentAdapter(config),
      new LokiComponentAdapter(config),
      new AlloyComponentAdapter(config),
      new AlertmanagerComponentAdapter(config),
      new PrometheusComponentAdapter(config),
    ];
    expect(
      (await Promise.all(adapters.map((a) => a.check()))).every(
        (r) => r.status === 'healthy',
      ),
    ).toBe(true);
    expect(fetchMock.mock.calls.map(([url]) => (url as URL).pathname)).toEqual([
      '/api/health',
      '/ready',
      '/-/ready',
      '/-/ready',
      '/-/ready',
    ]);
  });
  it('distinguishes not ready, missing configuration and inaccessible endpoints', async () => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockResolvedValueOnce({ ok: false, status: 503 })
        .mockRejectedValueOnce(new Error('offline')),
    );
    const adapter = new LokiComponentAdapter(
      new ConfigService({ LOKI_URL: 'http://example.test' }),
    );
    expect((await adapter.check()).status).toBe('unhealthy');
    expect((await adapter.check()).status).toBe('unknown');
    expect(
      (await new LokiComponentAdapter(new ConfigService()).check()).status,
    ).toBe('unknown');
  });
});
