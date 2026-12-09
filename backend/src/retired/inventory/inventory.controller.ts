import {
  Controller,
  Get,
  GoneException,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole } from '../../modules/identity/entities/user.entity.js';
import { Roles } from '../../modules/identity/http/roles.decorator.js';
import { RolesGuard } from '../../modules/identity/http/roles.guard.js';
import { SessionAuthGuard } from '../../modules/identity/http/session-auth.guard.js';

// Keep historical URLs explicit; no retired endpoint reads or mutates stock.
@Controller('inventory')
@ApiTags('inventory')
@ApiBearerAuth('session')
@UseGuards(SessionAuthGuard, RolesGuard)
@Roles(UserRole.Wholesaler, UserRole.Assistant)
export class InventoryController {
  @Get('lots') @ApiOperation({ deprecated: true }) lots() {
    return retired();
  }
  @Get('lots/:id') @ApiOperation({ deprecated: true }) lot() {
    return retired();
  }
  @Get('lots/:id/movements') @ApiOperation({ deprecated: true }) movements() {
    return retired();
  }
  @Post('lots/:id/adjustments') @Roles(UserRole.Wholesaler) @ApiOperation({ deprecated: true }) adjust() {
    return retired();
  }
}
function retired(): never {
  throw new GoneException(
    'El control de existencias fue retirado. Consulta el historial de compras y ventas.',
  );
}
