import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export type TelemetryRequest = {
  serviceName: string;
  provider?: 'loki' | 'prometheus' | 'grafana';
  query?: string;
  start?: string;
  end?: string;
  limit?: number;
  step?: number;
};

@Injectable()
export class ServiceTelemetryService {
  constructor(private readonly config: ConfigService) {}

  private positiveInteger(key: string, fallback: number): number {
    const value = Number(this.config.get<string>(key));
    return Number.isSafeInteger(value) && value > 0 && value <= 2147483647
      ? value
      : fallback;
  }

  async query(kind: 'logs' | 'metrics', input: TelemetryRequest) {
    const provider =
      input.provider ??
      this.config.get<string>(
        kind === 'logs' ? 'LOGS_PROVIDER' : 'METRICS_PROVIDER',
        kind === 'logs' ? 'loki' : 'prometheus',
      );
    const supported =
      kind === 'logs' ? ['loki', 'grafana'] : ['prometheus', 'grafana'];
    if (!supported.includes(provider))
      return {
        provider,
        error: `Provider ${provider} does not support ${kind} queries`,
      };
    const source =
      provider === 'grafana'
        ? kind === 'logs'
          ? 'loki'
          : 'prometheus'
        : provider;
    const base = this.config.get<string>(`${provider.toUpperCase()}_URL`);
    if (!base)
      return {
        provider,
        error: `Source unavailable: ${provider.toUpperCase()}_URL is not configured; configure it on the server`,
      };
    const label = this.config.get<string>(
      kind === 'logs' ? 'LOKI_SERVICE_LABEL' : 'PROMETHEUS_SERVICE_LABEL',
      'service',
    );
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(label))
      return {
        provider,
        error: `Invalid configuration: ${kind === 'logs' ? 'LOKI_SERVICE_LABEL' : 'PROMETHEUS_SERVICE_LABEL'} must be a valid label name`,
      };
    const end = input.end ? Date.parse(input.end) : Date.now();
    const start = input.start
      ? Date.parse(input.start)
      : end - this.positiveInteger('DEFAULT_QUERY_RANGE_MINUTES', 60) * 60000;
    if (!Number.isFinite(start) || !Number.isFinite(end) || start >= end)
      return { provider, error: 'Invalid time range' };
    try {
      const url = new URL(base);
      if (
        !['http:', 'https:'].includes(url.protocol) ||
        url.username ||
        url.password
      )
        throw new Error('Invalid URL');
      const uid =
        provider === 'grafana'
          ? this.config.get<string>(
              kind === 'logs'
                ? 'GRAFANA_LOKI_DATASOURCE_UID'
                : 'GRAFANA_PROMETHEUS_DATASOURCE_UID',
            )
          : undefined;
      if (provider === 'grafana' && !uid)
        return {
          provider,
          error: `Source unavailable: ${kind === 'logs' ? 'GRAFANA_LOKI_DATASOURCE_UID' : 'GRAFANA_PROMETHEUS_DATASOURCE_UID'} is not configured; configure it on the server`,
        };
      const prefix =
        provider === 'grafana'
          ? `/api/datasources/proxy/uid/${encodeURIComponent(uid!)}`
          : '';
      url.pathname = `${url.pathname.replace(/\/$/, '')}${prefix}${source === 'loki' ? '/loki/api/v1/query_range' : '/api/v1/query_range'}`;
      url.search = '';
      url.searchParams.set(
        'query',
        input.query ||
          (kind === 'logs'
            ? `{${label}=${JSON.stringify(input.serviceName)}}`
            : `up{${label}=${JSON.stringify(input.serviceName)}}`),
      );
      url.searchParams.set(
        'start',
        source === 'loki' ? `${BigInt(start) * 1000000n}` : `${start / 1000}`,
      );
      url.searchParams.set(
        'end',
        source === 'loki' ? `${BigInt(end) * 1000000n}` : `${end / 1000}`,
      );
      if (kind === 'logs')
        url.searchParams.set(
          'limit',
          String(
            Math.min(
              input.limit ?? this.positiveInteger('DEFAULT_LOG_LIMIT', 100),
              this.positiveInteger('MAX_LOG_LIMIT', 1000),
            ),
          ),
        );
      else
        url.searchParams.set(
          'step',
          String(
            input.step ??
              this.positiveInteger('DEFAULT_METRICS_STEP_SECONDS', 60),
          ),
        );
      const key = this.config.get<string>(`${provider.toUpperCase()}_API_KEY`);
      const headers: Record<string, string> = {};
      if (key) headers.Authorization = `Bearer ${key}`;
      const tenant =
        source === 'loki'
          ? this.config.get<string>('LOKI_TENANT_ID')
          : undefined;
      if (tenant) headers['X-Scope-OrgID'] = tenant;
      const response = await fetch(url, {
        headers,
        signal: AbortSignal.timeout(
          this.positiveInteger('OBSERVABILITY_TIMEOUT_MS', 10000),
        ),
      });
      if (!response.ok)
        return { provider, error: `Provider returned HTTP ${response.status}` };
      const body = (await response.json()) as {
        status?: string;
        data?: { resultType?: string; result?: unknown[] };
      };
      if (body.status !== 'success' || !Array.isArray(body.data?.result))
        return { provider, error: 'Invalid response from provider' };
      return {
        provider,
        serviceName: input.serviceName,
        query: url.searchParams.get('query'),
        start: new Date(start).toISOString(),
        end: new Date(end).toISOString(),
        data: body.data,
      };
    } catch {
      return { provider, error: 'Unable to query provider' };
    }
  }
}
