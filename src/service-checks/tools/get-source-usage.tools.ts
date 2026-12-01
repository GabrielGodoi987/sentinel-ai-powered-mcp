import { Injectable } from '@nestjs/common';
import { Tool } from '@nestjs/mcp';
import { PrometheusAdapter } from '../../observability-adapters/adapters/prometheus.adapter';
import { HealthCheck } from './schemas/health-check.schema';

@Injectable()
export class GetSourceUsage {
  constructor(private readonly prometheus: PrometheusAdapter) {}

  @Tool({
    name: 'get_source_usage',
    description:
      'Get process CPU usage in cores and resident memory in bytes from Prometheus',
    inputSchema: HealthCheck,
    annotations: { readOnlyHint: true },
  })
  get({ serviceName }: { serviceName: string }) {
    return this.prometheus.getSourceUsage({ serviceName });
  }
}
