import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ObservabilityAdaptersModule } from '../observability-adapters/observability-adapters.module';
import { ServiceCheckService } from './services/service-check.service';
import { ObservabilityHealthService } from './services/observability-health.service';
import { ObservabilityHealthCheckTool } from './tools/observability-healthcheck.tool';
import { ServiceHealthCheckTool } from './tools/service-healthcheck.tool';

@Module({
  imports: [ConfigModule, ObservabilityAdaptersModule],
  providers: [
    ServiceCheckService,
    ServiceHealthCheckTool,
    ObservabilityHealthService,
    ObservabilityHealthCheckTool,
  ],
})
export class ServiceChecksModule {}
