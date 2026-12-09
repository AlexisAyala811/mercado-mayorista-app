import { useEffect, useRef, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/components/text';
import { useRouter } from 'expo-router';
import * as Crypto from 'expo-crypto';
import { useSession } from '@/features/auth/session/session-provider';
import { loadMessagingAlerts, loadRecipients, loadShareHistory, recordShareAttempt, type FinancialAlert, type Recipient, type ShareAttempt, type ShareInput } from '@/services/api/messaging-api';
import { downloadAttachmentCopy, pickAttachment, releaseAttachment, requestAttachmentShare, type Attachment } from '@/services/messaging/attachment-sharing';
import { AppButton, AppCard, AppScreen, ChoiceDialog, EmptyState, FeedbackState, FormField, LoadingState, ScreenHeader, SelectionField } from '@/ui/components';
import { band, color, figureFontFamily, rule, spacing, typography } from '@/ui/tokens';
import { formatMoney } from '@/domain/reception/reception';
import { formatCivilDate, formatInstantDateTime, formatLimaDateInput, parseDateInput } from '@/domain/shared/date';

// Spec 031 (RQ-31-08): the state of each attempt in plain words.
const labels = { prepared: 'Preparado', sharing_requested: 'Abierto para enviar', failed: 'No se pudo abrir' };
const megabytes = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} MB`;
export function MessagingScreen() {
  const { session } = useSession();
  return session?.user.role === 'wholesaler' ? <MessagingWorkspace key={session.accessToken} /> : null;
}
function MessagingWorkspace() {
  const { session } = useSession();
  const token = session?.accessToken ?? '';
  const router = useRouter();
  const today = formatCivilDate(formatLimaDateInput());
  const [asOf, setAsOf] = useState(today);
  const [through, setThrough] = useState(today);
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [recipient, setRecipient] = useState<Recipient | null>(null);
  const [channel, setChannel] = useState<'whatsapp' | 'email'>('whatsapp');
  const [attachment, setAttachment] = useState<Attachment | null>(null);
  const [history, setHistory] = useState<ShareAttempt[]>([]);
  const [alerts, setAlerts] = useState<FinancialAlert[] | null>(null);
  const [alertCut, setAlertCut] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [choosing, setChoosing] = useState(false);
  const [pendingResult, setPendingResult] = useState<ShareInput | null>(null);
  const active = useRef(true);
  const processing = useRef(false);
  const currentFile = useRef<Attachment | null>(null);
  const attempt = useRef<ShareInput | null>(null);
  const blocked = useRef(false);
  const [used, setUsed] = useState(false);
  useEffect(() => { active.current = true; return () => { active.current = false; if (currentFile.current) releaseAttachment(currentFile.current); }; }, []);
  async function reportError(cause: unknown) {
    if (!active.current) return;
    setError(cause instanceof Error ? cause.message : 'No se pudo completar la operación.');
  }
  async function load() {
    if (processing.current) return;
    processing.current = true; setLoading(true); setError(null);
    try {
      const [people, records] = await Promise.all([loadRecipients(token), loadShareHistory(token)]);
      if (active.current) { setRecipients(people); setHistory(records); }
    } catch (cause) { await reportError(cause); }
    finally { processing.current = false; if (active.current) setLoading(false); }
  }
  useEffect(() => {
    let ignore = false;
    processing.current = true;
    Promise.all([loadRecipients(token), loadShareHistory(token)]).then(([people, records]) => {
      if (!ignore && active.current) { setRecipients(people); setHistory(records); }
    }).catch(cause => {
      // The API client handles rejected credentials with the token-scoped session listener.
      if (!ignore && active.current) setError(cause instanceof Error ? cause.message : 'No se pudo cargar la mensajería.');
    }).finally(() => {
      if (!ignore) { processing.current = false; if (active.current) setLoading(false); }
    });
    return () => { ignore = true; };
  }, [token]);
  function clearPreparation() { attempt.current = null; blocked.current = false; setUsed(false); setFeedback(null); setError(null); }
  async function selectFile() {
    if (processing.current) return;
    processing.current = true; setBusy(true); setError(null);
    try {
      const next = await pickAttachment();
      if (!next) return;
      if (!active.current) { releaseAttachment(next); return; }
      if (currentFile.current) releaseAttachment(currentFile.current);
      currentFile.current = next; setAttachment(next); clearPreparation();
    } catch (cause) { await reportError(cause); }
    finally { processing.current = false; if (active.current) setBusy(false); }
  }
  async function share() {
    if (processing.current || blocked.current || !attachment || !recipient) return;
    processing.current = true; setBusy(true); setError(null); setFeedback(null);
    const input: ShareInput = attempt.current ?? { clientOperationId: Crypto.randomUUID(), recipientId: recipient.id, recipientKind: recipient.kind, channel, filename: attachment.filename, mimeType: attachment.mimeType, sizeBytes: attachment.sizeBytes, state: 'prepared' };
    attempt.current = input;
    let outcome: ShareInput['state'] | null = null;
    let selectorStarted = false;
    try {
      const prepared = await recordShareAttempt(token, input);
      if (!active.current) return;
      if (prepared.state !== 'prepared') { blocked.current = true; setUsed(true); throw new Error('Este intento ya tiene un resultado. Selecciona de nuevo el archivo para otro intento.'); }
      selectorStarted = true;
      const result = await requestAttachmentShare(attachment, recipient.name, () => active.current);
      if (!active.current) return;
      if (result !== 'sharing_requested') {
        setFeedback(result === 'downloaded' ? 'Archivo descargado. Adjunta el archivo manualmente en WhatsApp o correo. El registro permanece preparado.' : 'Compartición cancelada. El archivo sigue preparado.');
        return;
      }
      outcome = 'sharing_requested'; blocked.current = true; setUsed(true);
      const update = { ...input, state: outcome };
      setPendingResult(update);
      await recordShareAttempt(token, update);
      if (active.current) { setPendingResult(null); setFeedback('Compartición solicitada. Comprueba el destinatario y el envío en la aplicación externa; Mercado no verifica la entrega.'); }
    } catch (cause) {
      if (active.current && selectorStarted && !outcome) {
        blocked.current = true; setUsed(true);
        const update: ShareInput = { ...input, state: 'failed' }; setPendingResult(update);
        try { await recordShareAttempt(token, update); if (active.current) setPendingResult(null); } catch { /* Retain pending metadata; never re-open the selector automatically. */ }
      }
      await reportError(cause);
    } finally {
      processing.current = false;
      if (active.current) {
        setBusy(false);
        try { const records = await loadShareHistory(token); if (active.current) setHistory(records); } catch { /* The action result remains visible. */ }
      }
    }
  }
  async function retryRecord() {
    if (!pendingResult || processing.current) return;
    processing.current = true; setBusy(true); setError(null);
    try { const saved = await recordShareAttempt(token, pendingResult); if (active.current) { setHistory(rows => [saved, ...rows.filter(row => row.id !== saved.id)]); setPendingResult(null); setFeedback('Estado del intento conservado. No se volvió a abrir la aplicación externa.'); } }
    catch (cause) { await reportError(cause); }
    finally { processing.current = false; if (active.current) setBusy(false); }
  }
  function downloadCopy() {
    if (processing.current || !attachment) return;
    setError(null);
    try {
      downloadAttachmentCopy(attachment);
      setFeedback('Copia descargada. Adjúntala manualmente en WhatsApp o correo. Esta descarga no confirma compartición ni cambia el estado del intento.');
    } catch (cause) { void reportError(cause); }
  }
  async function queryAlerts() {
    if (processing.current) return;
    // Spec 025: typed as dd/mm/aaaa, sent as aaaa-mm-dd.
    const cut = parseDateInput(asOf);
    const until = parseDateInput(through);
    if (!cut || !until) { setError('Ingresa fechas válidas con el formato dd/mm/aaaa.'); return; }
    processing.current = true; setBusy(true); setError(null); setAlerts(null); setAlertCut(null);
    try { const result = await loadMessagingAlerts(token, cut, until); if (active.current) { setAlerts(result.accountAlerts); setAlertCut(`${asOf} hasta ${through}`); } }
    catch (cause) { await reportError(cause); }
    finally { processing.current = false; if (active.current) setBusy(false); }
  }
  if (!session) return null;
  return <AppScreen contentContainerStyle={styles.screen}>
    <ScreenHeader eyebrow="Comunicación comercial" title="Mensajería y notificaciones" description="Elige un archivo y envíalo por WhatsApp o correo. El envío lo confirmas en esa aplicación." />
    {loading ? <LoadingState label="Cargando destinatarios e historial" /> : null}
    {error ? <FeedbackState title="Revisa la operación" message={error} tone="error" /> : null}
    {feedback ? <FeedbackState title="Estado del archivo" message={feedback} /> : null}
    {pendingResult ? <FeedbackState title="Falta guardar el resultado" message="El servidor aún no guardó cómo terminó el envío. Reintentar no vuelve a abrir WhatsApp ni el correo." actionLabel="Reintentar registro" onAction={() => void retryRecord()} /> : null}
    {/* Spec 031 (RQ-31-01, RQ-31-06, RQ-31-07, RQ-31-08): the channel is a
        text tab, secondary actions are text, one filled button sends, and the
        lists are rows over rules. */}
    <AppCard title="Enviar un archivo">
      <View style={styles.narrow}><SelectionField label="Cliente o proveedor" value={recipient ? `${recipient.name} (${recipient.kind === 'buyer' ? 'Cliente' : 'Proveedor'})` : undefined} placeholder="Elige un cliente o proveedor" disabled={busy || loading || Boolean(pendingResult)} onPress={() => setChoosing(true)} /></View>
      {recipient?.phone ? <Text style={styles.text}>Teléfono: {recipient.phone}. Revísalo antes de enviar.</Text> : null}
      <View style={styles.tabs}><Text style={styles.label}>Enviar por:</Text>{(['whatsapp', 'email'] as const).map(value => <AppButton key={value} appearance="stitch-chip" accessibilityState={{ checked: channel === value }} displayLabel={value === 'whatsapp' ? 'WhatsApp' : 'Correo'} label={value === 'whatsapp' ? 'Preparar para WhatsApp' : 'Preparar para correo'} tone="secondary" disabled={busy || Boolean(pendingResult)} onPress={() => { setChannel(value); clearPreparation(); }} />)}</View>
      <View style={styles.file}>
        <AppButton appearance="stitch-action" displayLabel={attachment ? 'Cambiar archivo' : 'Elegir archivo (PDF, Word o imagen)'} label="Seleccionar PDF, Word o imagen" disabled={busy || loading || Boolean(pendingResult)} tone="secondary" onPress={() => void selectFile()} />
        {attachment ? <Text style={styles.fileName}>{attachment.filename} · {megabytes(attachment.sizeBytes)}</Text> : <Text style={styles.text}>Hasta 20 MB. El archivo no se guarda en el servidor.</Text>}
      </View>
      {Platform.OS === 'web' ? <View style={styles.start}><AppButton appearance="stitch-action" label="Descargar copia" tone="secondary" disabled={busy || loading || !attachment || Boolean(pendingResult)} onPress={downloadCopy} /></View> : null}
      <View style={styles.send}>
        <AppButton displayLabel={busy ? 'Preparando…' : channel === 'whatsapp' ? 'Enviar por WhatsApp' : 'Enviar por correo'} label={busy ? 'Preparando…' : 'Revisado: abrir selector para compartir'} disabled={busy || loading || !attachment || !recipient || used || Boolean(pendingResult)} onPress={() => void share()} />
        <AppButton appearance="stitch-action" label="Ver comprobantes ›" tone="secondary" disabled={busy} onPress={() => router.push('/receipts')} />
      </View>
      <Text style={styles.text}>Se abre la hoja de compartir del equipo. Elige ahí WhatsApp o el correo y revisa el contacto; la app no confirma la entrega.</Text>
    </AppCard>
    <AppCard title="Avisos de pagos y cobros">
      <View style={styles.fields}>
        <View style={styles.field}><FormField label="Fecha de corte (dd/mm/aaaa)" placeholder="dd/mm/aaaa" value={asOf} editable={!busy} onChangeText={value => { setAsOf(value); setAlerts(null); setAlertCut(null); }} /></View>
        <View style={styles.field}><FormField label="Vencimientos hasta (dd/mm/aaaa)" placeholder="dd/mm/aaaa" value={through} editable={!busy} onChangeText={value => { setThrough(value); setAlerts(null); setAlertCut(null); }} /></View>
        <AppButton appearance="stitch-action" label="Consultar avisos" disabled={busy || loading} tone="secondary" onPress={() => void queryAlerts()} />
      </View>
      {alertCut ? <Text style={styles.text}>Corte: {alertCut}. Los avisos no registran pagos.</Text> : null}
      {alerts?.length ? <View>{alerts.map((row, index) => <View key={row.installmentId} style={[styles.row, index % 2 === 1 && styles.rowBand]}>
        <View style={styles.copy}><Text style={styles.rowTitle}>{row.counterpartyName ?? (row.kind === 'payable' ? 'Proveedor' : 'Comprador')}</Text><Text style={styles.meta}>{row.kind === 'payable' ? 'Por pagar' : 'Por cobrar'} · {row.status === 'overdue' ? 'Vencida' : 'Por vencer'} · Vence: {formatCivilDate(row.dueOn)} · Ref. #{row.accountId.slice(0, 8).toUpperCase()}</Text></View>
        <Text style={[styles.amount, row.status === 'overdue' && styles.overdue]}>{formatMoney(row.balanceCents)}</Text>
      </View>)}</View> : alerts ? <EmptyState title="Sin avisos en este corte" message="No hay cuotas abiertas en esas fechas." /> : null}
    </AppCard>
    <AppCard title="Archivos enviados" description="Los últimos 50. Se guarda el nombre del archivo, no su contenido.">
      <View style={styles.start}><AppButton appearance="stitch-action" label="Actualizar destinatarios e historial" displayLabel="Actualizar" tone="secondary" disabled={busy || loading} onPress={() => void load()} /></View>
      {history.length ? <View>{history.map((row, index) => <View key={row.id} style={[styles.row, index % 2 === 1 && styles.rowBand]}>
        <View style={styles.copy}><Text style={styles.rowTitle}>{row.recipientName}</Text><Text style={styles.meta}>{row.filename} · {row.channel === 'email' ? 'Correo' : 'WhatsApp'} · {formatInstantDateTime(row.createdAt)} (Lima)</Text></View>
        <Text style={[styles.state, row.state === 'failed' && styles.overdue]}>{labels[row.state]}</Text>
      </View>)}</View> : null}
      {!loading && !history.length ? <EmptyState title="Sin archivos enviados" message="Aquí aparecerán los archivos que envíes." /> : null}
    </AppCard>
    <ChoiceDialog title="Selecciona cliente o proveedor" visible={choosing} choices={recipients.map(value => ({ id: `${value.kind}:${value.id}`, label: value.name, supportingText: value.kind === 'buyer' ? 'Cliente' : 'Proveedor' }))} onClose={() => setChoosing(false)} onSelect={choice => { const value = recipients.find(item => `${item.kind}:${item.id}` === choice.id); if (value) { setRecipient(value); clearPreparation(); } setChoosing(false); }} />
  </AppScreen>;
}
const styles = StyleSheet.create({
  screen: { gap: spacing.lg }, start: { alignSelf: 'flex-start' }, narrow: { maxWidth: 560 },
  tabs: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  label: { color: color.textSecondary, fontSize: 14, fontWeight: '700' },
  file: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  fileName: { color: color.textPrimary, ...typography.bodySmall, fontWeight: '600' },
  send: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg },
  fields: { alignItems: 'flex-end', flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  field: { flexBasis: 240, flexGrow: 1, minWidth: 0 },
  text: { color: color.textSecondary, ...typography.bodySmall },
  row: { alignItems: 'center', borderBottomColor: rule.color, borderBottomWidth: rule.width, flexDirection: 'row', gap: spacing.md, minHeight: 56, paddingHorizontal: 8, paddingVertical: 8 },
  rowBand: { backgroundColor: band },
  copy: { flex: 1, gap: 2, minWidth: 0 },
  rowTitle: { color: color.textPrimary, fontSize: 16, fontWeight: '700' },
  meta: { color: color.textSecondary, ...typography.bodySmall },
  amount: { color: color.textPrimary, fontFamily: figureFontFamily, fontSize: 17, fontVariant: ['tabular-nums'], fontWeight: '700' },
  overdue: { color: color.danger },
  state: { color: color.textPrimary, fontSize: 14, fontWeight: '700' },
});
