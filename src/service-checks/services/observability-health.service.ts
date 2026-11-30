import { Injectable } from '@nestjs/common';
import { PrometheusComponentAdapter } from '../../observability-adapters/adapters/prometheus-component.adapter';
import { GrafanaComponentAdapter } from '../../observability-adapters/adapters/grafana-component.adapter';
import { LokiComponentAdapter } from '../../observability-adapters/adapters/loki-component.adapter';
import { AlloyComponentAdapter } from '../../observability-adapters/adapters/alloy-component.adapter';
import { AlertmanagerComponentAdapter } from '../../observability-adapters/adapters/alertmanager-component.adapter';

@Injectable()
export class ObservabilityHealthService {
  constructor(
    private readonly prometheus: PrometheusComponentAdapter,
    private readonly grafana: GrafanaComponentAdapter,
    private readonly loki: LokiComponentAdapter,
    private readonly alloy: AlloyComponentAdapter,
    private readonly alertmanager: AlertmanagerComponentAdapter,
  ) {}
  check() {
    return Promise.all(
      [
        this.prometheus,
        this.grafana,
        this.loki,
        this.alloy,
        this.alertmanager,
      ].map((adapter) => adapter.check()),
    );
  }
}
