import { Module } from '@nestjs/common';
import { TerminusModule } from '@nestjs/terminus';

import { HealthController } from './health.controller.js';
import { LandingController } from '../landing/landing.controller.js';

// Spec 029: the public landing page lives beside the health checks it reports.
@Module({
  controllers: [HealthController, LandingController],
  imports: [TerminusModule],
})
export class HealthModule {}
