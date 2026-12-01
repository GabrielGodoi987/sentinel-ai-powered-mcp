import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { McpModule } from '@nestjs/mcp';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { validateEnv } from './config/validate-env';
import { IncidentsModule } from './incidents/incidents.module';
import { McpClientModule } from './mcp-client/mcp-client.module';
import { ObservabilityAdaptersModule } from './observability-adapters/observability-adapters.module';
import { ServiceChecksModule } from './service-checks/service-checks.module';

@Module({
  imports: [
    ConfigModule.forRoot({ envFilePath: '.env', validate: validateEnv }),
    McpModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        name: 'Sentinel-MCP',
        description: 'MCP server built to investigate incidents',
        version: config.getOrThrow<string>('SENTINEL_VERSION'),
        http: {
          allowedOrigins: config
            .getOrThrow<string>('ALLOWED_ORIGINS')
            .split(',')
            .map((hostname) => hostname.trim()),
        },
      }),
    }),
    IncidentsModule,
    McpClientModule,
    ServiceChecksModule,
    ObservabilityAdaptersModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
