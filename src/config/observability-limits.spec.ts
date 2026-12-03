import { describe, expect, it } from 'vitest';
import { missingObservabilityLimitWarnings } from './observability-limits';

describe('startup observability warnings', () => {
  it('identifies missing settings and effective defaults with units', () => {
    const warnings = missingObservabilityLimitWarnings((key) =>
      key === 'MAX_LOG_LIMIT' ? '500' : undefined,
    );
    expect(warnings).toHaveLength(4);
    expect(warnings.join('\n')).toContain(
      '5000 ms for health checks; 10000 ms for telemetry queries',
    );
    expect(warnings.join('\n')).toContain('60 minutes');
    expect(warnings.join('\n')).not.toContain('MAX_LOG_LIMIT');
  });
});
