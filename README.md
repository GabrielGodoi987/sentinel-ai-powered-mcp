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

## Study references

- [NestJS AI overview](https://docs.nestjs.com/ai/overview)
- [NestJS MCP overview](https://docs.nestjs.com/mcp/overview#how-a-call-is-served)
