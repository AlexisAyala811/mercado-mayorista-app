import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

import { AuditService } from '../../shared/audit/audit.service.js';
import { auditForeignAccess } from '../../shared/audit/foreign-access.js';
import { SaleEntity } from './entities/sale.entity.js';
import {
  SalesHistoryFilterDto,
  SalesHistoryQueryDto,
} from './http/sales-history-query.dto.js';
import type { SessionIdentity } from '../identity/application/ports/session-identity-reader.js';
import { UserRole } from '../identity/entities/user.entity.js';
import { CurrentIdentity } from '../identity/http/current-identity.decorator.js';
import { Roles } from '../identity/http/roles.decorator.js';
import { RolesGuard } from '../identity/http/roles.guard.js';
import { SessionAuthGuard } from '../identity/http/session-auth.guard.js';
import {
  CreateCommercialReturnDto,
  CreateSaleDto,
  ReplaceSaleDto,
  VoidSaleDto,
} from './http/sale.dto.js';
import { SaleReturnsService } from './sale-returns.service.js';
import { SalesService } from './sales.service.js';

@Controller('sales')
@ApiTags('sales')
@ApiBearerAuth('session')
@UseGuards(SessionAuthGuard, RolesGuard)
@Roles(UserRole.Wholesaler, UserRole.Assistant)
export class SalesController {
  constructor(
    private readonly sales: SalesService,
    private readonly saleReturns: SaleReturnsService,
    private readonly audit: AuditService,
  ) {}

  @Get()
  @Roles(UserRole.Wholesaler)
  list(
    @CurrentIdentity() identity: SessionIdentity,
    @Query() page: SalesHistoryQueryDto,
  ) {
    return this.sales.list(identity.businessId, page);
  }

  // Spec 011 (RQ-ST05): counts and totals of «Ver ventas» for the filters.
  @Get('summary')
  @Roles(UserRole.Wholesaler)
  summary(
    @CurrentIdentity() identity: SessionIdentity,
    @Query() filters: SalesHistoryFilterDto,
  ) {
    return this.sales.summary(identity.businessId, filters);
  }

  @Get(':id')
  get(
    @CurrentIdentity() identity: SessionIdentity,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return auditForeignAccess(
      this.audit,
      identity,
      SaleEntity,
      id,
      'sale',
      () => this.sales.get(identity.businessId, id),
    );
  }

  @Post()
  create(
    @CurrentIdentity() identity: SessionIdentity,
    @Body() input: CreateSaleDto,
  ) {
    return this.sales.create(identity, input);
  }

  @Post(':id/void')
  @Roles(UserRole.Wholesaler)
  void(
    @CurrentIdentity() identity: SessionIdentity,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: VoidSaleDto,
  ) {
    return this.sales.void(identity, id, input);
  }

  @Post(':id/replace')
  @Roles(UserRole.Wholesaler)
  replace(
    @CurrentIdentity() identity: SessionIdentity,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: ReplaceSaleDto,
  ) {
    return this.sales.replace(identity, id, input);
  }

  @Post(':id/commercial-returns')
  @Roles(UserRole.Wholesaler)
  commercialReturn(
    @CurrentIdentity() identity: SessionIdentity,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() input: CreateCommercialReturnDto,
  ) {
    return this.saleReturns.create(identity, id, input);
  }
}
