import { Injectable } from '@nestjs/common';
import { Tool } from '@nestjs/mcp';
import * as z from 'zod';
import { ServiceTelemetryService } from '../services/service-telemetry.service';
import type { TelemetryRequest } from '../services/service-telemetry.service';

const common = {
  serviceName: z.string().min(1).describe('Service name to match by default'),
  query: z
    .string()
    .min(1)
    .optional()
    .describe(
      'Optional complete LogQL or PromQL query; overrides the service selector',
    ),
  start: z.iso
    .datetime({ offset: true })
    .optional()
    .describe(
      'Start time in ISO 8601; defaults to the configured query range before end',
    ),
  end: z.iso
    .datetime({ offset: true })
    .optional()
    .describe('End time in ISO 8601; defaults to now'),
};

@Injectable()
export class ServiceTelemetryTool {
  constructor(private readonly telemetry: ServiceTelemetryService) {}

  @Tool({
    name: 'get_service_logs',
    description:
      'Query service logs from configured Loki or a Grafana Loki datasource',
    inputSchema: z.object({
      ...common,
      provider: z.enum(['loki', 'grafana']).optional(),
      limit: z.number().int().min(1).optional(),
    }),
    annotations: { readOnlyHint: true },
  })
  logs(input: TelemetryRequest) {
    return this.telemetry.query('logs', input);
  }

  @Tool({
    name: 'get_service_metrics',
    description:
      'Query service metrics from configured Prometheus or a Grafana Prometheus datasource. Default query is target availability; supply PromQL for other metrics.',
    inputSchema: z.object({
      ...common,
      provider: z.enum(['prometheus', 'grafana']).optional(),
      step: z.number().int().min(1).max(86400).optional(),
    }),
    annotations: { readOnlyHint: true },
  })
  metrics(input: TelemetryRequest) {
    return this.telemetry.query('metrics', input);
  }
}
