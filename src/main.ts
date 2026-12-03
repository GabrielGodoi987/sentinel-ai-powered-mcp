import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { missingObservabilityLimitWarnings } from './config/observability-limits';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  const logger = new Logger('ObservabilityConfig');
  for (const warning of missingObservabilityLimitWarnings((key) =>
    config.get(key),
  ))
    logger.warn(warning);
  await app.listen(process.env.PORT ?? 3003);
}

void bootstrap();
