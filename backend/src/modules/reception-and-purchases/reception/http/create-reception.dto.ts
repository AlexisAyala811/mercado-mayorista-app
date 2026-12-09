import {
  ArrayMinSize,
  ArrayUnique,
  IsArray,
  IsDateString,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
} from 'class-validator';

import { Trim } from '../../../../platform/common/validation/trim.decorator.js';

export class CreateReceptionDto {
  @IsUUID()
  clientOperationId!: string;

  @IsUUID()
  providerId!: string;

  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(32)
  providerPhone?: string;

  @IsOptional()
  @IsUUID()
  vehicleId?: string;

  // Spec 031 (CL-31-19): the driver is optional; blank means none.
  @IsOptional()
  @Trim()
  @IsString()
  @MaxLength(160)
  driverName?: string;

  @IsDateString({ strict: true })
  receivedOn!: string;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayUnique()
  @IsUUID(undefined, { each: true })
  expectedVarietyIds!: string[];
}
