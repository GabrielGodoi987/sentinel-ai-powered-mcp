import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ObservabilityAdapter, ServiceHealth } from '../observability-adapter';

@Injectable()
export class PrometheusAdapter implements ObservabilityAdapter {
  constructor(private readonly config: ConfigService) {}

  private timeoutMs(): number {
    const value = Number(this.config.get<string>('OBSERVABILITY_TIMEOUT_MS'));
    return Number.isSafeInteger(value) && value > 0 && value <= 2147483647
      ? value
      : 5000;
  }

  async listServices(): Promise<{
    provider: string;
    services: string[];
    error?: string;
  }> {
    const provider = 'prometheus';
    const baseUrl = this.config.get<string>('PROMETHEUS_URL');
    const label = this.config.get<string>(
      'PROMETHEUS_SERVICE_LABEL',
      'service',
    );
    if (!baseUrl)
      return {
        provider,
        services: [],
        error: 'PROMETHEUS_URL is not configured',
      };
    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(label)) {
      return {
        provider,
        services: [],
        error: 'PROMETHEUS_SERVICE_LABEL is invalid',
      };
    }
    try {
      const url = new URL(`${baseUrl.replace(/\/$/, '')}/api/v1/query`);
      if (!['http:', 'https:'].includes(url.protocol))
        throw new Error('Invalid URL protocol');
      url.searchParams.set('query', `up{${label}!=""}`);
      const response = await fetch(url, {
        signal: AbortSignal.timeout(this.timeoutMs()),
      });
      if (!response.ok)
        return {
          provider,
          services: [],
          error: `Prometheus returned HTTP ${response.status}`,
        };
      const body: unknown = await response.json();
      const data = body as {
        status?: string;
        data?: {
          resultType?: string;
          result?: Array<{ metric?: Record<string, unknown> }>;
        };
      };
      if (
        data?.status !== 'success' ||
        data.data?.resultType !== 'vector' ||
        !Array.isArray(data.data.result)
      ) {
        return {
          provider,
          services: [],
          error: 'Invalid response from Prometheus',
        };
      }
      const names = data.data.result.map((sample) => sample?.metric?.[label]);
      if (names.some((name) => typeof name !== 'string' || !name)) {
        return {
          provider,
          services: [],
          error: 'Invalid service labels from Prometheus',
        };
      }
      return { provider, services: [...new Set(names as string[])].sort() };
    } catch {
      return { provider, services: [], error: 'Unable to query Prometheus' };
    }
  }

  async healthCheck(serviceName: string): Promise<ServiceHealth> {
    const result = (
      status: ServiceHealth['status'],
      details: string,
    ): ServiceHealth => ({
      serviceName,
      provider: 'prometheus',
      status,
      details,
    });
    const baseUrl = this.config.get<string>('PROMETHEUS_URL');

    if (!baseUrl) return result('unknown', 'PROMETHEUS_URL is not configured');

    const label = this.config.get<string>(
      'PROMETHEUS_SERVICE_LABEL',
      'service',
    );

    if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(label)) {
      return result('unknown', 'PROMETHEUS_SERVICE_LABEL is invalid');
    }
    try {
      const url = new URL(`${baseUrl.replace(/\/$/, '')}/api/v1/query`);
      if (!['http:', 'https:'].includes(url.protocol))
        throw new Error('Invalid URL protocol');
      url.searchParams.set(
        'query',
        `up{${label}=${JSON.stringify(serviceName)}}`,
      );
      const response = await fetch(url, {
        signal: AbortSignal.timeout(this.timeoutMs()),
      });
      if (!response.ok)
        return result('unknown', `Prometheus returned HTTP ${response.status}`);
      const body: unknown = await response.json();
      const data = body as {
        status?: string;
        data?: { resultType?: string; result?: Array<{ value?: unknown[] }> };
      };
      if (
        data?.status !== 'success' ||
        data.data?.resultType !== 'vector' ||
        !Array.isArray(data.data.result)
      ) {
        return result('unknown', 'Invalid response from Prometheus');
      }
      const samples = data.data.result;
      if (!samples.length)
        return result('unknown', 'No matching Prometheus targets');
      const values = samples.map((sample) => sample?.value?.[1]);
      if (values.some((value) => value !== '0' && value !== '1')) {
        return result('unknown', 'Invalid target status from Prometheus');
      }
      const down = values.filter((value) => value === '0').length;
      return down
        ? result('unhealthy', `${down} of ${values.length} targets are down`)
        : result('healthy', `All ${values.length} targets are up`);
    } catch {
      return result('unknown', 'Unable to query Prometheus');
    }
  }
}
