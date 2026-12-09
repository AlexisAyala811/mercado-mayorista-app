import { useCallback, useEffect, useRef, useState } from 'react';
import { SymbolView } from '@/ui/components/symbol';
import { Keyboard, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Text } from '@/ui/components/text';

import { formatMoney } from '@/domain/reception/reception';
import {
  historyChips,
  historyStateLabel,
  historyVarieties,
  historyVolume,
  historyVolumeParts,
  type HistoryCard,
  type HistoryChip,
  type HistoryKind,
} from '@/domain/shared/history-cards';
import { AppButton, EmptyState, FeedbackState, FormField, LoadingState, MetricTile } from '@/ui/components';
import { CountChips } from '@/ui/components/count-chips';
import { band, color, figureFontFamily, rule, spacing, typography, touchTarget } from '@/ui/tokens';
import { DateDialog } from '@/features/sales/components/date-dialog';
import { formatCivilDate } from '@/domain/shared/date';

import { touchSlop } from '@/ui/touch';
export type HistoryQuery = { from?: string; to?: string; search?: string };
export type HistoryListState = { draft: { from: string; search: string; to: string }; query: HistoryQuery; chip: HistoryChip; offset: number };
export type HistorySummaryView = { counts: Partial<Record<HistoryChip, number>>; totalCents: string; paidCents: string; balanceCents: string };

type Props = {
  kind: HistoryKind;
  loadPage: (query: HistoryQuery, chip: HistoryChip, offset: number) => Promise<{ items: HistoryCard[]; total: number }>;
  loadSummary: (query: HistoryQuery) => Promise<HistorySummaryView>;
  onOpen: (card: HistoryCard) => void;
  // «Cobrar» of Ver ventas. Spec 031 (CL-31-15): Ver compras passes none, so
  // it has no «Abonar»; payments to producers are registered in Deudas.
  onSettle?: (card: HistoryCard) => void;
  disabled?: boolean;
  // Search, chip and page to restore when the list is shown again.
  initial?: HistoryListState;
  onStateChange?: (state: HistoryListState) => void;
  // «+ Nueva compra» / «+ Nueva venta» of the Stitch toolbar.
  onNew?: () => void;
  // Buttons of a purchase card (CL-ST30): ticket, ✎ (detail and
  // corrections) and 🗑 (void with its reason).
  onTicket?: (card: HistoryCard) => void;
  onEdit?: (card: HistoryCard) => void;
  onVoid?: (card: HistoryCard) => void;
  // Changes after a payment registered on this screen: reload list and totals.
  reloadKey?: number;
};

const pageSize = 20;
const emptyDraft = { from: '', search: '', to: '' };

// Spec 011 (RQ-ST05, Stitch «Ver compras» / «Ver ventas»): the list opens at
// once with search and dates on top, chips with their server counts, three
// totals for the filter and one card per operation.
export function CommercialHistoryList({ kind, loadPage, loadSummary, onOpen, onSettle, disabled = false, initial, onStateChange, onNew, onTicket, onEdit, onVoid, reloadKey = 0 }: Props) {
  const [draft, setDraft] = useState(initial?.draft ?? emptyDraft);
  const [query, setQuery] = useState<HistoryQuery>(initial?.query ?? {});
  const [chip, setChip] = useState<HistoryChip>(initial?.chip ?? 'all');
  const [offset, setOffset] = useState(initial?.offset ?? 0);
  const restored = useRef(initial);
  const report = useRef(onStateChange);
  useEffect(() => {
    report.current = onStateChange;
  });
  useEffect(() => {
    report.current?.({ chip, draft, offset, query });
  }, [chip, draft, offset, query]);
  const [page, setPage] = useState<{ items: HistoryCard[]; total: number } | null>(null);
  const [summary, setSummary] = useState<HistorySummaryView | 'unavailable' | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const request = useRef(0);
  const purchase = kind === 'purchase';
  // Spec 031 (RQ-31-03): one line per operation on a tablet; on a phone the
  // columns wrap inside the row.
  const wide = useWindowDimensions().width >= 1000;

  const run = useCallback((nextQuery: HistoryQuery, nextChip: HistoryChip, nextOffset: number, withSummary: boolean) => {
    const current = ++request.current;
    setLoading(true);
    setError(null);
    if (withSummary) {
      setSummary(null);
      loadSummary(nextQuery).then(
        (value) => { if (current === request.current) setSummary(value); },
        () => { if (current === request.current) setSummary('unavailable'); },
      );
    }
    loadPage(nextQuery, nextChip, nextOffset).then(
      (value) => {
        if (current !== request.current) return;
        setPage(value);
        setLoading(false);
      },
      (cause: unknown) => {
        if (current !== request.current) return;
        setPage(null);
        setLoading(false);
        setError(cause instanceof Error ? cause.message : 'No se pudo consultar el historial.');
      },
    );
  }, [loadPage, loadSummary]);

  useEffect(() => {
    const start = restored.current;
    run(start?.query ?? {}, start?.chip ?? 'all', start?.offset ?? 0, true);
    return () => {
      request.current += 1;
    };
  }, [run]);

  // Purchases (CL-ST30): the search runs while typing and the date is one day
  // picked in the calendar, as in the Stitch toolbar; no «Buscar / Limpiar».
  const [dateOpen, setDateOpen] = useState(false);
  const live = useRef({ chip, draft, query, run });
  useEffect(() => { live.current = { chip, draft, query, run }; });
  const typed = draft.search.trim();
  useEffect(() => {
    const current = live.current;
    if ((current.query.search ?? '') === typed) return undefined;
    const timer = setTimeout(() => {
      const next = { ...current.query, search: typed || undefined };
      setQuery(next); setOffset(0);
      current.run(next, current.chip, 0, true);
    }, 400);
    return () => clearTimeout(timer);
  }, [typed]);
  function pickDate(value: string | null) {
    setDateOpen(false);
    const next = { ...query, from: value ?? undefined, to: value ?? undefined };
    setDraft((current) => ({ ...current, from: value ?? '', to: value ?? '' }));
    setQuery(next); setOffset(0);
    run(next, chip, 0, true);
  }
  useEffect(() => {
    if (!reloadKey) return;
    const current = live.current;
    current.run(current.query, current.chip, 0, true);
  }, [reloadKey]);

  function choose(next: HistoryChip) {
    if (next === chip) return;
    setChip(next);
    setOffset(0);
    run(query, next, 0, false);
  }

  function move(nextOffset: number) {
    setOffset(nextOffset);
    run(query, chip, nextOffset, false);
  }

  const counts = summary && summary !== 'unavailable' ? summary.counts : null;
  const items = page?.items ?? [];
  const total = page?.total ?? 0;
  return (
    <View style={styles.container}>
      <View style={styles.toolbar}>
          <View style={styles.searchRow}>
            <FormField accessibilityLabel={purchase ? "Buscar compras por proveedor" : "Buscar ventas por comprador"} appearance="search" autoComplete="off" autoCorrect={false} hideLabel importantForAutofill="no" label={purchase ? "Buscar compras" : "Buscar ventas"} leadingIcon="search" onChangeText={(value) => setDraft((current) => ({ ...current, search: value }))} placeholder={purchase ? "Buscar proveedor…" : "Buscar comprador…"} returnKeyType="search" value={draft.search} />
          </View>
          <View style={styles.dateChip}>
            <Pressable accessibilityHint="Abre el calendario" accessibilityLabel={`Fecha: ${draft.from ? formatCivilDate(draft.from) : 'todas'}`} accessibilityRole="button" disabled={disabled} onPress={() => { Keyboard.dismiss(); setDateOpen(true); }} style={({ pressed }) => [styles.dateButton, pressed && styles.pressed]}>
              <SymbolView fallback={null} name={{ android: 'calendar_month', ios: 'calendar', web: 'calendar_month' }} size={20} tintColor={color.textSecondary} />
              <Text style={styles.dateLabel}>Fecha:</Text>
              <Text style={styles.dateValue}>{draft.from ? formatCivilDate(draft.from) : 'Todas'}</Text>
            </Pressable>
            {draft.from ? (
              <Pressable accessibilityLabel="Quitar fecha" accessibilityRole="button" disabled={disabled} hitSlop={touchSlop(28, 32)} onPress={() => pickDate(null)} style={styles.dateClear}>
                <SymbolView fallback={null} name={{ android: 'close', ios: 'xmark', web: 'close' }} size={16} tintColor="#64748B" />
              </Pressable>
            ) : null}
          </View>
          <CountChips chips={historyChips(kind, counts).map((item) => ({ ...item, tone: item.id === 'paid' ? 'success' : item.id === 'debt' ? 'danger' : 'neutral' }))} disabled={disabled || loading} onSelect={choose} selected={chip} />
          {onNew ? <AppButton appearance="stitch-action" disabled={disabled} displayLabel={purchase ? '+ Nueva compra' : '+ Nueva venta'} label={purchase ? 'Nueva compra' : 'Nueva venta'} onPress={onNew} stitchTone="success" /> : null}
          {dateOpen ? <DateDialog onCancel={() => setDateOpen(false)} onPick={(value) => pickDate(value)} title={purchase ? 'Fecha de las compras' : 'Fecha de las ventas'} value={draft.from} visible /> : null}
        </View>

      {summary === 'unavailable' ? <Text style={styles.note}>Totales no disponibles por ahora.</Text> : null}
      {summary && summary !== 'unavailable' ? (
        <View style={styles.metrics}>
          <MetricTile appearance="stitch" icon={purchase ? 'scale' : 'point_of_sale'} label={`${purchase ? 'Total compras' : 'Total ventas'}${query.from ? (query.from === todayInput() ? ' hoy' : ' del día') : ''}`} value={formatMoney(summary.totalCents)} />
          <MetricTile appearance="stitch" icon="check_circle" label={purchase ? 'Total pagado' : 'Total cobrado'} tone="success" value={formatMoney(summary.paidCents)} />
          <MetricTile appearance="stitch" icon="pending_actions" label={purchase ? 'Saldo pendiente' : 'Saldo por cobrar'} tone="danger" value={formatMoney(summary.balanceCents)} />
        </View>
      ) : null}

      {error ? <FeedbackState title="No se pudo consultar" message={error} tone="error" actionLabel="Reintentar" onAction={() => run(query, chip, offset, true)} /> : null}
      {loading ? <LoadingState label={purchase ? 'Consultando compras' : 'Consultando ventas'} /> : null}
      {!loading && page ? (
        <Text accessibilityLiveRegion="polite" style={styles.count}>
          {total ? `${offset + 1}–${offset + items.length} de ${total} ${purchase ? 'compras' : 'ventas'}` : `0 ${purchase ? 'compras' : 'ventas'}`}
        </Text>
      ) : null}
      {!loading && page && !items.length ? (
        <EmptyState title="Sin resultados" message={purchase ? 'No hay compras que coincidan con la búsqueda y el filtro.' : 'No hay ventas que coincidan con la búsqueda y el filtro.'} />
      ) : null}
      {!loading && items.length ? (
        <View style={styles.table}>
          {wide ? <HistoryHead purchase={purchase} /> : null}
          {items.map((card, index) => <HistoryRow key={card.id} card={card} disabled={disabled} index={index} kind={kind} onEdit={onEdit} onOpen={onOpen} onSettle={onSettle} onTicket={onTicket} onVoid={onVoid} wide={wide} />)}
        </View>
      ) : null}

      {!loading && page && total > pageSize ? (
        <View style={styles.pager}>
          <AppButton appearance="stitch-action" disabled={disabled || offset === 0} label="Página anterior" tone="secondary" onPress={() => move(Math.max(0, offset - pageSize))} />
          <AppButton appearance="stitch-action" disabled={disabled || offset + items.length >= total} label="Página siguiente" tone="secondary" onPress={() => move(offset + pageSize)} />
        </View>
      ) : null}
    </View>
  );
}

// Spec 031 (RQ-31-03, CL-31-01): colour of the state, said in words and as
// the colour of the balance; no tinted avatar, pill or framed amount.
const stateInk = { debt: color.danger, paid: color.success, unsettled: color.warning, voided: color.textSecondary } as const;

// Head of the table, once above the rows (tablet only; on a phone each row
// wraps and names its own figures).
function HistoryHead({ purchase }: { purchase: boolean }) {
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.row, styles.head]}>
      <Text style={[styles.th, styles.colParty]}>{purchase ? 'Proveedor' : 'Comprador'}</Text>
      <Text style={[styles.th, styles.colState]}>Estado</Text>
      <Text style={[styles.th, styles.colVariety]}>Variedad</Text>
      <Text style={[styles.th, styles.colVolume, styles.right]}>Sacos / kilos</Text>
      <Text style={[styles.th, styles.colMoney, styles.right]}>Total</Text>
      <Text style={[styles.th, styles.colMoney, styles.right]}>{purchase ? 'Saldo / pagado' : 'Saldo / cobrado'}</Text>
      <Text style={[styles.th, styles.colActions]}> </Text>
    </View>
  );
}

function HistoryRow({ card, disabled, index, kind, onEdit, onOpen, onSettle, onTicket, onVoid, wide }: { card: HistoryCard; disabled: boolean; index: number; kind: HistoryKind; onEdit?: (card: HistoryCard) => void; onOpen: (card: HistoryCard) => void; onSettle?: (card: HistoryCard) => void; onTicket?: (card: HistoryCard) => void; onVoid?: (card: HistoryCard) => void; wide: boolean }) {
  const state = historyStateLabel(kind, card.state);
  const purchase = kind === 'purchase';
  const debt = card.state === 'debt';
  const ink = stateInk[card.state];
  const volume = historyVolumeParts(card);
  const owed = debt || card.state === 'paid';
  return (
    <View style={[styles.row, !wide && styles.rowNarrow, index % 2 === 1 && styles.rowBand]} testID={`history-${card.id}`}>
      <View style={[styles.colParty, styles.partyCopy]}>
        <Text numberOfLines={1} style={styles.name}>{card.party}</Text>
        <Text style={styles.meta}>{card.date}<Text style={styles.reference}>{`  ·  N.° ${card.id.slice(0, 8).toUpperCase()}`}</Text></Text>
      </View>
      <View accessibilityLabel={`Estado: ${state}`} style={[styles.colState, styles.state]}>
        <View style={[styles.stateDot, { backgroundColor: ink }]} />
        <Text numberOfLines={1} style={[styles.stateText, { color: ink }]}>{state}</Text>
      </View>
      <View accessibilityLabel={`Variedad: ${historyVarieties(card)}`} accessible style={styles.colVariety}>
        <Text numberOfLines={1} style={styles.cell}>{historyVarieties(card)}</Text>
      </View>
      <View accessibilityLabel={`Volumen / peso: ${historyVolume(card)}`} accessible style={[styles.colVolume, styles.rightBox]}>
        <Text style={styles.figure}>{volume.sacks}</Text>
        {volume.weight ? <Text style={styles.figureSmall}>{volume.weight}</Text> : null}
      </View>
      <View accessibilityLabel={`${purchase ? 'Total / abonado' : 'Total / cobrado'}: ${card.totalCents === null ? 'Sin liquidar' : formatMoney(card.totalCents)}`} accessible style={[styles.colMoney, styles.rightBox]}>
        <Text style={styles.figure}>{card.totalCents === null ? 'Sin liquidar' : formatMoney(card.totalCents)}</Text>
      </View>
      <View style={[styles.colMoney, styles.rightBox]}>
        {owed ? (
          <>
            <Text accessibilityLabel={`${debt ? 'Saldo' : 'Pagado'}: ${formatMoney(debt ? card.balanceCents : card.paidCents)}`} style={[styles.figureStrong, { color: debt ? color.danger : color.success }]}>{formatMoney(debt ? card.balanceCents : card.paidCents)}</Text>
            {debt ? <Text style={styles.figureSmall}>{card.paidCents === '0' ? (purchase ? 'Sin abono previo' : 'Sin adelanto') : `Ab. ${formatMoney(card.paidCents)}`}</Text> : null}
          </>
        ) : <Text style={[styles.figure, styles.none]}>—</Text>}
      </View>
      <View style={[styles.colActions, styles.actions]}>
        {debt && card.sourceId && onSettle ? <AppButton accessibilityLabel={`${purchase ? 'Abonar' : 'Cobrar'} a ${card.party}, ${card.date}`} appearance="stitch-action" disabled={disabled} displayLabel={purchase ? 'Abonar' : 'Cobrar'} label={purchase ? 'Abonar' : 'Cobrar'} onPress={() => onSettle(card)} stitchTone="brand" /> : null}
        {card.sourceId && onTicket && card.state !== 'voided' ? <AppButton accessibilityLabel={`Ver ticket de ${card.party}, ${card.date}`} appearance="stitch-action" disabled={disabled} displayLabel="Ticket" label="Ver ticket" onPress={() => onTicket(card)} tone="secondary" /> : null}
        {!card.sourceId || card.state === 'voided' ? <AppButton accessibilityLabel={`Ver detalle de ${card.party}, ${card.date}, operación ${card.id}`} appearance="stitch-action" disabled={disabled} displayLabel="Detalle" label="Ver detalle" onPress={() => onOpen(card)} tone="secondary" /> : null}
        {onEdit && card.state !== 'voided' && card.sourceId ? <IconAction accessibilityLabel={`Editar ${purchase ? 'compra' : 'venta'} de ${card.party}`} disabled={disabled} icon="edit" onPress={() => onEdit(card)} /> : null}
        {onVoid && card.state !== 'voided' ? <IconAction accessibilityLabel={`Anular ${purchase ? 'compra' : 'venta'} de ${card.party}`} danger disabled={disabled} icon="delete" onPress={() => onVoid(card)} /> : null}
      </View>
    </View>
  );
}

// ✎ / 🗑 of a row: icons with a 48 px touch area, no frame.
function IconAction({ accessibilityLabel, danger = false, disabled, icon, onPress }: { accessibilityLabel: string; danger?: boolean; disabled: boolean; icon: 'edit' | 'delete'; onPress: () => void }) {
  return (
    <Pressable accessibilityLabel={accessibilityLabel} accessibilityRole="button" disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.iconAction, pressed && styles.pressed]}>
      <SymbolView fallback={null} name={{ android: icon, ios: icon === 'edit' ? 'pencil' : 'trash', web: icon }} size={20} tintColor={danger ? color.danger : color.textSecondary} />
    </Pressable>
  );
}

function todayInput() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

const figure = { fontFamily: figureFontFamily, fontVariant: ['tabular-nums' as const] };

// Spec 031 (RQ-31-01, RQ-31-03): a toolbar without a frame and a table: a
// strong rule under the head, thin rules between rows, alternate bands and
// figures right-aligned in fixed columns.
const styles = StyleSheet.create({
  container: { gap: spacing.md },
  toolbar: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  metrics: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  note: { color: color.textSecondary, ...typography.bodySmall },
  count: { color: color.textSecondary, fontSize: 13, fontWeight: '500' },
  table: {},
  head: { borderBottomColor: rule.strong, minHeight: 36, paddingVertical: 6 },
  th: { color: color.textSecondary, fontSize: 13, fontWeight: '700' },
  row: { alignItems: 'center', borderBottomColor: rule.color, borderBottomWidth: rule.width, flexDirection: 'row', gap: 12, minHeight: 64, paddingHorizontal: 8, paddingVertical: 8 },
  rowNarrow: { flexWrap: 'wrap' },
  rowBand: { backgroundColor: band },
  colParty: { flexBasis: 200, flexGrow: 1.4, flexShrink: 1, minWidth: 0 },
  colState: { width: 112 },
  colVariety: { flexBasis: 110, flexGrow: 1, flexShrink: 1, minWidth: 0 },
  colVolume: { width: 104 },
  colMoney: { width: 124 },
  colActions: { flexShrink: 0, width: 236 },
  right: { textAlign: 'right' },
  rightBox: { alignItems: 'flex-end' },
  partyCopy: { gap: 2 },
  name: { color: color.textPrimary, fontSize: 16, fontWeight: '700', lineHeight: 22 },
  meta: { ...figure, color: color.textSecondary, fontSize: 13, fontWeight: '500' },
  reference: { color: '#556275', fontSize: 12 },
  state: { alignItems: 'center', flexDirection: 'row', gap: 6 },
  stateDot: { borderRadius: 4, height: 8, width: 8 },
  stateText: { flexShrink: 1, fontSize: 14, fontWeight: '700' },
  cell: { color: color.textPrimary, fontSize: 15, fontWeight: '600' },
  figure: { ...figure, color: color.textPrimary, fontSize: 15, fontWeight: '600' },
  figureStrong: { ...figure, fontSize: 17, fontWeight: '700' },
  figureSmall: { ...figure, color: color.textSecondary, fontSize: 12, fontWeight: '500' },
  none: { color: color.textSecondary },
  actions: { alignItems: 'center', flexDirection: 'row', gap: 2, justifyContent: 'flex-end' },
  pager: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, justifyContent: 'center' },
  searchRow: { flexBasis: 240, flexGrow: 1, flexShrink: 1 },
  dateChip: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: '#CBD5E1', borderRadius: 8, borderWidth: 1, flexDirection: 'row', flexShrink: 0, minHeight: 48, paddingHorizontal: 12 },
  dateButton: { alignItems: 'center', flexDirection: 'row', gap: 8, minHeight: touchTarget },
  dateLabel: { color: color.textSecondary, fontSize: 13, fontWeight: '600' },
  dateValue: { ...figure, color: color.textPrimary, fontSize: 15, fontWeight: '600' },
  dateClear: { alignItems: 'center', height: 44, justifyContent: 'center', marginLeft: 4, width: 36 },
  iconAction: { alignItems: 'center', height: 48, justifyContent: 'center', width: touchTarget },
  pressed: { opacity: 0.6 },
});
