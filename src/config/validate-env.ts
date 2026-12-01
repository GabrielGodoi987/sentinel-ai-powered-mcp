const urlKeys = [
  'PROMETHEUS_URL',
  'GRAFANA_URL',
  'LOKI_URL',
  'ALLOY_URL',
  'ALERTMANAGER_URL',
] as const;

/** Validate configured values without changing defaults used by the services. */
export function validateEnv(env: Record<string, unknown>) {
  env = { ...env };
  const errors: string[] = [];
  const value = (key: string) => {
    const raw = env[key];
    if (typeof raw === 'string') env[key] = raw.trim();
    return env[key];
  };

  for (const key of ['SENTINEL_VERSION', 'ALLOWED_ORIGINS']) {
    if (typeof value(key) !== 'string' || !value(key))
      errors.push(`${key} is required`);
  }
  const origins = value('ALLOWED_ORIGINS');
  if (
    typeof origins === 'string' &&
    origins &&
    origins.split(',').some((origin) => !origin.trim())
  )
    errors.push(
      'ALLOWED_ORIGINS must contain non-empty comma-separated hostnames',
    );

  for (const key of urlKeys) {
    const raw = value(key);
    if (raw === undefined || raw === '') continue;
    try {
      if (typeof raw !== 'string') throw new Error();
      const url = new URL(raw);
      if (
        !['http:', 'https:'].includes(url.protocol) ||
        url.username ||
        url.password
      )
        throw new Error();
    } catch {
      errors.push(`${key} must be an HTTP(S) URL without credentials`);
    }
  }

  for (const key of ['PROMETHEUS_SERVICE_LABEL', 'LOKI_SERVICE_LABEL']) {
    const raw = value(key);
    if (
      raw !== undefined &&
      (typeof raw !== 'string' || !/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(raw))
    )
      errors.push(`${key} must be a valid label name`);
  }

  const providers = {
    OBSERVABILITY_SERVICE: ['prometheus'],
    LOGS_PROVIDER: ['loki', 'grafana'],
    METRICS_PROVIDER: ['prometheus', 'grafana'],
  };
  for (const [key, allowed] of Object.entries(providers)) {
    const raw = value(key);
    if (
      raw !== undefined &&
      (typeof raw !== 'string' || !allowed.includes(raw))
    )
      errors.push(`${key} must be one of: ${allowed.join(', ')}`);
  }

  const integerLimits: Record<string, number> = {
    PORT: 65535,
    OBSERVABILITY_TIMEOUT_MS: 2147483647,
    DEFAULT_QUERY_RANGE_MINUTES: 2147483647,
    DEFAULT_LOG_LIMIT: 2147483647,
    MAX_LOG_LIMIT: 2147483647,
    DEFAULT_METRICS_STEP_SECONDS: 86400,
  };
  for (const [key, max] of Object.entries(integerLimits)) {
    const raw = value(key);
    if (raw === undefined) continue;
    if (
      typeof raw !== 'string' ||
      !/^\d+$/.test(raw) ||
      Number(raw) < 1 ||
      Number(raw) > max
    )
      errors.push(`${key} must be an integer between 1 and ${max}`);
  }
  if (errors.length)
    throw new Error(
      `Invalid environment configuration:\n- ${errors.join('\n- ')}`,
    );
  return env;
}
