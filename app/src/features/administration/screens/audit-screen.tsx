import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/ui/components/text';
import { useSession } from '@/features/auth/session/session-provider';
import { auditEventsFilters, emptyAuditFilters, type AuditFilters } from '@/domain/audit/audit-filters';
import { auditActionLabel, auditActorLabel, auditDetailsLine, auditResourceChoices, auditResourceLabel } from '@/domain/audit/audit-labels';
import type { Page } from '@/domain/reception/reception';
import { listAuditEvents, type AuditEvent } from '@/services/api/administration-api';
import { AppButton, AppCard, AppScreen, ChoiceDialog, EmptyState, FeedbackState, FormField, LoadingState, ScreenHeader, SelectionField } from '@/ui/components';
import { band, color, rule, spacing, typography } from '@/ui/tokens';
import { formatInstantDate, formatInstantDateTime } from '@/domain/shared/date';

type AuditRequest = { filters: AuditFilters; offset: number };

export function AuditScreen() {
  const { session } = useSession();
  return session?.user.role === 'wholesaler' ? <AuditWorkspace key={session.accessToken} token={session.accessToken} /> : null;
}

function AuditWorkspace({ token }: { token: string }) {
  const [draft, setDraft] = useState<AuditFilters>(emptyAuditFilters);
  const [applied, setApplied] = useState<AuditFilters>(emptyAuditFilters);
  const [page, setPage] = useState<Page<AuditEvent> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [failed, setFailed] = useState<AuditRequest | null>(null);
  const [choosing, setChoosing] = useState(false);
  const sequence = useRef(0);

  const load = useCallback(async (filters: AuditFilters, offset: number) => {
    const request = ++sequence.current;
    setPage(null); setLoading(true); setError(null); setFailed(null);
    let valid = false;
    try {
      const query = auditEventsFilters(filters);
      valid = true;
      const result = await listAuditEvents(token, query, offset);
      if (request !== sequence.current) return;
      setPage(result); setApplied(filters);
    } catch (cause) {
      if (request !== sequence.current) return;
      setError(cause instanceof Error ? cause.message : 'No se pudo consultar la auditoría.');
      if (valid) setFailed({ filters, offset });
    } finally {
      if (request === sequence.current) setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    const request = ++sequence.current;
    listAuditEvents(token, auditEventsFilters(emptyAuditFilters), 0).then(result => {
      if (request === sequence.current) setPage(result);
    }).catch(cause => {
      if (request !== sequence.current) return;
      setError(cause instanceof Error ? cause.message : 'No se pudo consultar la auditoría.');
      setFailed({ filters: emptyAuditFilters, offset: 0 });
    }).finally(() => {
      if (request === sequence.current) setLoading(false);
    });
    return () => { sequence.current += 1; };
  }, [token]);

  function edit(field: keyof AuditFilters, value: string) {
    sequence.current += 1;
    setDraft(current => ({ ...current, [field]: value }));
    setPage(null); setError(null); setFailed(null); setLoading(false);
  }

  return <AppScreen contentContainerStyle={styles.screen}>
    <ScreenHeader eyebrow="Auditoría" title="Trazabilidad del negocio" description="Quién creó, cambió, pagó o anuló cada registro. Fechas y horas de Lima." />
    {/* Spec 031 (RQ-31-08): the filter is a list in the business's words, not
        a stored key typed by hand («sale.created», «sale»). */}
    <View style={styles.filters}>
      <View style={styles.field}><SelectionField label="Qué se registró" onPress={() => setChoosing(true)} placeholder="Todos los registros" value={draft.resourceType ? auditResourceLabel(draft.resourceType) : undefined} /></View>
      <View style={styles.field}><FormField label="Desde (dd/mm/aaaa)" onChangeText={value => edit('from', value)} placeholder="dd/mm/aaaa" value={draft.from} /></View>
      <View style={styles.field}><FormField label="Hasta (dd/mm/aaaa)" onChangeText={value => edit('to', value)} placeholder="dd/mm/aaaa" value={draft.to} /></View>
      <View style={styles.actions}>
        <AppButton appearance="stitch-action" disabled={loading} label="Limpiar filtros" tone="secondary" onPress={() => { setDraft(emptyAuditFilters); void load(emptyAuditFilters, 0); }} />
        <AppButton disabled={loading} label="Consultar" onPress={() => void load(draft, 0)} />
      </View>
    </View>
    <ChoiceDialog choices={[{ id: '', label: 'Todos los registros' }, ...auditResourceChoices]} onClose={() => setChoosing(false)} onSelect={choice => { setChoosing(false); edit('resourceType', choice.id); }} selectedIds={[draft.resourceType]} title="Qué se registró" visible={choosing} />
    {error ? <FeedbackState title="No se pudo consultar" message={error} tone="error" actionLabel={failed ? 'Reintentar consulta' : undefined} onAction={failed ? () => void load(failed.filters, failed.offset) : undefined} /> : null}
    {loading ? <LoadingState label="Consultando auditoría" /> : page ? <>
      <Text accessibilityLiveRegion="polite" style={styles.meta}>{page.items.length ? `${page.offset + 1}–${page.offset + page.items.length}` : '0 en esta página'} de {page.total} eventos · {applied.from.trim() || 'Sin inicio'} / {applied.to.trim() || 'Sin límite'} (Lima)</Text>
      {/* Spec 031 (RQ-31-01, RQ-31-03, RQ-31-08): one row per event, with the
          date in its column and the details as words, without ids or JSON. */}
      {page.items.length ? <AppCard>
        {page.items.map((event, index) => {
          const details = auditDetailsLine(event.details);
          return <View key={event.id} style={[styles.row, index % 2 === 1 && styles.rowBand]}>
            <Text style={[styles.date, styles.cDate]}>{formatInstantDateTime(event.occurredAt)}</Text>
            <View style={styles.cWhat}>
              <Text style={styles.title}>{auditActionLabel(event.action)}</Text>
              <Text style={styles.meta}>{`${auditResourceLabel(event.resourceType)} · ${auditActorLabel(event)}`}</Text>
              {details ? <Text style={styles.detail}>{details}</Text> : null}
            </View>
            <Text style={[styles.meta, styles.cKeep]}>{`Se conserva hasta ${formatInstantDate(event.retentionUntil)}`}</Text>
          </View>;
        })}
      </AppCard> : <EmptyState title="Sin eventos en esta página" message="No hay eventos con estos filtros." />}
      <View style={styles.actions}>
        <AppButton appearance="stitch-action" displayLabel="‹ Anteriores" label="Página anterior de auditoría" tone="secondary" disabled={page.offset === 0} onPress={() => void load(applied, Math.max(0, page.offset - 20))} />
        <AppButton appearance="stitch-action" displayLabel="Siguientes ›" label="Página siguiente de auditoría" tone="secondary" disabled={page.offset + page.items.length >= page.total} onPress={() => void load(applied, page.offset + 20)} />
      </View>
    </> : !error ? <Text style={styles.meta}>Pulsa «Consultar» para ver los eventos.</Text> : null}
  </AppScreen>;
}


const styles = StyleSheet.create({
  screen: { gap: spacing.xl },
  filters: { alignItems: 'flex-end', flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  field: { flexBasis: 220, flexGrow: 1, minWidth: 0, maxWidth: '100%' },
  actions: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: spacing.sm },
  meta: { color: color.textSecondary, ...typography.bodySmall },
  row: { alignItems: 'flex-start', borderBottomColor: rule.color, borderBottomWidth: rule.width, flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, paddingHorizontal: 8, paddingVertical: 10 },
  rowBand: { backgroundColor: band },
  cDate: { flexBasis: 180, flexGrow: 0 },
  cWhat: { flexBasis: 280, flexGrow: 1, flexShrink: 1, gap: 2, minWidth: 0 },
  cKeep: { flexBasis: 280, flexGrow: 0, textAlign: 'right' },
  date: { color: color.textPrimary, ...typography.bodySmall, fontVariant: ['tabular-nums'], fontWeight: '600' },
  title: { color: color.textPrimary, fontSize: 15, fontWeight: '700' },
  detail: { color: color.textPrimary, ...typography.bodySmall },
});
