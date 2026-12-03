import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Tool } from '@nestjs/mcp';
import * as z from 'zod';

@Injectable()
export class ObservabilityCapabilitiesTool {
  constructor(private readonly config: ConfigService) {}

  @Tool({
    name: 'get_observability_capabilities',
    description:
      'Describe configured observability providers and their capabilities without exposing endpoints or credentials',
    inputSchema: z.object({}),
    annotations: { readOnlyHint: true },
  })
  getCapabilities() {
    const present = (key: string) => {
      const value = this.config.get<unknown>(key);
      return typeof value === 'string' && value.trim().length > 0;
    };
    const problems: string[] = [];
    const urlReady = (key: string) => {
      if (!present(key)) return false;
      try {
        const url = new URL(this.config.get<string>(key)!);
        if (
          !['http:', 'https:'].includes(url.protocol) ||
          url.username ||
          url.password
        )
          throw new Error();
        return true;
      } catch {
        problems.push(`${key} must be an HTTP(S) URL without credentials`);
        return false;
      }
    };
    const labels: Record<string, string | null> = {};
    for (const [kind, key] of [
      ['logs', 'LOKI_SERVICE_LABEL'],
      ['metrics', 'PROMETHEUS_SERVICE_LABEL'],
    ] as const) {
      const label = this.config.get<string>(key, 'service');
      if (typeof label === 'string' && /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(label))
        labels[kind] = label;
      else {
        labels[kind] = null;
        problems.push(`${key} must be a valid label name`);
      }
    }
    const endpoints = Object.fromEntries(
      ['PROMETHEUS', 'LOKI', 'GRAFANA', 'ALLOY', 'ALERTMANAGER'].map((name) => [
        name.toLowerCase(),
        urlReady(`${name}_URL`),
      ]),
    );
    const capabilities = {
      logs: {
        loki: endpoints.loki && labels.logs !== null,
        grafana:
          endpoints.grafana &&
          present('GRAFANA_LOKI_DATASOURCE_UID') &&
          labels.logs !== null,
      },
      metrics: {
        prometheus: endpoints.prometheus && labels.metrics !== null,
        grafana:
          endpoints.grafana &&
          present('GRAFANA_PROMETHEUS_DATASOURCE_UID') &&
          labels.metrics !== null,
      },
      serviceDiscovery: {
        prometheus: endpoints.prometheus && labels.metrics !== null,
      },
      serviceHealth: {
        prometheus: endpoints.prometheus && labels.metrics !== null,
      },
      componentHealth: endpoints,
    };
    const defaults: Record<string, string | null> = {};
    for (const [kind, key, fallback, allowed] of [
      ['logs', 'LOGS_PROVIDER', 'loki', ['loki', 'grafana']],
      ['metrics', 'METRICS_PROVIDER', 'prometheus', ['prometheus', 'grafana']],
      ['serviceHealth', 'OBSERVABILITY_SERVICE', 'prometheus', ['prometheus']],
    ] as const) {
      const provider = this.config.get<string>(key, fallback);
      if (!(allowed as readonly string[]).includes(provider)) {
        defaults[kind] = null;
        problems.push(`${key} has an unsupported provider`);
        continue;
      }
      defaults[kind] = provider;
      const endpointKey = `${provider.toUpperCase()}_URL`;
      if (!present(endpointKey))
        problems.push(`${endpointKey} is not configured (required by ${key})`);
      if (provider === 'grafana') {
        const uidKey =
          kind === 'logs'
            ? 'GRAFANA_LOKI_DATASOURCE_UID'
            : 'GRAFANA_PROMETHEUS_DATASOURCE_UID';
        if (!present(uidKey))
          problems.push(`${uidKey} is not configured (required by ${key})`);
      }
    }
    if (endpoints.grafana) {
      for (const key of [
        'GRAFANA_LOKI_DATASOURCE_UID',
        'GRAFANA_PROMETHEUS_DATASOURCE_UID',
      ]) {
        if (
          !present(key) &&
          !problems.some((problem) => problem.startsWith(key))
        )
          problems.push(`${key} is not configured`);
      }
    }
    return {
      providers: Object.fromEntries(
        Object.keys(endpoints).map((name) => [
          name,
          { configured: present(`${name.toUpperCase()}_URL`) },
        ]),
      ),
      defaults,
      capabilities,
      labels,
      problems,
    };
  }
}
