import { Injectable } from '@nestjs/common';
import { Prompt } from '@nestjs/mcp';
import * as z from 'zod';

@Injectable()
export class IncidentPrompts {
  @Prompt({
    name: 'investigate_incident',
    description:
      'Guide an incident investigation using available metrics and logs, with evidence and suggested next steps.',
    argsSchema: z.object({
      serviceName: z
        .string()
        .trim()
        .min(1)
        .optional()
        .describe(
          'Name of the service to investigate; the assistant will ask if omitted',
        ),
      language: z
        .string()
        .trim()
        .min(1)
        .optional()
        .describe(
          'Preferred language for the response, such as English or Portuguese',
        ),
    }),
  })
  public investigateIncident({
    serviceName,
    language,
  }: {
    serviceName?: string;
    language?: string;
  }): string {
    return `
      ${serviceName ? `Investigate a possible incident in the service ${JSON.stringify(serviceName)}.` : 'Ask the user which service to investigate before consulting metrics or logs.'}

      1. Consult available service metrics.
      2. Check available error logs.
      3. Identify possible causes and distinguish them from confirmed facts.
      4. Present the supporting evidence and state when evidence is insufficient.
      5. Suggest next steps.
      If a tool reports an unavailable source or configuration problem, tell the user which evidence is unavailable and identify the configuration variable named by the tool. Continue with other available evidence; do not request or disclose credential values.

      ${language ? `Respond in the user's preferred language: ${JSON.stringify(language)}.` : 'Ask the user which language they prefer for the response before presenting the investigation.'}

      At the end of the investigation, present the observed metrics in a Markdown table for ${serviceName ? JSON.stringify(serviceName) : 'the selected service'}:

      | Metric | Value | Unit | Time or period | Source |
      | --- | --- | --- | --- | --- |
      | Metric name | Observed value | Unit | Observation time or query period | Provider or tool |

      Use the actual observations and their units. Include instance labels when needed to distinguish samples. Mark unavailable details as "Not available"; never invent measurements. If no metrics are available, state that clearly instead of presenting the example row as data.
    `;
  }
}
