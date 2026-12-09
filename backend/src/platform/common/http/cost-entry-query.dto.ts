import { IsIn, IsOptional } from 'class-validator';

import { PageQueryDto } from './page-query.dto.js';

// Spec 036 (RQ-36-05): a screen that only settles what is pending does not
// download every settled cost of the business to find it.
export class CostEntryQueryDto extends PageQueryDto {
  @IsOptional()
  @IsIn(['pending', 'settled', 'voided'])
  state?: 'pending' | 'settled' | 'voided';
}
