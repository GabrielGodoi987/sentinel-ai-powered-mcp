import { ConfigService } from '@nestjs/config';

export interface ComponentHealth {
  component: string;
  status: 'healthy' | 'unhealthy' | 'unknown';
  details: string;
}

export abstract class ComponentHealthAdapter {
  protected constructor(
    protected readonly config: ConfigService,
    private readonly component: string,
    private readonly configKey: string,
    private readonly path: string,
  ) {}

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
        signal: AbortSignal.timeout(5000),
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
