// Spec 028: audit actions are stored as technical keys (`sale.voided`,
// `account.collection-recorded`); the screen shows them in Spanish.

const exact: Record<string, string> = {
  'authorization.denied': 'Acción no permitida (denegada)',
  'authorization.cross-business-denied': 'Acceso a otro negocio denegado',
  'authorization.delegation-denied': 'Reemplazo no vigente (denegado)',
  'session.created': 'Inicio de sesión',
  'session.revoked': 'Cierre de sesión',
  'user.password-changed': 'Contraseña cambiada',
  'sale.commercial-return.confirmed': 'Devolución comercial registrada',
  'analytics.evaluation.created': 'Evaluación de precios creada',
  'analytics.outcome.saved': 'Resultado de predicción guardado',
  'analytics.prediction.published': 'Predicción publicada',
};

const subjects: Record<string, string> = {
  account: 'Cuenta',
  assistant: 'Encargado',
  buyer: 'Comprador',
  carrier: 'Transportista',
  delegation: 'Reemplazo',
  freight: 'Flete',
  merchant: 'Comerciante',
  messaging: 'Mensaje',
  origin: 'Procedencia',
  provider: 'Proveedor',
  purchase: 'Compra',
  quality: 'Calidad',
  receipt: 'Comprobante',
  reception: 'Recepción',
  sale: 'Venta',
  stowage: 'Estiba',
  variety: 'Variedad',
  vehicle: 'Vehículo',
  'work-group': 'Cuadrilla',
};

const verbs: Record<string, string> = {
  accessed: 'consultado',
  'closed-sack-corrected': 'saco corregido tras el cierre',
  'collection-recorded': 'cobro registrado',
  confirmed: 'confirmada',
  created: 'creado',
  deactivated: 'desactivado',
  'entry-created': 'registro creado',
  generated: 'generado',
  'password-reset': 'contraseña restablecida',
  'payment-recorded': 'pago registrado',
  'payment-reversed': 'pago revertido',
  reactivated: 'reactivado',
  revoked: 'revocado',
  'sack-added': 'saco añadido',
  'sack-corrected': 'saco corregido',
  'sack-voided': 'saco anulado',
  'sessions-revoked': 'sesiones cerradas',
  settled: 'liquidado',
  suspended: 'suspendido',
  updated: 'actualizado',
  voided: 'anulado',
  'weighing-closed': 'pesaje cerrado',
};

export function auditActionLabel(action: string): string {
  if (exact[action]) return exact[action];
  const dot = action.indexOf('.');
  if (dot > 0) {
    const subject = subjects[action.slice(0, dot)];
    const verb = verbs[action.slice(dot + 1)];
    if (subject && verb) return `${subject}: ${verb}`;
  }
  return action.replaceAll('.', ' · ').replaceAll('-', ' ');
}

export function auditActorLabel(event: { actorUserId: string | null; actorUsername?: string | null }): string {
  if (!event.actorUserId) return 'Sistema';
  return event.actorUsername ?? `Usuario #${event.actorUserId.slice(0, 8).toUpperCase()}`;
}
