import { GoneException } from '@nestjs/common';
import { ReportsController } from './reports.controller.js';
import type { ReportsService } from './reports.service.js';

it('retires the old margin endpoint without calculating a substitute or reading lot costs', () => {
  // The service no longer has a margin method: nothing can be called.
  const controller = new ReportsController({} as ReportsService);
  expect(() => controller.margin()).toThrow(GoneException);
});
