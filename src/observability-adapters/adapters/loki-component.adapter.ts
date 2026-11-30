import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ComponentHealthAdapter } from './component-health.adapter';

@Injectable()
export class LokiComponentAdapter extends ComponentHealthAdapter {
  constructor(config: ConfigService) {
    super(config, 'loki', 'LOKI_URL', '/ready');
  }
}
