// Spec 028: audit actions are stored as technical keys (`sale.voided`,
// `account.collection-recorded`); the screen shows them in Spanish.
import { formatMoney } from '@/domain/reception/reception';
import { formatKilograms } from '@/domain/reception/whole-kilograms';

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
    if (subject && verb) return `${subject}: ${agree(subject, verb)}`;
  }
  return action.replaceAll('.', ' · ').replaceAll('-', ' ');
}

export function auditActorLabel(event: { actorUserId: string | null; actorUsername?: string | null }): string {
  if (!event.actorUserId) return 'Sistema';
  return event.actorUsername ?? `Usuario #${event.actorUserId.slice(0, 8).toUpperCase()}`;
}

// Spec 031 (RQ-31-08): a single-word participle agrees with its subject
// («Venta: anulada», not «Venta: anulado»).
const feminine = new Set(['Cuenta', 'Compra', 'Calidad', 'Recepción', 'Venta', 'Estiba', 'Variedad', 'Cuadrilla', 'Procedencia']);
function agree(subject: string, verb: string): string {
  if (verb.includes(' ')) return verb;
  if (feminine.has(subject) && verb.endsWith('o')) return `${verb.slice(0, -1)}a`;
  if (!feminine.has(subject) && verb.endsWith('ada')) return `${verb.slice(0, -1)}o`;
  return verb;
}

// Spec 031 (RQ-31-08): what each record is about, in the words of the
// business, instead of the stored key (`receipt-document`, `sale`).
const resources: Record<string, string> = {
  sale: 'Venta',
  'sale-return': 'Devolución de venta',
  reception: 'Compra (pesaje)',
  'reception-sack': 'Saco',
  'purchase-settlement': 'Liquidación de compra',
  'account-payment': 'Pago o cobro',
  'receipt-document': 'Comprobante',
  'freight-settlement': 'Liquidación de flete',
  'stowage-entry': 'Estiba',
  'stowage-settlement': 'Liquidación de estiba',
  carrier: 'Carro',
  'work-group': 'Cuadrilla',
  delegation: 'Reemplazo',
  user: 'Usuario',
  session: 'Sesión',
  business: 'Negocio',
  'message-share-attempt': 'Mensaje',
  'http-request': 'Acceso denegado',
  commercial_quality: 'Calidad',
  commercial_origin: 'Procedencia',
  analytics_evaluation: 'Estimación de precios',
  analytics_publication: 'Predicción publicada',
  analytics_outcome: 'Resultado de predicción',
};

export function auditResourceLabel(resourceType: string): string {
  return resources[resourceType] ?? resourceType.replaceAll('_', ' ').replaceAll('-', ' ');
}

export const auditResourceChoices = Object.entries(resources).map(([id, label]) => ({ id, label }));

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Spec 031 (RQ-31-08): the details the business can read (reason, sack,
// amounts, kilos), without JSON, internal ids or hashes.
export function auditDetailsLine(details: Record<string, unknown>): string {
  const text = (value: unknown) => (typeof value === 'string' || typeof value === 'number' ? String(value) : null);
  const parts: string[] = [];
  const add = (key: string, render: (value: string) => string) => {
    const value = text(details[key]);
    if (value !== null && value !== '' && !uuid.test(value)) parts.push(render(value));
  };
  add('reason', (v) => `Motivo: ${v}`);
  add('sequence', (v) => `Saco ${v}`);
  add('amountCents', (v) => `Monto: ${formatMoney(v)}`);
  add('totalAmountCents', (v) => `Total: ${formatMoney(v)}`);
  add('sackCount', (v) => `${v} ${v === '1' ? 'saco' : 'sacos'}`);
  add('totalWeightKg', (v) => formatKilograms(v));
  add('varietyCount', (v) => `${v} ${v === '1' ? 'variedad' : 'variedades'}`);
  add('entryCount', (v) => `${v} ${v === '1' ? 'registro' : 'registros'}`);
  add('revokedSessions', (v) => `${v} ${v === '1' ? 'sesión cerrada' : 'sesiones cerradas'}`);
  add('filename', (v) => `Archivo: ${v}`);
  add('channelIntended', (v) => `Canal: ${v === 'email' ? 'correo' : v === 'whatsapp' ? 'WhatsApp' : v}`);
  return parts.join(' · ');
}
