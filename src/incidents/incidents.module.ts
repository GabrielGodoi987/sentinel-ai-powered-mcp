import { Module } from '@nestjs/common';
import { IncidentPrompts } from './prompts/investigate-incident.prompt';

@Module({
  providers: [IncidentPrompts],
})
export class IncidentsModule {}
