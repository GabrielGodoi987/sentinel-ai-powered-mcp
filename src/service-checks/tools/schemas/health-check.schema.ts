import * as z from 'zod';

export const HealthCheck = z.object({
  serviceName: z
    .string()
    .min(3, 'Too short service name')
    .describe(
      'It is required to send the service name which you gonna check the health',
    ),
});
