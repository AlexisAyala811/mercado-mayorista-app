import { auditActionLabel, auditActorLabel } from '@/domain/audit/audit-labels';

describe('spec 028: audit in Spanish', () => {
  it('translates known actions and composes subject and verb', () => {
    expect(auditActionLabel('sale.voided')).toBe('Venta: anulada');
    expect(auditActionLabel('carrier.created')).toBe('Transportista: creado');
    expect(auditActionLabel('account.collection-recorded')).toBe('Cuenta: cobro registrado');
    expect(auditActionLabel('reception.sack-added')).toBe('Recepción: saco añadido');
    expect(auditActionLabel('session.created')).toBe('Inicio de sesión');
    expect(auditActionLabel('authorization.denied')).toBe('Acción no permitida (denegada)');
  });

  it('falls back to a readable form for an unknown action', () => {
    expect(auditActionLabel('future.something-new')).toBe('future · something new');
  });

  it('names the responsible user, or a short reference when the name is missing', () => {
    expect(auditActorLabel({ actorUserId: null })).toBe('Sistema');
    expect(auditActorLabel({ actorUserId: 'df31975d-f3a8-4c01-9993-afce887980e3', actorUsername: 'Demo123' })).toBe('Demo123');
    expect(auditActorLabel({ actorUserId: 'df31975d-f3a8-4c01-9993-afce887980e3' })).toBe('Usuario #DF31975D');
  });
});
