import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

import { PageQueryDto } from '../../../platform/common/http/page-query.dto.js';
import { Trim } from '../../../platform/common/validation/trim.decorator.js';

export class AccountListQueryDto extends PageQueryDto {
  @IsOptional()
  @IsIn(['payable', 'receivable'])
  kind?: 'payable' | 'receivable';

  @IsOptional()
  @IsIn(['open', 'paid', 'voided'])
  state?: 'open' | 'paid' | 'voided';

  // Part of the counterparty's name or of a reference, ignoring accents.
  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(160)
  search?: string;
}

export class AccountOverviewQueryDto {
  @IsIn(['payable', 'receivable'])
  kind!: 'payable' | 'receivable';
}

export class AccountSourceQueryDto {
  @IsIn(['purchase-settlement', 'sale'])
  sourceType!: 'purchase-settlement' | 'sale';

  @IsUUID()
  sourceId!: string;
}

export class RegisterPaymentDto {
  @IsUUID()
  clientOperationId!: string;

  @IsInt()
  @Min(0)
  expectedAccountVersion!: number;

  @IsInt()
  @Min(1)
  @Max(9_000_000_000_000)
  amountCents!: number;
}

export class ReversePaymentDto {
  @IsUUID()
  clientOperationId!: string;

  @IsInt()
  @Min(0)
  expectedAccountVersion!: number;

  @Trim()
  @IsString()
  @MinLength(1)
  @MaxLength(240)
  reason!: string;
}
