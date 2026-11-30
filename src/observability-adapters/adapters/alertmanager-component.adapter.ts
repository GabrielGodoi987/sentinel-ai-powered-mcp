import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ComponentHealthAdapter } from './component-health.adapter';

@Injectable()
export class AlertmanagerComponentAdapter extends ComponentHealthAdapter {
  constructor(config: ConfigService) {
    super(config, 'alertmanager', 'ALERTMANAGER_URL', '/-/ready');
  }
}
