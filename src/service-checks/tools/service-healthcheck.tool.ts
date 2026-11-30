import { Injectable } from '@nestjs/common';
import { Tool } from '@nestjs/mcp';
import { ServiceCheckService } from '../services/service-check.service';
import { HealthCheck } from './schemas/health-check.schema';

@Injectable()
export class ServiceHealthCheckTool {
  constructor(private readonly serviceCheck: ServiceCheckService) {}

  @Tool({
    name: 'check_service_health',
    description:
      'Check the availability of a service using its observability provider',
    inputSchema: HealthCheck,
    annotations: { readOnlyHint: true },
  })
  healthCheck({ serviceName }: { serviceName: string }) {
    return this.serviceCheck.healthCheck({ serviceName });
  }
}
