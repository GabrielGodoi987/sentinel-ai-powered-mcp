import { AiModule } from '@nestjs/ai';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { McpModule } from '@nestjs/mcp';
import { createOllama } from 'ollama-ai-provider-v2';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { IncidentsModule } from './incidents/incidents.module';
import { ReportsModule } from './reports/reports.module';
import { ServiceChecksModule } from './service-checks/service-checks.module';

@Module({
  imports: [
    ConfigModule.forRoot({ envFilePath: '.env' }),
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
    AiModule.forRootAsync({
      isGlobal: true,
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const provider = configService.get<string>('AI_PROVIDER', 'ollama');
        const defaultModel = configService.get<string>(
          'AI_MODULE_CONFIG_DEFAULT_LLM_MODEL',
          'qwen2.5:1.5b',
        );
        const fastModel = configService.get<string>(
          'AI_MODULE_CONFIG_FAST_LLM_MODEL',
          defaultModel,
        );
        if (provider !== 'ollama' && provider !== 'gateway') {
          throw new Error(`Unsupported AI_PROVIDER: ${provider}`);
        }
        const timeout = configService.get<string>(
          'AI_MODULE_CONFIG_TIMEOUT',
          '60s',
        );
        if (!/^\d+(?:\.\d+)?(?:ms|s|m|h|d|w)$/.test(timeout)) {
          throw new Error(
            'AI_MODULE_CONFIG_TIMEOUT must be a duration such as 60s',
          );
        }
        const ollama = createOllama({
          baseURL: configService.get<string>(
            'OLLAMA_BASE_URL',
            'http://localhost:11434/api',
          ),
        });
        const model = (id: string) => (provider === 'ollama' ? ollama(id) : id);

        return {
          models: {
            default: model(defaultModel),
            fast: {
              model: model(fastModel),
              fallback: 'default',
            },
          },
          defaults: {
            timeout:
              timeout as `${number}${'ms' | 's' | 'm' | 'h' | 'd' | 'w'}`,
          },
        };
      },
    }),
    IncidentsModule,
    ServiceChecksModule,
    ReportsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
