import 'reflect-metadata';

import { AccountsController } from '../../accounts/accounts.controller.js';
import { BuyerStatementController } from '../../documents/buyer-statement/buyer-statement.controller.js';
import { ReceiptHistoryController } from '../../documents/receipt-history.controller.js';
import { ReceiptsController } from '../../documents/receipts.controller.js';
import { FreightController } from '../../logistics-costs/freight/freight.controller.js';
import { LogisticsController } from '../../logistics-costs/logistics/logistics.controller.js';
import { StowageController } from '../../logistics-costs/stowage/stowage.controller.js';
import { MessagingController } from '../../messaging/messaging.controller.js';
import { PurchaseController } from '../../reception-and-purchases/purchase/purchase.controller.js';
import { ReceptionController } from '../../reception-and-purchases/reception/reception.controller.js';
import { AnalyticsEvaluationController } from '../../reports-and-analytics/analytics/analytics-evaluation.controller.js';
import { AnalyticsPublicationController } from '../../reports-and-analytics/analytics/analytics-publication.controller.js';
import { AnalyticsController } from '../../reports-and-analytics/analytics/analytics.controller.js';
import { ReportsController } from '../../reports-and-analytics/reports/reports.controller.js';
import { SalesController } from '../../sales/sales.controller.js';
import { AuditController } from '../../../shared/audit/audit.controller.js';
import { CatalogController } from '../../../shared/catalog/catalog.controller.js';
import { CharacteristicsController } from '../../../shared/catalog/characteristics.controller.js';
import { OperationsController } from '../../../shared/operations/operations.controller.js';
import { UserRole } from '../entities/user.entity.js';
import { IdentityAdministrationController } from './identity-administration.controller.js';
import { rolesMetadataKey } from './roles.decorator.js';

// Nest stores the HTTP verb as the RequestMethod enum value.
const verbs: Record<number, string> = {
  0: 'GET',
  1: 'POST',
  2: 'PUT',
  3: 'DELETE',
  4: 'PATCH',
};

type Controller = new (...args: never[]) => object;

// The authorization matrix (docs/01-analisis-de-sistema/01-actores.md) lets the
// Encargado register weighings, purchases and sales and pick existing
// references. It gives the Encargado no history, documents, accounts, reports,
// messaging, audit or administration. The browser app already hides those
// screens; this test pins the same rule in the API, which is the real control.
const businessControllers: Controller[] = [
  AccountsController,
  AnalyticsController,
  AnalyticsEvaluationController,
  AnalyticsPublicationController,
  AuditController,
  BuyerStatementController,
  CatalogController,
  CharacteristicsController,
  FreightController,
  IdentityAdministrationController,
  LogisticsController,
  MessagingController,
  OperationsController,
  PurchaseController,
  ReceiptHistoryController,
  ReceiptsController,
  ReceptionController,
  ReportsController,
  SalesController,
  StowageController,
];

function routesOpenToAssistant() {
  const routes: string[] = [];
  for (const controller of businessControllers) {
    const prefix = Reflect.getMetadata('path', controller) as string;
    const classRoles = Reflect.getMetadata(rolesMetadataKey, controller) as
      | UserRole[]
      | undefined;
    for (const name of Object.getOwnPropertyNames(controller.prototype)) {
      const handler = (controller.prototype as Record<string, unknown>)[name];
      if (typeof handler !== 'function' || name === 'constructor') continue;
      const verb = Reflect.getMetadata('method', handler) as number | undefined;
      if (verb === undefined) continue;
      const path = Reflect.getMetadata('path', handler) as string;
      const roles =
        (Reflect.getMetadata(rolesMetadataKey, handler) as
          | UserRole[]
          | undefined) ?? classRoles;
      // A route without roles is open to every business user.
      if (roles && !roles.includes(UserRole.Assistant)) continue;
      const url = `/${prefix}/${path === '/' ? '' : path}`
        .replace(/\/+/g, '/')
        .replace(/\/$/, '');
      routes.push(`${verbs[verb]} ${url}`);
    }
  }
  return routes.sort();
}

describe('routes open to the Encargado', () => {
  it('are only the registration flows and reference selection', () => {
    expect(routesOpenToAssistant()).toEqual(
      [
        'GET /catalog/buyers',
        'GET /catalog/origins',
        'GET /catalog/providers',
        'GET /catalog/qualities',
        'GET /catalog/varieties',
        'GET /logistics/carriers',
        'GET /logistics/vehicles',
        'GET /operations/:clientOperationId',
        'GET /purchases/receptions/:receptionId/settlement',
        'GET /purchases/receptions/:receptionId/settlement-groups',
        'GET /receptions/:id',
        'GET /receptions/:id/sacks',
        'GET /sales/:id',
        'PATCH /receptions/:id/sacks/:sackId',
        'POST /purchases/receptions/:receptionId/settlement',
        'POST /receptions',
        'POST /receptions/:id/close-weighing',
        'POST /receptions/:id/sacks',
        'POST /receptions/:id/sacks/:sackId/void',
        'POST /sales',
      ].sort(),
    );
  });
});
