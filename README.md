# Sentinel MCP server

<p align="center">
  <img
    src="./assets/Sentinel-AI-Incident-Investigator.png"
    alt="Sentinel - AI-powered incident investigator"
    width="800"
  />
</p>

---
<p align="center">
  <img src="https://img.shields.io/badge/NestJS_AI-142235?style=for-the-badge&logo=nestjs&logoColor=55ABDB" />
  <img src="https://img.shields.io/badge/MCP-142235?style=for-the-badge&logo=modelcontextprotocol&logoColor=55ABDB" />
  <img src="https://img.shields.io/badge/Tool_Calling-142235?style=for-the-badge&logoColor=55ABDB" />
  <img src="https://img.shields.io/badge/Structured_Outputs-142235?style=for-the-badge&logoColor=55ABDB" />
  <img src="https://img.shields.io/badge/Prometheus-142235?style=for-the-badge&logo=prometheus&logoColor=55ABDB" />
  <img src="https://img.shields.io/badge/Grafana-142235?style=for-the-badge&logo=grafana&logoColor=55ABDB" />
  <img src="https://img.shields.io/badge/TypeScript-142235?style=for-the-badge&logo=typescript&logoColor=55ABDB" />
  <img src="https://img.shields.io/badge/Docker-142235?style=for-the-badge&logo=docker&logoColor=55ABDB" />
</p>

---

Sentinel was created as a POC on how to use `@nestjs/mcp` and `@nestjs/ai` package to enhance the traceability and problem solve in incidents from BrainBox and flashticket personal applications. The main goal here is to create an MCP server that can hold any LLM integration the user want and help to solve problems in backend applications.

Sentinel is an AI agent that investigates incidents in backend applications. The ideia is to simulate a short and isolated production environment where AI can query logs, metrics and the state of the service, instead of answer based on the model's knowledge


## Engineering Highlights

Sentinel explores the intersection of backend engineering,
distributed systems, observability, and applied artificial
intelligence through a practical approach to incident investigation.

| Engineering Domain | Core Concepts |
| :--- | :--- |
| **Applied AI** | Agent orchestration, agent loops, tool calling, structured outputs, and evidence-based reasoning. |
| **Backend Engineering** | Dependency injection, modular design, decorators, providers, and schema validation. |
| **Software Architecture** | Separation of concerns, ports and adapters, service-agnostic design, and loose coupling. |
| **Resilience & Reliability** | Timeouts, retries, model fallback, fault tolerance, and graceful degradation. |
| **Observability & AIOps** | Metrics, logs, latency analysis, incident investigation, and root cause analysis. |
| **Interoperability** | Model Context Protocol (MCP), tool discovery, resources, and reusable prompts. |
| **Testing & Evaluation** | Unit testing, deterministic agent testing, fault injection, and diagnostic accuracy evaluation. |


## MVP scope

| Tool | Responsability
| :--- | :---:
| `get_services` | Get all available services
| `check_service_health` | healtcheck the service
| `get_service_logs` | Query the service logs
| `get_service_metrics` | Query latency, volume and error rate

## Local models with Ollama

Copy `.env.example` to `.env`, start Ollama and download the configured model:

```sh
ollama serve # if Ollama is not already running
ollama pull qwen3:4b
npm install
npm run start:dev
```

`AI_PROVIDER=ollama` configures the Nest AI module with the Vercel AI SDK Ollama provider. Set `OLLAMA_BASE_URL` to the Ollama API URL (including `/api`) and change `AI_MODULE_CONFIG_DEFAULT_LLM_MODEL` and `AI_MODULE_CONFIG_FAST_LLM_MODEL` to installed models. The `fast` model falls back to `default`; using the same model for both does not provide a distinct fallback. `AI_MODULE_CONFIG_TIMEOUT` controls the call timeout. A container must use an Ollama address reachable from inside that container rather than `localhost` on the host.

For the Vercel AI Gateway, set `AI_PROVIDER=gateway`, set the two model variables to Gateway IDs such as `provider/model`, and configure `AI_GATEWAY_API_KEY`. This sends requests to the gateway instead of Ollama. Additional direct providers can be added at the model configuration boundary; application code can consume the named Nest AI models without depending on Ollama. Configuring models does not itself create a chat endpoint or connect MCP tools to an agent.

## Study references

- [NestJS AI overview](https://docs.nestjs.com/ai/overview)
- [NestJS MCP overview](https://docs.nestjs.com/mcp/overview#how-a-call-is-served)

## Service health checks

Set `OBSERVABILITY_SERVICE=prometheus` and `PROMETHEUS_URL` to the Prometheus server. `PROMETHEUS_SERVICE_LABEL` defaults to `service`; set it to `job` if service names correspond to scrape jobs. The MCP tool `check_service_health` queries the `up` metric for the exact label value. It reports `healthy` when all matching targets are up, `unhealthy` when at least one is down, and `unknown` when no targets match or the query cannot be evaluated. This describes scrape availability, not application readiness. Loki, Tempo, Datadog and New Relic do not yet have health adapters.

`check_observability_health` checks the configured Prometheus, Grafana, Loki, Alloy and Alertmanager endpoints separately. Set their `*_URL` variables to addresses reachable by Sentinel. An unconfigured or unreachable component is reported as `unknown`; HTTP 503 is reported as `unhealthy`. These checks report the component's HTTP health/readiness, not whether it has collected data or whether an application is healthy. They currently do not query logs, alerts or Grafana dashboards; secured endpoints require additional authentication support.
