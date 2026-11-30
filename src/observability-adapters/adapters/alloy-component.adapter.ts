import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ComponentHealthAdapter } from './component-health.adapter';

@Injectable()
export class AlloyComponentAdapter extends ComponentHealthAdapter {
  constructor(config: ConfigService) {
    super(config, 'alloy', 'ALLOY_URL', '/-/ready');
  }
}
