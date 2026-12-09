import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/ui/components/text';

import { useSession } from '@/features/auth/session/session-provider';
import {
  createAssistant,
  createDelegation,
  deactivateAssistant,
  listAssistants,
  listDelegations,
  resetAssistantPassword,
  revokeDelegation,
  type Assistant,
  type Delegation,
} from '@/services/api/administration-api';
import { AppButton, AppCard, AppScreen, ConfirmationDialog, EmptyState, FeedbackState, FormField, LoadingState, ScreenHeader } from '@/ui/components';
import { band, color, rule, spacing, typography } from '@/ui/tokens';
import { formatReplacementTime, replacementDurations, replacementWindow, replacementWindowFromNow, type ReplacementDuration } from '@/domain/administration/replacement-window';
import { formatInstantDateTime } from '@/domain/shared/date';

type Confirmation = { kind: 'deactivate'; assistant: Assistant } | { kind: 'revoke'; delegation: Delegation } | null;

export function AdministrationScreen() {
  const { session } = useSession();
  const token = session?.accessToken ?? '';
  const [assistants, setAssistants] = useState<Assistant[]>([]);
  const [delegations, setDelegations] = useState<Delegation[]>([]);
  const [selected, setSelected] = useState<Assistant | null>(null);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [duration, setDuration] = useState<ReplacementDuration>(8);
  const [reason, setReason] = useState('');
  const [confirmation, setConfirmation] = useState<Confirmation>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [renderTime] = useState(() => Date.now());

  async function load() {
    try {
      const [users, replacements] = await Promise.all([listAssistants(token), listDelegations(token)]);
      setAssistants(users.items);
      setDelegations(replacements.items);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'No se pudo cargar la administración.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    Promise.all([listAssistants(token), listDelegations(token)])
      .then(([users, replacements]) => {
        if (active) { setAssistants(users.items); setDelegations(replacements.items); }
      })
      .catch((requestError) => { if (active) setError(requestError instanceof Error ? requestError.message : 'No se pudo cargar la administración.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [token]);

  async function addAssistant() {
    if (!username.trim() || password.length < 12) {
      setError('Ingresa un usuario y una contraseña de al menos 12 caracteres.');
      return;
    }
    await execute(async () => {
      await createAssistant(token, { username: username.trim(), password });
      setUsername(''); setPassword(''); setSuccess('Encargado creado.');
    });
  }

  async function changePassword(assistant: Assistant) {
    if (password.length < 12) { setError('La nueva contraseña debe tener al menos 12 caracteres.'); return; }
    await execute(async () => {
      await resetAssistantPassword(token, assistant.id, password);
      setPassword(''); setSuccess('Contraseña restablecida y sesiones anteriores revocadas.');
    });
  }

  async function addDelegation() {
    if (!selected) { setError('Selecciona un Encargado.'); return; }
    // The window starts when the Wholesaler confirms (spec 011, CL-FM17).
    const window = replacementWindowFromNow(duration);
    await execute(async () => {
      await createDelegation(token, selected.id, { ...window, reason: reason.trim() || undefined });
      setReason(''); setSuccess('Reemplazo autorizado.');
    });
  }

  async function confirmAction() {
    if (!confirmation) return;
    const current = confirmation;
    setConfirmation(null);
    await execute(async () => {
      if (current.kind === 'deactivate') await deactivateAssistant(token, current.assistant.id);
      else await revokeDelegation(token, current.delegation.id);
      setSuccess(current.kind === 'deactivate' ? 'Encargado desactivado.' : 'Reemplazo revocado.');
    });
  }

  async function execute(action: () => Promise<void>) {
    setBusy(true); setError(null); setSuccess(null);
    try { await action(); await load(); }
    catch (requestError) { setError(requestError instanceof Error ? requestError.message : 'No se pudo completar la operación.'); }
    finally { setBusy(false); }
  }

  if (!session || session.user.role !== 'wholesaler') return null;
  if (loading) return <AppScreen contentContainerStyle={styles.center} scrollable={false}><LoadingState label="Cargando administración" /></AppScreen>;

  return (
    <>
      <AppScreen contentContainerStyle={styles.screen}>
        <ScreenHeader eyebrow="Administración" title="Encargados y reemplazos" description="Crea la cuenta de cada Encargado y autoriza reemplazos de hasta 24 horas." />
        <View style={styles.top}><AppButton appearance="stitch-action" label="Actualizar" onPress={() => void load()} tone="secondary" /></View>
        {error ? <FeedbackState title="Revisa la operación" message={error} tone="error" /> : null}
        {success ? <FeedbackState title="Operación confirmada" message={success} tone="success" /> : null}
        {/* Spec 031 (RQ-31-01, RQ-31-03, RQ-31-06, RQ-31-07): fields in one
            row, lists as rows over rules, row actions as text and the
            duration as text tabs. */}
        <AppCard title="Crear Encargado">
          <View style={styles.fields}>
            <View style={styles.field}><FormField autoCapitalize="none" label="Usuario" onChangeText={setUsername} value={username} /></View>
            <View style={styles.field}><FormField label="Contraseña" onChangeText={setPassword} secureTextEntry supportingText="Mínimo 12 caracteres." value={password} /></View>
          </View>
          <View style={styles.actions}><AppButton disabled={busy} label="Crear Encargado" onPress={() => void addAssistant()} /></View>
        </AppCard>
        <AppCard title="Encargados">
          {assistants.length ? assistants.map((assistant, index) => (
            <View key={assistant.id} style={[styles.row, index % 2 === 1 && styles.rowBand]}>
              <View style={styles.copy}><Text style={styles.title}>{assistant.username}</Text><Text style={[styles.meta, assistant.isActive && styles.ok]}>{assistant.isActive ? 'Activo' : 'Desactivado'}</Text></View>
              <View style={styles.actions}>
                {assistant.isActive ? <AppButton appearance="stitch-action" accessibilityState={{ selected: selected?.id === assistant.id }} label={selected?.id === assistant.id ? 'Seleccionado' : 'Autorizar reemplazo'} displayLabel={selected?.id === assistant.id ? 'Elegido para reemplazo ✓' : 'Autorizar reemplazo'} onPress={() => setSelected(assistant)} tone="secondary" /> : null}
                {assistant.isActive ? <AppButton appearance="stitch-action" disabled={password.length < 12 || busy} label="Usar contraseña escrita" displayLabel="Cambiar a la contraseña escrita" onPress={() => void changePassword(assistant)} tone="secondary" /> : null}
                {assistant.isActive ? <AppButton appearance="stitch-action" stitchTone="danger" label="Desactivar" onPress={() => setConfirmation({ kind: 'deactivate', assistant })} tone="secondary" /> : null}
              </View>
            </View>
          )) : <EmptyState title="Sin Encargados" message="Crea una cuenta individual para autorizar reemplazos." />}
        </AppCard>
        <AppCard title="Nuevo reemplazo" description={selected ? `Encargado: ${selected.username}` : 'Selecciona un Encargado activo en la lista anterior.'}>
          <View style={styles.tabs}><Text style={styles.label}>Duración desde ahora:</Text>{replacementDurations.map((hours) => <AppButton key={hours} appearance="stitch-chip" label={`${hours} h`} accessibilityLabel={`Reemplazo de ${hours} horas`} accessibilityRole="radio" accessibilityState={{ checked: duration === hours }} tone="secondary" disabled={busy} onPress={() => setDuration(hours)} />)}</View>
          <Text style={styles.meta}>{`Vigente desde ahora hasta ${formatReplacementTime(replacementWindow(renderTime, duration).expiresAt)} aproximadamente (hora de Lima). Máximo 24 horas.`}</Text>
          <View style={styles.narrow}><FormField label="Motivo" onChangeText={setReason} value={reason} /></View>
          <View style={styles.actions}><AppButton disabled={!selected || busy} label="Autorizar reemplazo" onPress={() => void addDelegation()} /></View>
        </AppCard>
        <AppCard title="Historial de reemplazos">
          {delegations.length ? delegations.map((delegation, index) => {
            const assistant = assistants.find((item) => item.id === delegation.assistantUserId);
            const active = !delegation.revokedAt && Date.parse(delegation.expiresAt) > renderTime;
            return <View key={delegation.id} style={[styles.row, index % 2 === 1 && styles.rowBand]}><View style={styles.copy}><Text style={styles.title}>{assistant?.username ?? 'Encargado'}</Text><Text style={styles.meta}>{formatInstantDateTime(delegation.startsAt)} – {formatInstantDateTime(delegation.expiresAt)}{delegation.reason ? ` · ${delegation.reason}` : ''}</Text></View><Text style={[styles.state, active && styles.ok]}>{delegation.revokedAt ? 'Revocado' : active ? 'Vigente' : 'Finalizado'}</Text>{active ? <AppButton appearance="stitch-action" stitchTone="danger" label="Revocar" onPress={() => setConfirmation({ kind: 'revoke', delegation })} tone="secondary" /> : null}</View>;
          }) : <EmptyState title="Sin reemplazos" message="Aún no existen autorizaciones registradas." />}
        </AppCard>
      </AppScreen>
      <ConfirmationDialog confirmLabel={confirmation?.kind === 'deactivate' ? 'Desactivar' : 'Revocar'} message="El Encargado saldrá de la app en todos sus equipos. Queda registrado en Auditoría." onCancel={() => setConfirmation(null)} onConfirm={() => void confirmAction()} title="¿Confirmar acción?" visible={Boolean(confirmation)} />
    </>
  );
}



const styles = StyleSheet.create({
  screen: { gap: spacing.xl }, center: { justifyContent: 'center' }, top: { alignItems: 'flex-start' }, narrow: { maxWidth: 560 },
  fields: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }, field: { flexBasis: 260, flexGrow: 1, minWidth: 0 },
  actions: { flexShrink: 1, maxWidth: '100%', alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, justifyContent: 'flex-end' },
  tabs: { flexShrink: 1, maxWidth: '100%', alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  row: { alignItems: 'center', borderBottomColor: rule.color, borderBottomWidth: rule.width, flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, justifyContent: 'space-between', minHeight: 56, paddingHorizontal: 8, paddingVertical: 6 },
  rowBand: { backgroundColor: band },
  copy: { flexBasis: 260, flexGrow: 1, gap: 2 }, title: { color: color.textPrimary, fontSize: 16, fontWeight: '700' }, meta: { color: color.textSecondary, ...typography.bodySmall }, label: { color: color.textSecondary, fontSize: 14, fontWeight: '700' },
  state: { color: color.textSecondary, fontSize: 14, fontWeight: '700' }, ok: { color: color.success },
});
