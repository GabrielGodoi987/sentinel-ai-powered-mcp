import { describe, expect, it } from 'vitest';
import { IncidentPrompts } from './investigate-incident.prompt';

describe('incident investigation prompt', () => {
  const prompts = new IncidentPrompts();

  it('requests the selected language', () => {
    const prompt = prompts.investigateIncident({
      serviceName: 'api',
      language: 'Portuguese',
    });
    expect(prompt).toContain('service "api"');
    expect(prompt).toContain('preferred language: "Portuguese"');
  });

  it('asks for a language when one is not supplied', () => {
    expect(prompts.investigateIncident({ serviceName: 'api' })).toContain(
      'Ask the user which language',
    );
  });

  it('asks for the service when one is not supplied', () => {
    const prompt = prompts.investigateIncident({});
    expect(prompt).toContain('Ask the user which service to investigate');
    expect(prompt).toContain('the selected service');
    expect(prompt).not.toContain('undefined');
  });
});
