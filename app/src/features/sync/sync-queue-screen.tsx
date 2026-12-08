import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/ui/components/text';
import { useRouter, type Href } from 'expo-router';
import { recoverLocalReception } from '@/domain/reception/local-reception-recovery';
import { useSyncQueue } from './sync-queue-provider';
import { useSession } from '@/features/auth/session/session-provider';
import { retiredContractReason } from '@/domain/sync/retired-contract';
import { operationIdConflict } from '@/domain/sync/sync-operation';
import { AppButton, AppCard, AppScreen, EmptyState, FeedbackState, FormField, LoadingState, ScreenHeader } from '@/ui/components';
import { band, color, rule, spacing, typography } from '@/ui/tokens';
import { syncOperationLabel } from '@/ui/operation-labels';
import { formatCivilDate, formatInstantDateTime } from '@/domain/shared/date';

export function SyncQueueScreen() {
  const router = useRouter();
  const {isOfflineSession,retryBootstrap}=useSession();
  const { isLoadingQueue, reloadQueue, queueError, operations, pendingCount, retry, synchronize, discard, resendAsNew } = useSyncQueue();
  const [target, setTarget] = useState<string | null>(null);
  const [resendTarget, setResendTarget] = useState<string | null>(null);
  const [reason, setReason] = useState('');
  const [busy,setBusy]=useState(false);
  const [error, setError] = useState<string | null>(null);
  async function run(action:()=>Promise<void>){if(busy)return;setBusy(true);setError(null);try{await action()}catch(cause){setError(cause instanceof Error?cause.message:'No se pudo completar la sincronización.')}finally{setBusy(false)}}
  async function synchronizeAndRevalidate() {await synchronize();if(isOfflineSession)retryBootstrap();}
  async function retryAndRevalidate(id:string) {await retry(id);if(isOfflineSession)retryBootstrap();}
  async function confirmDiscard() { if (!target || !reason.trim()) { setError('Indica el motivo del descarte.'); return; } try { await discard(target, reason); setTarget(null); setReason(''); } catch (cause) { setError(cause instanceof Error ? cause.message : 'No se pudo descartar.'); } }
  return <AppScreen contentContainerStyle={styles.screen}>
    <ScreenHeader eyebrow="Sincronización" title="Operaciones del dispositivo" description="Lo que esta tablet guardó y si el servidor ya lo confirmó. Lo pendiente cuenta solo cuando el servidor lo confirma." />
    <View style={styles.top}><AppButton disabled={busy||!pendingCount||Boolean(queueError)} label={busy?'Procesando…':'Sincronizar pendientes'} onPress={() => void run(synchronizeAndRevalidate)} /></View>
    {isOfflineSession?<FeedbackState title="Sesión local" message="Puedes comprobar la sesión central aunque no tengas operaciones pendientes." actionLabel="Revalidar sesión" onAction={retryBootstrap}/>:null}
    {queueError ? <FeedbackState title="No se pudieron recuperar los pendientes" message={queueError} tone="error" actionLabel="Reintentar lectura" onAction={()=>void run(reloadQueue)} /> : null}
    {error ? <FeedbackState title="No se pudo completar" message={error} tone="error" /> : null}
    {isLoadingQueue?<LoadingState label="Recuperando operaciones del dispositivo"/>:null}
    {!isLoadingQueue && !queueError ? operations.filter(item => item.type === 'reception.create').map(item => {
      const recovery = recoverLocalReception(operations, item.id, false);
      const confirmed = recoverLocalReception(operations, item.id).kind === 'central';
      return recovery.kind === 'open' ? <AppCard key={`resume-${item.id}`} title={confirmed ? 'Recepción guardada en este dispositivo' : 'Recepción local abierta'} description={`${formatCivilDate(recovery.reception.receivedOn)} · ${recovery.reception.driverName ?? 'Sin conductor'}`}><Text style={styles.text}>{confirmed ? 'Consulta el estado central o recupera la copia local si estás sin conexión.' : 'Los cambios conservados aún requieren confirmación central.'}</Text><AppButton disabled={busy} label={confirmed ? 'Continuar recepción guardada' : recovery.reception.state === 'weighed' ? 'Continuar liquidación local' : 'Continuar pesaje local'} onPress={() => router.push({ pathname: '/purchase-flow', params: { receptionId: recovery.reception.id } } as Href)} /></AppCard> : null;
    }) : null}
    {/* Spec 031 (RQ-31-01, RQ-31-03, RQ-31-08): one row per operation, the
        state as a coloured word and the actions as text. */}
    {operations.length ? <AppCard title="Historial de la tablet">{operations.slice().reverse().map((item, index) => <View key={item.id} style={[styles.row, index % 2 === 1 && styles.rowBand]}>
      <View style={styles.line}>
        <Text style={[styles.state, tone(item.status)]}>{label(item.status)}</Text>
        <Text style={styles.what}>{syncOperationLabel(item.type)}</Text>
        <Text style={styles.text}>{formatInstantDateTime(item.createdAt)}{item.attempts > 1 ? ` · ${item.attempts} intentos` : ''}</Text>
      </View>
      {item.message ? <Text style={styles.error}>{item.message}</Text> : null}
      <View style={styles.actions}>
      {item.status === 'review' && item.conflictCode === operationIdConflict ? <AppButton appearance="stitch-action" disabled={busy} label="Reenviar como nueva" onPress={() => setResendTarget(item.id)} tone="secondary" />
        : ['pending', 'review'].includes(item.status) ? <AppButton appearance="stitch-action" disabled={busy} label={item.attempts<5&&!retiredContractReason(item)?'Reintentar':'Comprobar en el servidor'} onPress={() => void run(()=>retryAndRevalidate(item.id))} tone="secondary" /> : null}
      {resendTarget === item.id ? <FeedbackState title="¿Reenviar como operación nueva?" message="Se enviará con un código nuevo y el servidor la registrará como otra operación. Hazlo solo si comprobaste en el historial que no está registrada; si ya lo está, se duplicaría." actionLabel="Sí, reenviar como nueva" onAction={() => void run(async () => { await resendAsNew(item.id); setResendTarget(null); })} /> : null}
      {resendTarget === item.id ? <AppButton appearance="stitch-action" disabled={busy} label="Cancelar" onPress={() => setResendTarget(null)} tone="secondary" /> : null}
      {['pending', 'rejected', 'review'].includes(item.status) ? <AppButton appearance="stitch-action" disabled={busy} label="Descartar" onPress={() => setTarget(item.id)} tone="secondary" /> : null}
      </View>
      {target === item.id ? <><FormField label="Motivo del descarte" onChangeText={setReason} value={reason} /><View style={styles.start}><AppButton disabled={busy} label="Confirmar descarte" onPress={() => void run(confirmDiscard)} /></View></> : null}
    </View>)}</AppCard> : queueError||isLoadingQueue ? null : <EmptyState title="Sin operaciones locales" message="Esta tablet no tiene operaciones guardadas para tu usuario." />}
  </AppScreen>;
}
function tone(status: string) { return status === 'confirmed' ? styles.ok : ['rejected', 'review'].includes(status) ? styles.bad : status === 'discarded' ? styles.muted : styles.wait; }
function label(status: string) { return ({ pending: 'Pendiente', syncing: 'Sincronizando', confirmed: 'Confirmada', discarded: 'Descartada', rejected: 'Rechazada', review: 'Requiere revisión' } as Record<string, string>)[status] ?? status; }
const styles = StyleSheet.create({
  screen: { gap: spacing.xl }, top: { alignItems: 'flex-start' }, start: { alignSelf: 'flex-start' },
  row: { borderBottomColor: rule.color, borderBottomWidth: rule.width, gap: 4, paddingHorizontal: 8, paddingVertical: 10 },
  rowBand: { backgroundColor: band },
  line: { alignItems: 'baseline', flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  state: { fontSize: 15, fontWeight: '700', minWidth: 140 },
  what: { color: color.textPrimary, flexGrow: 1, fontSize: 15, fontWeight: '600' },
  ok: { color: color.success }, bad: { color: color.danger }, wait: { color: color.warning }, muted: { color: color.textSecondary },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  text: { color: color.textSecondary, ...typography.bodySmall }, error: { color: color.danger, ...typography.bodySmall },
});
