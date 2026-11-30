import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ComponentHealthAdapter } from './component-health.adapter';

@Injectable()
export class GrafanaComponentAdapter extends ComponentHealthAdapter {
  constructor(config: ConfigService) {
    super(config, 'grafana', 'GRAFANA_URL', '/api/health');
  }
}
