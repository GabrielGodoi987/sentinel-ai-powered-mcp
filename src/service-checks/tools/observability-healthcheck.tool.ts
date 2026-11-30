import { Injectable } from '@nestjs/common';
import { Tool } from '@nestjs/mcp';
import * as z from 'zod';
import { ObservabilityHealthService } from '../services/observability-health.service';

@Injectable()
export class ObservabilityHealthCheckTool {
  constructor(private readonly health: ObservabilityHealthService) {}

  @Tool({
    name: 'check_observability_health',
    description:
      'Check the configured observability components, independently of application health',
    inputSchema: z.object({}),
    annotations: { readOnlyHint: true },
  })
  check() {
    return this.health.check();
  }
}
