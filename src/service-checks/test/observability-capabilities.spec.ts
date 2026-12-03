import { describe, expect, it } from 'vitest';
import { ConfigService } from '@nestjs/config';
import { ObservabilityCapabilitiesTool } from '../tools/observability-capabilities.tool';

describe('observability capabilities', () => {
  it('reports defaults and missing configuration without network calls', () => {
    const result = new ObservabilityCapabilitiesTool(
      new ConfigService({}),
    ).getCapabilities();
    expect(result.defaults).toEqual({
      logs: 'loki',
      metrics: 'prometheus',
      serviceHealth: 'prometheus',
    });
    expect(result.labels).toEqual({ logs: 'service', metrics: 'service' });
    expect(result.capabilities.logs.loki).toBe(false);
    expect(result.problems).toContain(
      'LOKI_URL is not configured (required by LOGS_PROVIDER)',
    );
  });

  it('reports per-type Grafana readiness and never returns configuration secrets', () => {
    const result = new ObservabilityCapabilitiesTool(
      new ConfigService({
        GRAFANA_URL: 'https://internal.example/private?token=secret',
        GRAFANA_API_KEY: 'secret-key',
        GRAFANA_LOKI_DATASOURCE_UID: 'private-uid',
        LOGS_PROVIDER: 'grafana',
        METRICS_PROVIDER: 'grafana',
        LOKI_SERVICE_LABEL: 'app',
      }),
    ).getCapabilities();
    expect(result.capabilities.logs.grafana).toBe(true);
    expect(result.capabilities.metrics.grafana).toBe(false);
    expect(result.labels.logs).toBe('app');
    expect(result.problems).toContain(
      'GRAFANA_PROMETHEUS_DATASOURCE_UID is not configured (required by METRICS_PROVIDER)',
    );
    expect(JSON.stringify(result)).not.toMatch(
      /internal\.example|secret|private-uid/,
    );
  });

  it('rejects invalid labels and URLs without reflecting their values', () => {
    const result = new ObservabilityCapabilitiesTool(
      new ConfigService({
        PROMETHEUS_URL: 'https://user:password@internal.example',
        PROMETHEUS_SERVICE_LABEL: 'secret label',
        LOGS_PROVIDER: 'secret-provider',
      }),
    ).getCapabilities();
    expect(result.capabilities.metrics.prometheus).toBe(false);
    expect(result.labels.metrics).toBeNull();
    expect(result.defaults.logs).toBeNull();
    expect(result.problems).toHaveLength(3);
    expect(JSON.stringify(result)).not.toMatch(
      /password|internal\.example|secret/,
    );
  });
});
