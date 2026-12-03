import { describe, expect, it } from 'vitest';
import { validateEnv } from './validate-env';

const required = { SENTINEL_VERSION: '1.0.0', ALLOWED_ORIGINS: 'localhost' };

describe('environment validation', () => {
  it('accepts optional settings and normalizes whitespace', () => {
    expect(
      validateEnv({
        ...required,
        PORT: ' 3003 ',
        PROMETHEUS_URL: 'http://localhost:9090',
      }),
    ).toMatchObject({ PORT: '3003' });
    expect(validateEnv(required)).toEqual(required);
  });

  it('reports invalid URLs, labels, providers and limits together', () => {
    expect(() =>
      validateEnv({
        ...required,
        PROMETHEUS_URL: 'ftp://localhost',
        LOKI_SERVICE_LABEL: 'bad-label',
        LOGS_PROVIDER: 'prometheus',
        PORT: '70000',
        MAX_LOG_LIMIT: '0',
      }),
    ).toThrow(
      /PROMETHEUS_URL[\s\S]*LOKI_SERVICE_LABEL[\s\S]*LOGS_PROVIDER[\s\S]*PORT[\s\S]*MAX_LOG_LIMIT/,
    );
  });

  it('requires the MCP settings and rejects empty origin entries', () => {
    expect(() => validateEnv({})).toThrow(
      /SENTINEL_VERSION[\s\S]*ALLOWED_ORIGINS/,
    );
    expect(() =>
      validateEnv({ ...required, ALLOWED_ORIGINS: 'localhost,' }),
    ).toThrow(/ALLOWED_ORIGINS/);
  });
});

it('enforces safe limits and the effective default log limit', () => {
  expect(() =>
    validateEnv({ ...required, OBSERVABILITY_TIMEOUT_MS: '300001' }),
  ).toThrow(/OBSERVABILITY_TIMEOUT_MS/);
  expect(() =>
    validateEnv({ ...required, DEFAULT_QUERY_RANGE_MINUTES: '43201' }),
  ).toThrow(/DEFAULT_QUERY_RANGE_MINUTES/);
  expect(() => validateEnv({ ...required, MAX_LOG_LIMIT: '99' })).toThrow(
    /DEFAULT_LOG_LIMIT must not exceed MAX_LOG_LIMIT/,
  );
  expect(() => validateEnv({ ...required, DEFAULT_LOG_LIMIT: '1001' })).toThrow(
    /DEFAULT_LOG_LIMIT must not exceed MAX_LOG_LIMIT/,
  );
  expect(
    validateEnv({ ...required, DEFAULT_LOG_LIMIT: '50', MAX_LOG_LIMIT: '50' }),
  ).toBeDefined();
});
