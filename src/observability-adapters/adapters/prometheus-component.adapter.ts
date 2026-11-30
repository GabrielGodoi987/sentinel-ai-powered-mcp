import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ComponentHealthAdapter } from './component-health.adapter';

@Injectable()
export class PrometheusComponentAdapter extends ComponentHealthAdapter {
  constructor(config: ConfigService) {
    super(config, 'prometheus', 'PROMETHEUS_URL', '/-/ready');
  }
}
