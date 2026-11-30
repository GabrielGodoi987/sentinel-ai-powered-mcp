import { Injectable } from '@nestjs/common';
import { Tool } from '@nestjs/mcp';
import * as z from 'zod';
import { ServiceCheckService } from '../services/service-check.service';

@Injectable()
export class ListServicesTool {
  constructor(private readonly serviceCheck: ServiceCheckService) {}

  @Tool({
    name: 'list_services',
    description:
      'List service names currently discovered in Prometheus targets',
    inputSchema: z.object({}),
    annotations: { readOnlyHint: true },
  })
  listServices() {
    return this.serviceCheck.listServices();
  }
}
