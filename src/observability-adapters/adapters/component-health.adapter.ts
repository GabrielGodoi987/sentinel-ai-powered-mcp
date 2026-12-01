import { ConfigService } from '@nestjs/config';

export type ObservabilityComponent =
  'prometheus' | 'grafana' | 'loki' | 'alloy' | 'alertmanager';

export interface ComponentHealth {
  component: ObservabilityComponent;
  status: 'healthy' | 'unhealthy' | 'unknown';
  details: string;
}

export abstract class ComponentHealthAdapter {
  protected constructor(
    protected readonly config: ConfigService,
    private readonly component: ObservabilityComponent,
    private readonly configKey: string,
    private readonly path: string,
  ) {}

  private timeoutMs(): number {
    const value = Number(this.config.get<string>('OBSERVABILITY_TIMEOUT_MS'));
    return Number.isSafeInteger(value) && value > 0 && value <= 2147483647
      ? value
      : 5000;
  }

  async check(): Promise<ComponentHealth> {
    const result = (status: ComponentHealth['status'], details: string) => ({
      component: this.component,
      status,
      details,
    });

    const baseUrl = this.config.get<string>(this.configKey);

    if (!baseUrl)
      return result('unknown', `${this.configKey} is not configured`);

    try {
      const url = new URL(`${baseUrl.replace(/\/$/, '')}${this.path}`);

      if (!['http:', 'https:'].includes(url.protocol))
        throw new Error('Invalid protocol');

      const response = await fetch(url, {
        signal: AbortSignal.timeout(this.timeoutMs()),
        redirect: 'error',
      });

      if (response.status === 503)
        return result('unhealthy', 'Component is not ready (HTTP 503)');

      if (!response.ok)
        return result(
          'unknown',
          `Health endpoint returned HTTP ${response.status}`,
        );

      return result('healthy', 'Health endpoint responded successfully');
    } catch {
      return result('unknown', 'Unable to reach health endpoint');
    }
  }
}
