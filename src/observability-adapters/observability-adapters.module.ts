import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrometheusAdapter } from './adapters/prometheus.adapter';
import { PrometheusComponentAdapter } from './adapters/prometheus-component.adapter';
import { GrafanaComponentAdapter } from './adapters/grafana-component.adapter';
import { LokiComponentAdapter } from './adapters/loki-component.adapter';
import { AlloyComponentAdapter } from './adapters/alloy-component.adapter';
import { AlertmanagerComponentAdapter } from './adapters/alertmanager-component.adapter';

const adapters = [
  PrometheusAdapter,
  PrometheusComponentAdapter,
  GrafanaComponentAdapter,
  LokiComponentAdapter,
  AlloyComponentAdapter,
  AlertmanagerComponentAdapter,
];
@Module({ imports: [ConfigModule], providers: adapters, exports: adapters })
export class ObservabilityAdaptersModule {}
