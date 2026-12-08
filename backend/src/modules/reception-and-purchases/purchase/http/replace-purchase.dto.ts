import { OmitType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsInt,
  IsString,
  IsUUID,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

import { Trim } from '../../../../platform/common/validation/trim.decorator.js';
import { CreateReceptionDto } from '../../reception/http/create-reception.dto.js';
import { AddSackDto } from '../../reception/http/weighing.dto.js';
import { SettlePurchaseDto } from './settle-purchase.dto.js';

// Spec 031 (CL-31-24): the corrected purchase, as Anote compra sends it, in
// one request. The server knows the versions of the new reception itself.
export class ReplacementSackDto extends OmitType(AddSackDto, [
  'expectedReceptionVersion',
] as const) {}

export class ReplacementSettlementDto extends OmitType(SettlePurchaseDto, [
  'expectedReceptionVersion',
] as const) {}

export class ReplacePurchaseDto {
  @IsUUID()
  voidOperationId!: string;

  @IsInt()
  @Min(0)
  expectedPurchaseVersion!: number;

  @IsInt()
  @Min(0)
  expectedReceptionVersion!: number;

  @Trim()
  @IsString()
  @MinLength(1)
  @MaxLength(240)
  reason!: string;

  @ValidateNested()
  @Type(() => CreateReceptionDto)
  reception!: CreateReceptionDto;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(2000)
  @ValidateNested({ each: true })
  @Type(() => ReplacementSackDto)
  sacks!: ReplacementSackDto[];

  @IsUUID()
  closeOperationId!: string;

  @ValidateNested()
  @Type(() => ReplacementSettlementDto)
  settlement!: ReplacementSettlementDto;
}
