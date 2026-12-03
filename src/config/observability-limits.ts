export const observabilityLimits = {
  OBSERVABILITY_TIMEOUT_MS: {
    max: 300000,
    default: '5000 ms for health checks; 10000 ms for telemetry queries',
  },
  DEFAULT_QUERY_RANGE_MINUTES: { max: 43200, default: '60 minutes' },
  DEFAULT_LOG_LIMIT: { max: 10000, default: '100 log entries' },
  MAX_LOG_LIMIT: { max: 10000, default: '1000 log entries' },
  DEFAULT_METRICS_STEP_SECONDS: { max: 86400, default: '60 seconds' },
} as const;

export function missingObservabilityLimitWarnings(
  get: (key: string) => unknown,
): string[] {
  return Object.entries(observabilityLimits)
    .filter(([key]) => get(key) === undefined)
    .map(
      ([key, setting]) =>
        `${key} is not configured; using ${setting.default} (allowed: 1–${setting.max})`,
    );
}
