# Sentinel MCP server

Sentinel is a Model Context Protocol server that exposes service health, logs and metrics to MCP clients for incident investigation. It supports Prometheus, Loki and Grafana datasources.

![Sentinel MCP server](./assets/Sentinel-AI-Incident-Investigator.png)

## Getting started

Copy `.env.example` to `.env`, configure your observability endpoints, install dependencies with `npm install`, and start the server with `npm run start:dev`. The MCP endpoint is `http://localhost:3003/mcp`.

Configuration is validated at startup. Invalid URLs, service labels, provider names, ports, and numeric limits are reported with their variable names; correct the `.env` values before restarting. Component URLs and provider credentials are optional, but the corresponding features require their provider to be configured.

## Tools

| Tool | Purpose |
| --- | --- |
| `list_services` | Discover Prometheus services |
| `check_service_health` | Check service availability |
| `check_observability_health` | Check observability component readiness |
| `get_source_usage` | Query process CPU and resident memory from Prometheus |
| `get_service_logs` | Query logs from Loki or Grafana |
| `get_service_metrics` | Query metrics from Prometheus or Grafana |

## MCP Inspector

Start Sentinel with `npm run start:dev` in one terminal, then run `npm run inspector` in another. The Inspector opens with the Sentinel Streamable HTTP endpoint preconfigured at `http://localhost:3003/mcp`; select **Connect** in its interface. To use another port, run `npx @modelcontextprotocol/inspector --transport http --server-url http://localhost:<port>/mcp`.

The Inspector connects directly to the Sentinel MCP server.

## Service health checks

Set `OBSERVABILITY_SERVICE=prometheus` and `PROMETHEUS_URL` to the Prometheus server. `PROMETHEUS_SERVICE_LABEL` defaults to `service`; set it to `job` if service names correspond to scrape jobs. The MCP tool `check_service_health` queries the `up` metric for the exact label value. It reports `healthy` when all matching targets are up, `unhealthy` when at least one is down, and `unknown` when no targets match or the query cannot be evaluated. This describes scrape availability, not application readiness. Loki, Tempo, Datadog and New Relic do not yet have health adapters.

`check_observability_health` checks the configured Prometheus, Grafana, Loki, Alloy and Alertmanager endpoints separately. Set their `*_URL` variables to addresses reachable by Sentinel. An unconfigured or unreachable component is reported as `unknown`; HTTP 503 is reported as `unhealthy`. These checks report the component's HTTP health/readiness, not whether it has collected data or whether an application is healthy. They currently do not query logs, alerts or Grafana dashboards; secured endpoints require additional authentication support.

The `list_services` MCP tool discovers distinct service names from current Prometheus `up` series using `PROMETHEUS_SERVICE_LABEL`, including down targets. It returns an empty list when no targets have that label and an `error` field when discovery fails. Services not scraped by Prometheus or missing the configured label are not listed.

## Logs and metrics

Configure `LOGS_PROVIDER` (`loki` or `grafana`) and `METRICS_PROVIDER` (`prometheus` or `grafana`) along with their URLs in `.env`. Optional bearer tokens are `LOKI_API_KEY`, `PROMETHEUS_API_KEY`, and `GRAFANA_API_KEY`; Loki tenants can use `LOKI_TENANT_ID`. Grafana queries require `GRAFANA_LOKI_DATASOURCE_UID` and/or `GRAFANA_PROMETHEUS_DATASOURCE_UID`. Keep credentials on the server and out of prompts and tool arguments. `LOKI_SERVICE_LABEL` and `PROMETHEUS_SERVICE_LABEL` default to `service` and must match your labels.

`get_service_logs` queries the last hour of Loki logs by service label, with optional LogQL, time range and limit. `get_service_metrics` queries Prometheus over the same default range, using `up` by default; provide a PromQL query for latency, request volume or errors. An explicit query replaces the default service selector, so include the service filter in it. Either tool can select a configured compatible provider per call. Alloy forwards telemetry and Alertmanager manages alerts; neither is a historical logs or metrics query backend. Grafana is supported through its configured Loki or Prometheus datasource.

`get_source_usage` queries `rate(process_cpu_seconds_total[5m])` (CPU cores) and `process_resident_memory_bytes` (bytes), filtered by `PROMETHEUS_SERVICE_LABEL`. It returns separate Prometheus samples for each metric, retaining instance labels; empty samples mean the metric was unavailable, not zero usage. These are process metrics, not container totals, and CPU requires enough samples in the five-minute window.

Configure the server before connecting an MCP client.

`get_observability_capabilities` reports configured components, default providers, service labels, configuration problems, and readiness by capability (logs, metrics, service discovery, service health, and component health). Readiness is based on configuration only; use `check_observability_health` to check connectivity. The response excludes endpoint URLs, datasource identifiers, and credentials. Grafana log and metric capabilities each require their respective datasource UID.

Optional observability endpoints and Grafana datasource UIDs may be omitted without preventing startup. A tool that needs a missing source reports it as unavailable and names the server-side setting to configure; other configured sources remain usable. Invalid values for settings that are supplied are still validated at startup.

At startup, Sentinel logs a warning for each unset observability limit and shows its effective default. Configured values must be whole numbers within the ranges below; invalid values stop startup. The effective default log limit must not exceed the effective maximum, including when either setting is omitted.

| Setting | Unit | Default | Allowed range |
| --- | --- | --- | --- |
| `OBSERVABILITY_TIMEOUT_MS` | milliseconds | 5000 for health checks; 10000 for telemetry queries | 1–300000 |
| `DEFAULT_QUERY_RANGE_MINUTES` | minutes | 60 | 1–43200 |
| `DEFAULT_LOG_LIMIT` | log entries | 100 | 1–10000 |
| `MAX_LOG_LIMIT` | log entries | 1000 | 1–10000 |
| `DEFAULT_METRICS_STEP_SECONDS` | seconds | 60 | 1–86400 |

The maximum log limit also caps an explicitly requested log limit. The default query range and metrics step apply when the caller omits those parameters.
