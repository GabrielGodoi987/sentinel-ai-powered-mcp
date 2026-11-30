import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrometheusAdapter } from '../../observability-adapters/adapters/prometheus.adapter';
import { ServiceHealth } from '../../observability-adapters/observability-adapter';

@Injectable()
export class ServiceCheckService {
  constructor(
    private readonly config: ConfigService,
    private readonly prometheus: PrometheusAdapter,
  ) {}

  async listServices() {
    const provider = this.config
      .get<string>('OBSERVABILITY_SERVICE', 'prometheus')
      .toLowerCase();
    if (provider === 'prometheus') return this.prometheus.listServices();
    return {
      provider,
      services: [],
      error: `Unsupported observability provider: ${provider}`,
    };
  }

  async healthCheck({
    serviceName,
  }: {
    serviceName: string;
  }): Promise<ServiceHealth> {
    const provider = this.config
      .get<string>('OBSERVABILITY_SERVICE', 'prometheus')
      .toLowerCase();

    if (provider === 'prometheus') {
      return await this.prometheus.healthCheck(serviceName);
    }

    return {
      serviceName,
      provider,
      status: 'unknown',
      details: `Unsupported observability provider: ${provider}`,
    };
  }
}
