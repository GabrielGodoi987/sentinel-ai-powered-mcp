import { ObservabilityCapabilitiesTool } from './tools/observability-capabilities.tool';
import { ServiceTelemetryService } from './services/service-telemetry.service';
import { ServiceTelemetryTool } from './tools/service-telemetry.tool';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ObservabilityAdaptersModule } from '../observability-adapters/observability-adapters.module';
import { ServiceCheckService } from './services/service-check.service';
import { ObservabilityHealthService } from './services/observability-health.service';
import { ObservabilityHealthCheckTool } from './tools/observability-healthcheck.tool';
import { ListServicesTool } from './tools/list-services.tool';
import { ServiceHealthCheckTool } from './tools/service-healthcheck.tool';
import { GetSourceUsage } from './tools/get-source-usage.tools';

@Module({
  imports: [ConfigModule, ObservabilityAdaptersModule],
  providers: [
    ObservabilityCapabilitiesTool,
    ServiceTelemetryService,
    ServiceTelemetryTool,
    ServiceCheckService,
    ServiceHealthCheckTool,
    ListServicesTool,
    ObservabilityHealthService,
    ObservabilityHealthCheckTool,
    GetSourceUsage,
  ],
})
export class ServiceChecksModule {}
