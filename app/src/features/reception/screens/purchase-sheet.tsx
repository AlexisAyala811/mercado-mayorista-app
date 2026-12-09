import { SymbolView } from '@/ui/components/symbol';
import { useContext, useEffect, useMemo, useRef, useState, type ReactNode, type Ref } from 'react';
import { Keyboard, Modal, Pressable, ScrollView, StyleSheet, TextInput, useWindowDimensions, View, type TextInputProps } from 'react-native';
import { appFontFamily, Text } from '@/ui/components/text';

import { emptyLotDraft, formatPreviewMoney, lotKey, previewLotAmount, type PurchaseLot, type PurchasePreview } from '@/domain/reception/purchase-preview';
import { formatKilograms } from '@/domain/reception/whole-kilograms';
import { moneyInputToCents } from '@/domain/reception/reception';
import { InstallmentRows } from '@/features/reception/components/installment-rows';
import { DateDialog } from '@/features/sales/components/date-dialog';
import type { LotField } from '@/features/reception/components/settlement-lots';
import type { ReceptionDetails } from '@/features/reception/screens/reception-details-screen';
import type { SettlementDraft, SettlementField } from '@/features/reception/screens/settlement-screen';
import { AppScreen, FeedbackState, FormField, SelectionField } from '@/ui/components';
import { KeyboardFocusContext } from '@/ui/components/keyboard-focus-context';
import { useBottomNav } from '@/ui/navigation/app-chrome';
import { AppHeader } from '@/ui/navigation/app-header';
import { accent, band, color, figureFontFamily, radius, rule, spacing, touchTarget } from '@/ui/tokens';
import { formatCivilDate } from '@/domain/shared/date';

import { touchSlop } from '@/ui/touch';
// One sack in the grid. The cell shows the gross weight typed on the tablet;
// the tare is the one of the lot (CL-ST20).
// Spec 031 (CL-31-21): a lot is a variety and a quality. «lotKey» is the key of
// the settlement lot; without it the lot is the variety with no quality.
export type SheetSack = { id: string; sequence: number; varietyId: string; netDisplay: string; grossDisplay?: string; detail: string; lotKey?: string };
export type SheetVariety = { id: string; name: string; lotKey?: string; quality?: string | null };
const tabLotKey = (tab: SheetVariety) => tab.lotKey ?? lotKey(tab.id, null);
const sackLotKey = (sack: SheetSack) => sack.lotKey ?? lotKey(sack.varietyId, null);

// Spec 031 (CL-31-12): compact cells of 48 px, as the image of the user: six
// per row on a wide tablet (about 195 px each), four on a narrow one; the row
// adds 8 px between cells.
export const sheetColumns = 6;
export const mediumSheetColumns = 4;
export const wideSheetWidth = 1100;
export const sheetRowHeight = 56;
// Spec 019: below this width (a phone) the sheet stacks in one column, the
// grid shows 2 sacks per row (CL-19-02: with 3 the weight box was 16 px wide)
// and the table slides sideways inside its card instead of squeezing its
// columns.
export const narrowSheetWidth = 760;
const tableMinWidth = 880;

export const narrowSheetColumns = 2;

export function useSheetColumns() {
  const { width } = useWindowDimensions();
  if (width >= wideSheetWidth) return sheetColumns;
  return width >= narrowSheetWidth ? mediumSheetColumns : narrowSheetColumns;
}

// On a phone the rows that mix tabs, titles and buttons stack in a column:
// Android squeezes a shrinking row to one letter per line instead of wrapping
// it (spec 019, phone test of 20 nov 2026).
/** Column widths of the summary table: narrower on a medium window (spec 035). */
export function useTableColumns() {
  const { width } = useWindowDimensions();
  const medium = width >= narrowSheetWidth && width < wideSheetWidth;
  return {
    lot: [sheetStyles.colLot, medium && mediumColumns.lot],
    variety: sheetStyles.colVariety,
    sacks: [sheetStyles.colSacks, medium && mediumColumns.sacks],
    weight: [sheetStyles.colWeight, medium && mediumColumns.weight],
    price: [sheetStyles.colPrice, medium && mediumColumns.price],
    amount: [sheetStyles.colAmount, medium && mediumColumns.amount],
  };
}

export function useNarrowSheet() {
  return useWindowDimensions().width < narrowSheetWidth;
}

// Spec 031 (CL-31-09): the mode of Anote, impossible to mistake: a band in the
// colour of the mode under the header, green for a purchase, blue for a sale.
// Spec 031 (CL-31-20): what is being done, in the middle of the band.
export const modePhrase = { purchase: 'Compramos papa al productor', sale: 'Vendemos papa al cliente' } as const;

// Spec 031 (CL-31-24): while correcting a saved operation the phrase says so.
export function ModeStrip({ mode, phrase }: { mode: 'purchase' | 'sale'; phrase?: string }) {
  const sale = mode === 'sale';
  const narrow = useNarrowSheet();
  return (
    <View accessibilityLabel={sale ? 'Modo venta' : 'Modo compra'} accessibilityRole="header" style={[sheetLayout.mode, sale && sheetLayout.modeSale]} testID="anote-mode">
      <SymbolView fallback={null} name={{ android: sale ? 'point_of_sale' : 'shopping_bag', ios: sale ? 'cart' : 'bag', web: sale ? 'point_of_sale' : 'shopping_bag' }} size={22} tintColor={color.textOnBrand} />
      <Text style={sheetLayout.modeText}>{sale ? 'VENTA' : 'COMPRA'}</Text>
      <View pointerEvents="none" style={narrow ? sheetLayout.modePhraseInline : sheetLayout.modePhraseCenter}>
        <Text numberOfLines={1} style={sheetLayout.modePhrase} testID="anote-mode-phrase">{phrase ?? modePhrase[mode]}</Text>
      </View>
    </View>
  );
}

export function SheetTable({ children }: { children: ReactNode }) {
  const { width } = useWindowDimensions();
  if (width >= narrowSheetWidth) return <>{children}</>;
  return (
    <ScrollView accessibilityHint="Desliza de lado para ver todas las columnas" contentContainerStyle={sheetLayout.tableScroll} horizontal nestedScrollEnabled testID="sheet-table-scroll">
      <View style={sheetLayout.tableInner}>{children}</View>
    </ScrollView>
  );
}
const gridMaxHeight = 380;
// Rows drawn above and below the visible ones.
const gridOverscan = 4;
const gridVisibleRows = Math.ceil(gridMaxHeight / sheetRowHeight);
// As in the sale, a lot shows at least ten cells; the empty ones lead to the
// cell where the next sack is typed (CL-ST27).
const plannedCells = 10;

export type PurchaseSheetProps = {
  // Spec 031 (CL-31-24): the phrase of the band while a purchase is corrected.
  modePhrase?: string;
  notice?: string;
  noticeTitle?: string;
  errorMessage?: string;
  busy?: boolean;
  blocked?: boolean;
  // Header: editable until the reception exists.
  details: ReceptionDetails;
  detailsLocked: boolean;
  onChangeDetail: (field: keyof ReceptionDetails, value: string) => void;
  onSelectProvider: () => void;
  // Provider typed in its box with the matches of the catalog (CL-ST28).
  onProviderNameChange?: (value: string) => void;
  providerSuggestions?: { id: string; label: string; supportingText?: string }[];
  onPickProvider?: (id: string) => void;
  providerNotice?: string;
  // ✎ of the lot and × of a sack (CL-ST28).
  onEditLot?: () => void;
  onVoidSack?: (id: string) => void;
  // Number of the next sack: voided sacks keep their numbers.
  nextSequence?: number;
  onSelectVehicle: () => void;
  referenceActions?: ReactNode;
  // Lots: one tab per variety of the purchase.
  varieties: SheetVariety[];
  activeVarietyId: string;
  onSelectVariety: (id: string) => void;
  onAddVariety?: () => void;
  // Removes a variety without sacks before the reception exists.
  onRemoveVariety?: (id: string) => void;
  // Why «Añadir lote» is disabled (the reception already has sacks).
  addVarietyLockedReason?: string;
  // Quality of the next sacks, shown in the lot chip.
  qualityName?: string | null;
  // Weighing.
  sacks: SheetSack[];
  weighingLocked: boolean;
  gross: string;
  tare: string;
  onGrossChange: (value: string) => void;
  onTareChange: (value: string) => void;
  editingSequence: number | null;
  onEditSack: (id: string) => void;
  onCancelEdit: () => void;
  onSaveSack: () => void;
  // «Carga rápida»: registers ten sacks of 100 kg with the tare of the lot.
  onQuickLoad?: () => void;
  // Spec 031 (CL-31-12): while «Carga rápida» saves, the sacks of the lot it
  // will reach; the ones still saving are drawn at once.
  quickLoadUntil?: number | null;
  // Spec 031 (CL-31-08): voids the last sacks of the lot, up to ten.
  onQuickVoid?: () => void;
  quickVoidCount?: number;
  characteristics?: ReactNode;
  // Settlement.
  lots: readonly PurchaseLot[];
  values: SettlementDraft;
  preview: PurchasePreview;
  onChange: (field: SettlementField, value: string) => void;
  onChangeLot: (key: string, field: LotField, value: string) => void;
  onAddInstallment: () => void;
  onChangeInstallment: (id: string, field: 'amount' | 'dueOn', value: string) => void;
  onRemoveInstallment: (id: string) => void;
  // Actions.
  onClear?: () => void;
  onSave: () => void;
  onBack: () => void;
  onGoHome: () => void;
};

const letter = (index: number) => String.fromCharCode(65 + index);
const sackWord = (count: number) => (count === 1 ? 'saco' : 'sacos');

// Compra on one screen (spec 011, RQ-ST13, CL-ST11, CL-ST20): the Stitch
// «Registro de compra multilotes» layout: provider data in one row, one tab per
// variety, each sack typed in its own cell of a five-column grid (200 or more
// sacks stay fluid: rows have a fixed height and only the visible ones are
// drawn), «+ Añadir 1 saco» with the tare of the lot beside it, the subtotal,
// the consolidated table with the price of each lot, freight, the settlement
// summary and «Guardar compra».
export function PurchaseSheet(props: PurchaseSheetProps) {
  const cols = useTableColumns();
  const { preview, values } = props;
  const screenRef = useRef<ScrollView>(null);
  const tableY = useRef(0);
  const gridRef = useRef<ScrollView>(null);
  const [firstRow, setFirstRow] = useState(0);
  const [target, setTarget] = useState('');
  const [targetMessage, setTargetMessage] = useState<string | null>(null);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [characteristicsOpen, setCharacteristicsOpen] = useState(false);
  const [dateOpen, setDateOpen] = useState(false);
  // ✓ of the keyboard: celular → conductor → the cell of the next sack.
  const driverRef = useRef<TextInput>(null);
  const phoneRef = useRef<TextInput>(null);
  const draftRef = useRef<TextInput>(null);
  const locked = Boolean(props.busy || props.blocked);

  const active = props.varieties.find((variety) => variety.id === props.activeVarietyId) ?? props.varieties[0];
  const activeIndex = active ? props.varieties.indexOf(active) : -1;
  const activeKey = active ? tabLotKey(active) : null;
  const activeSacks = useMemo(() => props.sacks.filter((sack) => sackLotKey(sack) === activeKey), [activeKey, props.sacks]);
  // A settlement lot belongs to the tab with its key; a tab with no quality also
  // takes the lots of its variety that no other tab claims.
  const lotTab = (lot: PurchaseLot) => props.varieties.find((tab) => tabLotKey(tab) === lot.key) ?? props.varieties.find((tab) => !tab.lotKey && tab.id === lot.varietyId);
  const nextSequence = props.nextSequence ?? props.sacks.reduce((max, sack) => Math.max(max, sack.sequence), 0) + 1;
  const editing = props.editingSequence !== null;
  const editingSack = editing ? props.sacks.find((sack) => sack.sequence === props.editingSequence) : undefined;
  // The trailing cell is where the next sack is typed.
  const pending = Math.max(0, (props.quickLoadUntil ?? 0) - activeSacks.length);
  const draft = !props.weighingLocked && Boolean(active) && !editing && pending === 0;
  const cells = useMemo(() => {
    const filled = [
      ...activeSacks.map((sack) => ({ kind: 'sack' as const, sack })),
      ...Array.from({ length: pending }, (_, index) => ({ kind: 'pending' as const, offset: index })),
      ...(draft ? [{ kind: 'draft' as const }] : []),
    ];
    const blanks = draft ? Math.max(0, plannedCells - filled.length) : 0;
    return [...filled, ...Array.from({ length: blanks }, (_, index) => ({ kind: 'blank' as const, offset: index + 1 }))];
  }, [activeSacks, draft, pending]);
  const shownCells = Math.max(activeSacks.length, draft ? plannedCells : 0);
  // A sack saved with ✓ keeps the cursor in the cell of the next one, also
  // when that cell starts a new row (CL-ST27), and after a correction (CL-ST29).
  const keepTyping = useRef(false);
  useEffect(() => {
    // Wait until the cell of the next sack exists (a correction ends first).
    if (!keepTyping.current || editing || !draftRef.current) return undefined;
    keepTyping.current = false;
    const timer = setTimeout(() => draftRef.current?.focus(), 250);
    return () => clearTimeout(timer);
  }, [activeSacks, editing]);
  const columns = useSheetColumns();
  const narrow = useNarrowSheet();
  const rows = useMemo(() => {
    const chunks: (typeof cells)[] = [];
    for (let index = 0; index < cells.length; index += columns) chunks.push(cells.slice(index, index + columns));
    return chunks;
  }, [cells, columns]);
  // Window of rows drawn in the grid; the spacers keep the scroll height.
  const windowStart = Math.max(0, Math.min(firstRow, Math.max(0, rows.length - gridVisibleRows)) - gridOverscan);
  const windowEnd = Math.min(rows.length, windowStart + gridVisibleRows + gridOverscan * 2);
  const count = (tab: SheetVariety) => props.sacks.reduce((total, sack) => total + (sackLotKey(sack) === tabLotKey(tab) ? 1 : 0), 0);
  const activeLots = props.lots.filter((lot) => active && lotTab(lot) === active);
  const activeKilograms = activeLots.reduce((total, lot) => total + lot.grams, 0n);
  const totalSacks = props.lots.reduce((total, lot) => total + lot.sacks, 0);
  const totalGrams = props.lots.reduce((total, lot) => total + lot.grams, 0n);
  const canCapture = Boolean(active) && !props.weighingLocked && !locked;
  // The cells stay editable while a sack is being saved so the keyboard and
  // the focus are kept between sacks; saving is what waits.
  const captureEditable = Boolean(active) && !props.weighingLocked && !props.blocked;
  const canAdd = canCapture && props.gross.trim().length > 0;
  const money = (field: 'grossCents' | 'freightCents' | 'liquidCents') => (preview.kind === 'ready' ? formatPreviewMoney(preview[field]) : 'Pendiente');
  const canSave = !locked && props.sacks.length > 0 && preview.kind === 'ready';
  // Freight as in the sale (CL-ST28): «Por sacos» or «Por kilaje»; a rate of
  // 0 means the purchase goes without freight.
  const freightOn = (moneyInputToCents(values.freightRate) ?? 0) > 0;
  const basis = values.freightBasis === 'none' ? 'sack' : values.freightBasis;
  const wholesalerFreight = freightOn && values.freightChargedTo === 'wholesaler';

  useBottomNav({
    back: { label: 'Atrás', disabled: props.busy, onPress: props.onBack },
    home: { label: 'Menú', accessibilityLabel: 'Menú principal', disabled: props.busy, onPress: props.onGoHome },
    // Spec 031 (CL-31-02): the strip carries what is saved and the only «Guardar».
    next: { label: props.busy ? 'Guardando…' : 'Guardar compra', accessibilityLabel: 'Guardar compra', disabled: !canSave, onPress: props.onSave, tone: 'purchase', summary: totalSacks ? `COMPRA · ${totalSacks} ${sackWord(totalSacks)} · ${formatKilograms(gramsToKg(totalGrams))} · ${money('liquidCents')}` : undefined },
  });

  function goToSack() {
    const typed = target.trim();
    if (!/^\d{1,6}$/.test(typed)) { setTargetMessage('Escribe el número del saco.'); return; }
    const sack = props.sacks.find((item) => item.sequence === Number(typed));
    if (!sack) { setTargetMessage(`No hay un saco ${typed} vigente.`); return; }
    setTargetMessage(null);
    setHighlightedId(sack.id);
    if (sackLotKey(sack) !== activeKey) { props.onSelectVariety(props.varieties.find((tab) => tabLotKey(tab) === sackLotKey(sack))?.id ?? sack.varietyId); return; }
    const index = Math.floor(activeSacks.indexOf(sack) / columns);
    setFirstRow(index);
    gridRef.current?.scrollTo({ animated: true, y: Math.max(0, (index - 2) * sheetRowHeight) });
  }

  return (
    <AppScreen contentContainerStyle={s.screen} scrollRef={screenRef} testID="purchase-sheet">
      <AppHeader eyebrow="Módulo de compra" subtitle="Recepción y pesaje en centro de acopio" title="Anote" />
      <ModeStrip mode="purchase" phrase={props.modePhrase} />
      {props.notice ? <FeedbackState title={props.noticeTitle ?? 'Pendiente de confirmación central'} message={props.notice} /> : null}
      {props.errorMessage ? <FeedbackState title="No se pudo completar la operación" message={props.errorMessage} tone="error" /> : null}

      <View style={[s.card, sheetLayout.details]} testID="sheet-details">
        <View style={sheetLayout.detailWide}>
          {props.onProviderNameChange ? (
            <>
              <FormField appearance="stitch" autoComplete="off" autoCorrect={false} editable={!props.detailsLocked && !locked} importantForAutofill="no" label="Nombre del proveedor / productor" leadingIcon="person" maxLength={160} onChangeText={props.onProviderNameChange} onSubmitEditing={() => phoneRef.current?.focus()} placeholder="Nombre del productor o comunidad…" returnKeyType="next" submitBehavior="submit" value={props.details.providerName} />
              {props.providerSuggestions?.length ? (
                <View accessibilityLabel="Proveedores que coinciden" style={sheetLayout.suggestions}>
                  {props.providerSuggestions.map((item) => (
                    <Pressable accessibilityHint="Completa el celular del proveedor" accessibilityLabel={`Elegir ${item.label}`} accessibilityRole="button" key={item.id} onPress={() => props.onPickProvider?.(item.id)} style={({ pressed }) => [sheetLayout.suggestion, pressed && s.dimmed]}>
                      <SymbolView fallback={null} name={{ android: 'person', ios: 'person', web: 'person' }} size={16} tintColor="#727974" />
                      <Text numberOfLines={1} style={sheetLayout.suggestionText}>{item.label}</Text>
                      {item.supportingText ? <Text numberOfLines={1} style={sheetLayout.suggestionHint}>{item.supportingText}</Text> : null}
                    </Pressable>
                  ))}
                </View>
              ) : null}
            </>
          ) : <SelectionField appearance="stitch" disabled={props.detailsLocked || locked} label="Nombre del proveedor / productor" leadingIcon="person" onPress={props.onSelectProvider} placeholder="Nombre del productor o comunidad…" value={props.details.providerName} />}
        </View>
        <View style={sheetLayout.detail}><FormField appearance="stitch" autoComplete="off" autoCorrect={false} importantForAutofill="no" editable={!props.detailsLocked && !locked} keyboardType="phone-pad" label="N.° celular" onSubmitEditing={() => driverRef.current?.focus()} ref={phoneRef} returnKeyType="next" submitBehavior="submit" leadingIcon="call" onChangeText={(value) => props.onChangeDetail('providerPhone', value)} placeholder="999 000 000" value={props.details.providerPhone} /></View>
        <View style={sheetLayout.detail}><FormField appearance="stitch" autoComplete="off" autoCorrect={false} importantForAutofill="no" editable={!props.detailsLocked && !locked} label="Conductor" onSubmitEditing={() => (draftRef.current ? draftRef.current.focus() : Keyboard.dismiss())} ref={driverRef} returnKeyType="next" submitBehavior="submit" leadingIcon="badge" onChangeText={(value) => props.onChangeDetail('driverName', value)} placeholder="Opcional" value={props.details.driverName} /></View>
        <View style={[sheetLayout.detail, sheetLayout.dateField]}>
          <Text style={sheetLayout.dateLabel}>Fecha de acopio</Text>
          <Pressable accessibilityHint="Abre el calendario con Hoy y Mañana" accessibilityLabel={`Fecha de acopio: ${formatCivilDate(props.details.date)}`} accessibilityRole="button" accessibilityState={{ disabled: props.detailsLocked || locked }} disabled={props.detailsLocked || locked} onPress={() => { Keyboard.dismiss(); setDateOpen(true); }} style={({ pressed }) => [sheetLayout.dateControl, pressed && s.dimmed]} testID="purchase-date">
            <SymbolView fallback={null} name={{ android: 'calendar_today', ios: 'calendar', web: 'calendar_today' }} size={20} tintColor="#74777F" />
            <Text style={[sheetLayout.dateValue, props.detailsLocked && sheetLayout.dateValueLocked]}>{formatCivilDate(props.details.date)}</Text>
          </Pressable>
        </View>
        {props.providerNotice ? <Text accessibilityLiveRegion="polite" style={sheetLayout.providerNotice}>{props.providerNotice}</Text> : null}
      </View>

      <View style={[s.card, s.tabsCard, narrow && s.stack]}>
        <View accessibilityRole="tablist" style={s.tabs}>
          {props.varieties.length ? props.varieties.map((variety, index) => {
            const selected = variety.id === active?.id;
            const total = count(variety);
            const named = variety.quality ? `${variety.name} · ${variety.quality}` : variety.name;
            return (
              <Pressable
                accessibilityLabel={`Lote ${letter(index)}: ${named}, ${total} ${sackWord(total)}`}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                key={variety.id}
                onPress={() => props.onSelectVariety(variety.id)}
                style={[s.tab, selected && s.tabSelected]}
                testID={`lot-tab-${letter(index)}`}>
                <Text style={[s.tabLetterText, selected && s.tabTextSelected]}>{letter(index)}</Text>
                <Text numberOfLines={1} style={[s.tabName, selected && s.tabTextSelected]}>{named}</Text>
                <Text style={s.tabCountText}>{total} {sackWord(total)}</Text>
              </Pressable>
            );
          }) : <Text style={s.help}>Añade la primera variedad para empezar a pesar.</Text>}
        </View>
        {/* Edit providers / varieties sit by «Añadir lote» so the details
            stay one row, as in the mockup. */}
        {props.detailsLocked ? null : <View style={sheetLayout.tabsLinks}>{props.referenceActions}</View>}
        {/* After the first sack the server only takes the varieties chosen
            at the start: the button stays, disabled, with the reason. */}
        {props.onAddVariety || props.addVarietyLockedReason ? (
          <Pressable accessibilityHint={props.addVarietyLockedReason} accessibilityLabel="Añadir lote o variedad" accessibilityRole="button" accessibilityState={{ disabled: locked || !props.onAddVariety }} disabled={locked || !props.onAddVariety} onPress={props.onAddVariety} style={({ pressed }) => [s.addLot, (pressed || locked || !props.onAddVariety) && s.dimmed]}>
            <SymbolView fallback={null} name={{ android: 'add', ios: 'plus', web: 'add' }} size={20} tintColor={color.brand} />
            <Text style={s.addLotText}>Añadir lote / variedad</Text>
          </Pressable>
        ) : null}
      </View>

      <View style={[s.card, sheetLayout.lotSection]} testID="sheet-lot">
        {active ? (
        <View style={[s.lotHeader, narrow && s.stack]}>
          <View style={s.lotChip}>
            <Text numberOfLines={1} style={s.lotChipText}>{active?.name ?? 'Sin variedad'}</Text>
            {props.qualityName ? <View style={sheetLayout.quality}><Text style={sheetLayout.qualityText}>{props.qualityName}</Text></View> : null}
            {(props.onEditLot || props.characteristics) && !props.weighingLocked ? (
              <Pressable accessibilityLabel={props.onEditLot ? 'Editar o cambiar variedad y calidad' : 'Cambiar calidad y procedencia de los próximos sacos'} accessibilityRole="button" disabled={locked} onPress={() => (props.onEditLot ? props.onEditLot() : setCharacteristicsOpen(true))} style={sheetLayout.edit}>
                <SymbolView fallback={null} name={{ android: 'edit', ios: 'pencil', web: 'edit' }} size={18} tintColor={color.brand} />
              </Pressable>
            ) : null}
          </View>
          <View style={sheetLayout.lotEnd}>
            {active ? <View style={s.lotBadge}><Text style={s.lotBadgeText}>Lote {letter(activeIndex)}</Text></View> : null}
            {/* Spec 031 (CL-31-09): what voids sacks sits here, away from the
                capture row: «Anular saco» while correcting one, otherwise
                «Eliminar rápido». */}
            {editing && editingSack && !props.weighingLocked ? (
              <Pressable accessibilityHint={props.onVoidSack ? 'Pide confirmación' : 'Para anular un saco se necesita conexión y que esté sincronizado'} accessibilityLabel={`Anular saco ${editingSack.sequence}`} accessibilityRole="button" accessibilityState={{ disabled: locked || !props.onVoidSack }} disabled={locked || !props.onVoidSack} onPress={() => props.onVoidSack?.(editingSack.id)} style={({ pressed }) => [sheetLayout.remove, (pressed || locked || !props.onVoidSack) && s.dimmed]} testID="purchase-void-sack">
                <SymbolView fallback={null} name={{ android: 'block', ios: 'nosign', web: 'block' }} size={18} tintColor={color.danger} />
                <Text style={sheetLayout.removeText}>Anular saco {editingSack.sequence}</Text>
              </Pressable>
            ) : null}
            {props.onQuickVoid && !editing ? (
              <Pressable accessibilityHint="Anula con su motivo los últimos sacos del lote, hasta diez; pide confirmación" accessibilityLabel={`Eliminar rápido los últimos ${props.quickVoidCount ?? 10} sacos`} accessibilityRole="button" accessibilityState={{ disabled: locked }} disabled={locked} onPress={() => { Keyboard.dismiss(); props.onQuickVoid?.(); }} style={({ pressed }) => [sheetLayout.remove, (pressed || locked) && s.dimmed]} testID="purchase-quick-void">
                <SymbolView fallback={null} name={{ android: 'delete_sweep', ios: 'trash', web: 'delete_sweep' }} size={18} tintColor={color.danger} />
                <Text style={sheetLayout.removeText}>Eliminar {props.quickVoidCount ?? 10} {(props.quickVoidCount ?? 10) === 1 ? 'saco' : 'sacos'}</Text>
              </Pressable>
            ) : null}
            {props.onRemoveVariety && active && !activeSacks.length ? (
              <Pressable accessibilityLabel={`Quitar lote ${letter(activeIndex)}`} accessibilityRole="button" disabled={locked} onPress={() => props.onRemoveVariety?.(active.id)} style={sheetLayout.remove}>
                <SymbolView fallback={null} name={{ android: 'delete_sweep', ios: 'trash', web: 'delete_sweep' }} size={16} tintColor={color.danger} />
                <Text style={sheetLayout.removeText}>Quitar lote</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
        ) : null}

        <View style={[s.gridHeader, narrow && s.stack]}>
          <View style={[sheetLayout.gridTitle, narrow && s.stack]}>
            <Text accessibilityRole="header" style={s.overline}>Sacos (kg)</Text>
            {props.weighingLocked ? <Text style={sheetLayout.gridHint}>· Pesaje cerrado</Text> : null}
          </View>
          <View style={s.goTo}>
            <SheetInput accessibilityLabel="Número del saco" keyboardType="number-pad" onChangeText={(value) => { setTarget(value); setTargetMessage(null); }} onSubmitEditing={goToSack} placeholder="Ir al saco N.°" returnKeyType="go" style={sheetLayout.goToInput} value={target} />
            <Pressable accessibilityLabel="Ir al saco" accessibilityRole="button" disabled={!props.sacks.length} onPress={goToSack} style={({ pressed }) => [sheetLayout.goToButton, (pressed || !props.sacks.length) && s.dimmed]}><SymbolView fallback={null} name={{ android: 'search', ios: 'magnifyingglass', web: 'search' }} size={18} tintColor={color.brand} /></Pressable>
            <View style={s.countBadge}><Text style={s.countBadgeText}>{activeSacks.length} de {shownCells} {sackWord(shownCells)}</Text></View>
          </View>
        </View>
        {targetMessage ? <Text accessibilityLiveRegion="polite" style={s.targetMessage}>{targetMessage}</Text> : null}

        <View style={s.gridBox}>
          {rows.length ? null : <Text style={s.empty}>{active ? 'Escribe el peso bruto del primer saco.' : 'Elige el proveedor y añade un lote o variedad para empezar a pesar.'}</Text>}
          <ScrollView
            keyboardShouldPersistTaps="handled"
            nestedScrollEnabled
            onScroll={(event) => {
              const row = Math.floor(event.nativeEvent.contentOffset.y / sheetRowHeight);
              if (row !== firstRow) setFirstRow(row);
            }}
            ref={gridRef}
            scrollEventThrottle={32}
            style={s.grid}
            testID="sack-grid">
            <View style={{ height: Math.max(0, windowStart) * sheetRowHeight }} />
            {rows.slice(windowStart, windowEnd).map((row, position) => (
              <View key={`row-${windowStart + position}`} style={s.gridRow}>
                {row.map((cell) => {
                  if (cell.kind === 'blank') {
                    return (
                      <Pressable accessibilityElementsHidden importantForAccessibility="no-hide-descendants" key={`blank-${cell.offset}`} onPress={() => draftRef.current?.focus()} style={[s.cell, sheetLayout.cellBlank]} testID={`sack-blank-${cell.offset}`}>
                        <View style={[s.cellNumber, sheetLayout.cellNumberBlank]}><Text style={[s.cellNumberText, sheetLayout.cellNumberBlankText]}>{String(nextSequence + cell.offset).padStart(2, '0')}</Text></View>
                        <View style={s.cellValue}><Text style={sheetLayout.cellBlankText}>0</Text></View>
                        {narrow ? null : <Text style={s.cellUnit}>kg</Text>}
                      </Pressable>
                    );
                  }
                  if (cell.kind === 'pending') {
                    const sequence = nextSequence + cell.offset;
                    return (
                      <View accessibilityLabel={`Saco ${sequence}: guardando 100 kilos`} key={`pending-${cell.offset}`} style={s.cell} testID={`sack-pending-${sequence}`}>
                        <View style={s.cellNumber}><Text style={s.cellNumberText}>{String(sequence).padStart(2, '0')}</Text></View>
                        <View style={s.cellValue}><Text style={s.cellValueText}>100</Text></View>
                        {narrow ? null : <Text style={s.cellUnit}>kg</Text>}
                      </View>
                    );
                  }
                  if (cell.kind === 'draft') {
                    return (
                      <View key="draft" style={[s.cell, narrow && sheetLayout.cellNarrow, sheetLayout.cellDraft]} testID="sack-draft">
                        <View style={[s.cellNumber, sheetLayout.cellNumberDraft]}><Text style={s.cellNumberText}>{String(nextSequence).padStart(2, '0')}</Text></View>
                        <SheetInput accessibilityLabel="Peso bruto (kg)" autoComplete="off" autoCorrect={false} importantForAutofill="no" editable={captureEditable} keyboardType="number-pad" onChangeText={(value) => props.onGrossChange(value.replace(/[^0-9]/g, ''))} onSubmitEditing={canAdd ? () => { keepTyping.current = true; props.onSaveSack(); } : undefined} placeholder="0" ref={draftRef} returnKeyType="next" style={[sheetLayout.cellInput, narrow && sheetLayout.cellInputNarrow]} submitBehavior="submit" value={props.gross} />
                        {narrow ? null : <Text style={s.cellUnit}>kg</Text>}
                        <Pressable accessibilityLabel={`Limpiar el peso del saco ${nextSequence}`} accessibilityRole="button" disabled={!props.gross} hitSlop={touchSlop(22, 24)} onPress={() => { props.onGrossChange(''); draftRef.current?.focus(); }} style={({ pressed }) => [sheetLayout.clear, !props.gross && sheetLayout.clearIdle, pressed && s.dimmed]}>
                          <SymbolView fallback={null} name={{ android: 'close', ios: 'xmark', web: 'close' }} size={14} tintColor="#727974" />
                        </Pressable>
                      </View>
                    );
                  }
                  const { sack } = cell;
                  const current = sack.sequence === props.editingSequence;
                  if (current) {
                    return (
                      <View key={sack.id} style={[s.cell, narrow && sheetLayout.cellNarrow, s.cellHighlighted]} testID={`sack-${sack.sequence}`}>
                        <View style={s.cellNumber}><Text style={s.cellNumberText}>{String(sack.sequence).padStart(2, '0')}</Text></View>
                        <SheetInput accessibilityLabel="Peso bruto (kg)" autoComplete="off" autoCorrect={false} importantForAutofill="no" autoFocus editable={captureEditable} keyboardType="number-pad" onChangeText={(value) => props.onGrossChange(value.replace(/[^0-9]/g, ''))} onSubmitEditing={canAdd ? () => { keepTyping.current = true; props.onSaveSack(); } : undefined} returnKeyType="done" style={[sheetLayout.cellInput, narrow && sheetLayout.cellInputNarrow]} submitBehavior="submit" value={props.gross} />
                        {narrow ? null : <Text style={s.cellUnit}>kg</Text>}
                        <Pressable accessibilityLabel={`Cancelar la corrección del saco ${sack.sequence}`} accessibilityRole="button" disabled={locked} hitSlop={touchSlop(22, 24)} onPress={props.onCancelEdit} style={({ pressed }) => [sheetLayout.clear, pressed && s.dimmed]}>
                          <SymbolView fallback={null} name={{ android: 'close', ios: 'xmark', web: 'close' }} size={14} tintColor="#727974" />
                        </Pressable>
                      </View>
                    );
                  }
                  return (
                    <Pressable
                      accessibilityHint={props.weighingLocked ? undefined : 'Corrige el peso de este saco'}
                      accessibilityLabel={`Saco ${sack.sequence}: ${sack.netDisplay} kilos netos. ${sack.detail}`}
                      accessibilityRole="button"
                      disabled={props.weighingLocked || locked}
                      key={sack.id}
                      onPress={() => props.onEditSack(sack.id)}
                      style={({ pressed }) => [s.cell, sack.id === highlightedId && s.cellHighlighted, pressed && s.dimmed]}
                      testID={`sack-${sack.sequence}`}>
                      <View style={s.cellNumber}><Text style={s.cellNumberText}>{String(sack.sequence).padStart(2, '0')}</Text></View>
                      <View style={s.cellValue}><Text style={s.cellValueText}>{sack.grossDisplay ?? sack.netDisplay}</Text></View>
                      {narrow ? null : <Text style={s.cellUnit}>kg</Text>}
                    </Pressable>
                  );
                })}
                {Array.from({ length: columns - row.length }, (_, index) => <View key={`gap-${index}`} style={[s.cell, s.cellGap]} />)}
              </View>
            ))}
            <View style={{ height: Math.max(0, rows.length - windowEnd) * sheetRowHeight }} />
          </ScrollView>
        </View>

        {props.weighingLocked ? null : (
          <View style={sheetLayout.addRow} testID="sheet-capture">
            <Pressable accessibilityLabel={props.busy ? 'Guardando saco' : editing ? 'Guardar corrección' : 'Añadir saco'} accessibilityRole="button" disabled={!canAdd} onPress={props.onSaveSack} style={({ pressed }) => [sheetLayout.addSack, (pressed || !canAdd) && s.dimmed]} testID="add-sack">
              <SymbolView fallback={null} name={{ android: 'add_circle', ios: 'plus.circle', web: 'add_circle' }} size={18} tintColor={accent.emerald.ink} />
              <Text style={sheetLayout.addSackText}>{props.busy ? 'Guardando…' : editing ? `Guardar corrección del saco ${props.editingSequence}` : 'Añadir saco'}</Text>
            </Pressable>
            <View style={sheetLayout.tareBox}>
              <SymbolView fallback={null} name={{ android: 'scale', ios: 'scalemass', web: 'scale' }} size={18} tintColor={accent.emerald.pillInk} />
              <Text style={sheetLayout.tareLabel}>{editing ? `Tara del saco ${props.editingSequence}` : 'Tara por saco'}</Text>
              <SheetInput accessibilityLabel="Tara (kg)" autoComplete="off" autoCorrect={false} importantForAutofill="no" editable={captureEditable} keyboardType="number-pad" onChangeText={(value) => props.onTareChange(value.replace(/[^0-9]/g, ''))} placeholder="0" style={sheetLayout.tareInput} value={props.tare} />
              <Text style={sheetLayout.tareUnit}>kg</Text>
              {editing ? <Pressable accessibilityLabel="Cancelar corrección" accessibilityRole="button" disabled={locked} onPress={props.onCancelEdit} style={sheetLayout.cancel}><Text style={sheetLayout.cancelText}>Cancelar</Text></Pressable> : null}
            </View>
            {props.onQuickLoad && !editing ? (
              <Pressable accessibilityHint="Registra diez sacos de 100 kilos brutos con la tara del lote; luego puedes corregir cada peso" accessibilityLabel="Carga rápida de 10 sacos a 100 kilos" accessibilityRole="button" accessibilityState={{ disabled: !canCapture }} disabled={!canCapture} onPress={() => { Keyboard.dismiss(); props.onQuickLoad?.(); }} style={({ pressed }) => [sheetLayout.quickLoad, (pressed || !canCapture) && s.dimmed]} testID="purchase-quick-load">
                <SymbolView fallback={null} name={{ android: 'library_add', ios: 'plus.square.on.square', web: 'library_add' }} size={18} tintColor={accent.emerald.pillInk} />
                <Text style={sheetLayout.quickLoadText}>Carga rápida 10 × 100 kg</Text>
              </Pressable>
            ) : null}
          </View>
        )}

        <View style={sheetLayout.subtotal}>
          <View style={s.subtotalCopy}>
            <SymbolView fallback={null} name={{ android: 'scale', ios: 'scalemass', web: 'scale' }} size={22} tintColor={accent.emerald.ink} />
            <Text style={s.subtotalTitle}>Subtotal del lote {active ? letter(activeIndex) : ''}</Text>
            <Text style={s.help}>({activeSacks.length} {sackWord(activeSacks.length)} con peso)</Text>
          </View>
          <View style={s.subtotalWeight}>
            <Text style={s.help}>Peso total lote:</Text>
            <Text accessibilityLabel={`Peso total del lote: ${formatKilograms(gramsToKg(activeKilograms))}`} style={s.subtotalValue}>{formatKilograms(gramsToKg(activeKilograms)).replace(' kg', '')}</Text>
            <Text style={sheetLayout.kgUnit}>kg</Text>
          </View>
        </View>
      </View>

      <View onLayout={(event) => { tableY.current = event.nativeEvent.layout.y; }} style={s.card} testID="sheet-table">
        <View style={s.sectionHeader}>
          <View style={s.sectionTitleRow}>
            <Text accessibilityRole="header" style={s.sectionTitle}>Resultado de compra por variedad / lote</Text>
          </View>
          <Text style={s.help}>Cálculos automáticos acumulados</Text>
        </View>
        <SheetTable>
        <View style={s.tableHead}>
          <Text style={[s.th, cols.lot]}>Lote</Text>
          <Text style={[s.th, cols.variety]}>Variedad papa</Text>
          <Text style={[s.th, cols.sacks]}>N.° sacos</Text>
          <Text style={[s.th, cols.weight]}>Peso total (KG)</Text>
          <Text style={[s.th, cols.price]}>Precio / kg (S/)</Text>
          <Text style={[s.th, cols.amount]}>Subtotal (S/)</Text>
        </View>
        {props.lots.length ? props.lots.map((lot) => {
          const draftLot = values.lots[lot.key] ?? emptyLotDraft;
          const amount = preview.kind === 'ready' ? preview.lots.find((item) => item.key === lot.key)?.amountCents : previewLotAmount(lot, props.values.lots[lot.key]);
          const described = `${lot.varietyName}${lot.qualityName ? ` · ${lot.qualityName}` : ''}`;
          const tab = lotTab(lot);
          const current = Boolean(active) && tab === active;
          return (
            <View key={lot.key} style={[s.tableRow, current && sheetLayout.rowActive]} testID={`lot-${lot.letter}`}>
              <View style={cols.lot}><Pressable accessibilityLabel={`Ir al lote ${lot.letter}`} accessibilityRole="button" onPress={() => props.onSelectVariety(tab?.id ?? lot.varietyId)} style={s.lotTouch}><View style={[s.lotTag, !current && sheetLayout.lotTagIdle]}><Text style={[s.lotTagText, !current && sheetLayout.lotTagTextIdle]}>Lote {lot.letter}</Text></View></Pressable></View>
              <View style={cols.variety}>
                <SheetInput accessibilityLabel={`Nombre del lote ${lot.letter} (opcional)`} editable={!locked} maxLength={60} onChangeText={(value) => props.onChangeLot(lot.key, 'name', value)} placeholder={described} style={s.tableInput} value={draftLot.name} />
              </View>
              <View style={cols.sacks}><View style={s.sacksPill}><Text style={s.sacksPillText}>{lot.sacks} {sackWord(lot.sacks)}</Text></View></View>
              <View style={cols.weight}><View style={s.weightPill}><Text style={s.weightPillText}>{formatKilograms(lot.netWeightKg)}</Text></View></View>
              <View style={[cols.price, s.priceCell]}>
                <SheetInput accessibilityLabel={draftLot.priceBasis === 'kilogram' ? `Precio por kilogramo, lote ${lot.letter} (S/)` : `Precio por saco, lote ${lot.letter} (S/)`} editable={!locked} keyboardType="decimal-pad" onChangeText={(value) => props.onChangeLot(lot.key, 'unitPrice', value)} placeholder="0" style={[s.tableInput, s.priceInput]} value={draftLot.unitPrice} />
              </View>
              <Text accessibilityLabel={`Importe del lote ${lot.letter}: ${amount ? formatPreviewMoney(amount) : 'Pendiente'}`} style={[s.amount, cols.amount]}>{amount ? formatPreviewMoney(amount) : 'Pendiente'}</Text>
            </View>
          );
        }) : null}
        {/* Varieties still without sacks, as the «0 sacos» row of the mockup. */}
        {props.varieties.filter((variety) => !props.lots.some((lot) => lotTab(lot) === variety)).map((variety) => (
          <View key={`empty-${variety.id}`} style={s.tableRow} testID={`lot-empty-${variety.id}`}>
            <View style={cols.lot}><View style={[s.lotTag, sheetLayout.lotTagIdle]}><Text style={[s.lotTagText, sheetLayout.lotTagTextIdle]}>Sin sacos</Text></View></View>
            <View style={cols.variety}><Text numberOfLines={1} style={sheetLayout.emptyVariety}>{variety.quality ? `${variety.name} · ${variety.quality}` : variety.name}</Text></View>
            <View style={cols.sacks}><View style={s.sacksPill}><Text style={s.sacksPillText}>0 sacos</Text></View></View>
            <View style={cols.weight}><View style={s.weightPill}><Text style={s.weightPillText}>0 kg</Text></View></View>
            <View style={[cols.price, s.priceCell]}><Text style={sheetLayout.emptyPrice}>Precio al pesar</Text></View>
            <Text accessibilityLabel={`${variety.name}: sin sacos, S/ 0`} style={[s.amount, cols.amount]}>S/ 0</Text>
          </View>
        ))}
        </SheetTable>
        {props.lots.length || props.varieties.length ? null : <Text style={s.empty}>Los lotes aparecen al registrar el primer saco.</Text>}
        <View style={sheetLayout.totals}>
          <BigTotal label="Total sacos:" unit="uds" value={`${totalSacks}`} />
          <BigTotal label="Total kilos:" unit="kg" value={formatKilograms(gramsToKg(totalGrams)).replace(' kg', '')} />
          <BigTotal accessibilityLabel={`Total compra: ${money('grossCents')}`} label="Total compra:" strong value={money('grossCents')} />
        </View>
      </View>

      <View style={s.card} testID="sheet-freight">
        <View style={s.sectionHeader}>
          <View style={s.sectionTitleRow}>
            <SymbolView fallback={null} name={{ android: 'local_shipping', ios: 'truck.box', web: 'local_shipping' }} size={22} tintColor={color.brand} />
            <Text accessibilityRole="header" style={s.sectionTitle}>Flete de transporte (descuento / acopio)</Text>
          </View>
          <View accessibilityRole="radiogroup" style={sheetLayout.segment}>
            {([['sack', 'Por sacos'], ['kilogram', 'Por kilaje']] as const).map(([value, label]) => (
              <Pressable accessibilityLabel={`Flete: ${label.toLowerCase()}`} accessibilityRole="radio" accessibilityState={{ checked: basis === value }} disabled={locked} key={value} onPress={() => props.onChange('freightBasis', value)} style={[sheetLayout.segmentOption, basis === value && sheetLayout.segmentSelected]}>
                <Text style={[sheetLayout.segmentText, basis === value && s.onBrand]}>{label}</Text>
              </Pressable>
            ))}
          </View>
        </View>
        {(
          <View style={s.freightRow}>
            <View style={s.freightChip}>
              <Text style={s.freightQuantity}>{basis === 'sack' ? `${totalSacks}` : formatKilograms(gramsToKg(totalGrams)).replace(' kg', '')}</Text>
              <Text style={sheetLayout.freightUnit}>{basis === 'sack' ? sackWord(totalSacks) : 'kg'}</Text>
              <Text style={s.freightTimes}>× S/</Text>
              <SheetInput accessibilityLabel="Tarifa de flete (S/)" editable={!locked} keyboardType="decimal-pad" onChangeText={(value) => props.onChange('freightRate', value)} placeholder="0" style={s.freightInput} value={values.freightRate} />
            </View>
            <Text style={[s.help, narrow ? s.fullLine : s.grow]}>{freightOn ? 'Tarifa por unidad seleccionada' : 'Tarifa 0: la compra va sin flete'}</Text>
            <Text style={sheetLayout.freightLabel}>Subtotal flete:</Text>
            <Text accessibilityLabel={`Subtotal de flete: ${money('freightCents')}`} style={s.freightAmount}>{money('freightCents')}</Text>
          </View>
        )}
        <View style={sheetLayout.freightMore}>
          <View style={sheetLayout.vehicle}><SelectionField appearance="stitch" disabled={props.detailsLocked || locked} label="Vehículo (opcional)" leadingIcon="local_shipping" onPress={props.onSelectVehicle} placeholder="Seleccionar placa" value={props.details.vehiclePlate} /></View>
          {freightOn ? (
            <View style={sheetLayout.payer}>
              <Text style={sheetLayout.payerLabel}>¿Quién asume el flete?</Text>
              <View accessibilityRole="radiogroup" style={sheetLayout.segment}>
                {([['provider', 'Se descuenta al proveedor'], ['wholesaler', 'Lo paga el Mayorista']] as const).map(([value, label]) => (
                  <Pressable accessibilityLabel={label} accessibilityRole="radio" accessibilityState={{ checked: values.freightChargedTo === value }} disabled={locked} key={value} onPress={() => props.onChange('freightChargedTo', value)} style={[sheetLayout.segmentOption, values.freightChargedTo === value && sheetLayout.segmentSelected]}>
                    <Text style={[sheetLayout.segmentText, values.freightChargedTo === value && s.onBrand]}>{label}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          ) : null}
        </View>
        {wholesalerFreight ? <Text style={s.help}>No se descuenta del proveedor; queda como flete pendiente con el transportista.</Text> : null}
      </View>

      <View style={s.card} testID="sheet-summary">
        <View style={[s.sectionHeader, sheetLayout.summaryHead]}>
          <View style={s.sectionTitleRow}>
            <SymbolView fallback={null} name={{ android: 'account_balance_wallet', ios: 'wallet.pass', web: 'account_balance_wallet' }} size={22} tintColor={color.brand} />
            <Text accessibilityRole="header" style={s.sectionTitle}>Resumen de liquidación</Text>
          </View>
          <Text style={s.balance}>Balance comercial</Text>
        </View>
        <View style={sheetLayout.summary}>
          <View style={sheetLayout.summaryLeft}>
            <Line label="Total pago (producto):" value={money('grossCents')} />
            <Line label={wholesalerFreight ? 'Flete a cargo del Mayorista (no se descuenta)' : 'Total flete (descuento):'} value={!freightOn ? 'S/ 0' : wholesalerFreight || preview.kind !== 'ready' ? money('freightCents') : `- ${money('freightCents')}`} />
            <View style={[sheetLayout.line, narrow && sheetLayout.lineWrap]}>
              <Text style={[sheetLayout.lineLabel, narrow && sheetLayout.lineLabelFull]}>Otros cargos / ajustes:</Text>
              <Text style={sheetLayout.currency}>S/</Text>
              <SheetInput accessibilityLabel="Otros descuentos (S/)" editable={!locked} keyboardType="decimal-pad" onChangeText={(value) => props.onChange('discounts', value)} placeholder="0" style={[sheetLayout.lineInput, narrow && sheetLayout.lineInputFill]} value={values.discounts} />
            </View>
          </View>
          <View style={[sheetLayout.summaryRight, narrow && sheetLayout.summaryRightNarrow]}>
            <View style={[sheetLayout.advance, narrow && sheetLayout.lineWrap]}>
              <Text style={[sheetLayout.payerLabel, narrow && sheetLayout.lineLabelFull]}>Adelanto entregado:</Text>
              <Text style={sheetLayout.currency}>S/</Text>
              <SheetInput accessibilityLabel="Adelantos (S/)" editable={!locked} keyboardType="decimal-pad" onChangeText={(value) => props.onChange('advances', value)} placeholder="0" style={[sheetLayout.lineInput, narrow && sheetLayout.lineInputFill]} value={values.advances} />
            </View>
            <View style={sheetLayout.net}>
              <View>
                <Text style={sheetLayout.netTitle}>Total neto a liquidar</Text>
                <Text style={sheetLayout.netHelp}>{values.paymentMode === 'cash' ? 'Saldo a pagar en mano' : 'Saldo a crédito, en cuotas'}</Text>
              </View>
              <Text accessibilityLabel={`Total neto a liquidar: ${money('liquidCents')}`} style={sheetLayout.netValue}>{money('liquidCents')}</Text>
            </View>
            <View style={sheetLayout.payment}>
              <Text style={sheetLayout.payerLabel}>Forma de pago</Text>
              <View accessibilityRole="radiogroup" style={sheetLayout.segment}>
                {([['cash', 'Contado'], ['credit', 'Crédito']] as const).map(([value, label]) => (
                  <Pressable accessibilityLabel={label} accessibilityRole="radio" accessibilityState={{ checked: values.paymentMode === value }} disabled={locked} key={value} onPress={() => props.onChange('paymentMode', value)} style={[sheetLayout.segmentOption, values.paymentMode === value && sheetLayout.segmentSelected]}>
                    <Text style={[sheetLayout.segmentText, values.paymentMode === value && s.onBrand]}>{label}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </View>
        </View>
        {values.paymentMode === 'credit' ? <InstallmentRows busy={locked} installments={values.installments} onAdd={props.onAddInstallment} onChange={props.onChangeInstallment} onRemove={props.onRemoveInstallment} /> : null}
        {preview.kind !== 'ready' && props.sacks.length ? <FeedbackState title={preview.kind === 'invalid' ? 'Revisa la liquidación' : 'Importes pendientes'} message={preview.message} tone={preview.kind === 'invalid' ? 'error' : undefined} /> : null}
        <Text style={s.help}>Importes provisionales: el servidor los verifica al guardar y registra la compra, el flete y la caja o la cuenta por pagar.</Text>
      </View>

      {/* Spec 031 (CL-31-02): «Guardar compra» lives only in the bottom strip. */}
      {props.onClear ? (
        <View style={s.actions}>
          <Pressable accessibilityLabel="Limpiar registro" accessibilityRole="button" disabled={locked} onPress={props.onClear} style={({ pressed }) => [s.clear, (pressed || locked) && s.dimmed]}>
            <SymbolView fallback={null} name={{ android: 'restart_alt', ios: 'arrow.counterclockwise', web: 'restart_alt' }} size={20} tintColor={color.brand} />
            <Text style={s.clearText}>Limpiar registro</Text>
          </Pressable>
        </View>
      ) : null}

      {dateOpen ? <DateDialog onCancel={() => setDateOpen(false)} onPick={(value) => { setDateOpen(false); props.onChangeDetail('date', value); }} title="Fecha de acopio" value={props.details.date} visible /> : null}
      <Modal animationType="fade" onRequestClose={() => setCharacteristicsOpen(false)} transparent visible={characteristicsOpen}>
        <View style={sheetLayout.modalBackdrop}>
          <View style={sheetLayout.modal}>
            <Text accessibilityRole="header" style={s.sectionTitle}>Calidad y procedencia de los próximos sacos</Text>
            {props.characteristics}
            <Pressable accessibilityLabel="Listo" accessibilityRole="button" onPress={() => setCharacteristicsOpen(false)} style={[s.save, sheetLayout.modalDone]}><Text style={s.saveText}>Listo</Text></Pressable>
          </View>
        </View>
      </Modal>
    </AppScreen>
  );
}

export function BigTotal({ accessibilityLabel, label, strong = false, unit, value }: { accessibilityLabel?: string; label: string; strong?: boolean; unit?: string; value: string }) {
  return (
    <View accessibilityLabel={accessibilityLabel ?? `${label} ${value}${unit ? ` ${unit}` : ''}`} accessible style={[sheetLayout.bigTotal, strong && sheetLayout.bigTotalStrong]}>
      <Text style={[sheetLayout.bigTotalLabel, strong && sheetLayout.bigTotalLabelStrong]}>{label}</Text>
      <View style={sheetLayout.bigTotalValueLine}>
        <Text style={[sheetLayout.bigTotalValue, strong && sheetLayout.bigTotalValueStrong]}>{value}</Text>
        {unit ? <Text style={sheetLayout.bigTotalUnit}>{unit}</Text> : null}
      </View>
    </View>
  );
}

export function Line({ label, value }: { label: string; value: string }) {
  const narrow = useNarrowSheet();
  return (
    <View style={[sheetLayout.line, narrow && sheetLayout.lineStacked]}>
      <Text style={[sheetLayout.lineLabel, narrow && sheetLayout.lineLabelFull]}>{label}</Text>
      <View style={sheetLayout.lineValueBox}><Text accessibilityLabel={`${label.replace(/:$/, "")}: ${value}`} style={sheetLayout.lineValue}>{value}</Text></View>
    </View>
  );
}

// Figures of the sheet (spec 031, CL-31-03).
// Spec 031 (CL-31-12): the white box of the weight, as in the image of the user.
export const cellWeightWidth = 76;
const sheetFigure = { fontFamily: figureFontFamily, fontVariant: ['tabular-nums' as const] };

// Styles of the purchase sheet that the sale sheet does not share.
const mediumColumns = StyleSheet.create({
  lot: { width: 76 },
  sacks: { width: 86 },
  weight: { width: 96 },
  price: { width: 150 },
  amount: { width: 112 },
});

export const sheetLayout = StyleSheet.create({
  // Spec 035: on a phone the cell keeps less air so three digits fit.
  cellNarrow: { gap: 2, paddingHorizontal: 4 },
  cellInputNarrow: { paddingHorizontal: 3 },
  // The header already ends in a rule: the first section and the lot under
  // the tabs do not draw a second one.
  details: { borderTopWidth: 0, flexDirection: 'row', flexWrap: 'wrap', gap: 16, paddingTop: 0 },
  lotSection: { borderTopWidth: 0, paddingTop: 0 },
  // maxWidth keeps a 360 px field inside a phone-wide card (spec 019).
  detailWide: { flexBasis: 360, flexGrow: 2, maxWidth: '100%', minWidth: 0 },
  detail: { flexBasis: 170, flexGrow: 1, maxWidth: '100%', minWidth: 0 },
  tableScroll: { flexGrow: 1, minWidth: tableMinWidth },
  tableInner: { flex: 1, gap: spacing.md },
  tabsLinks: { marginRight: 8 },
  emptyVariety: { color: color.textSecondary, fontSize: 15, fontWeight: '600' },
  emptyPrice: { color: color.textSecondary, fontSize: 13, fontWeight: '600' },
  quality: {},
  qualityText: { color: color.textSecondary, fontSize: 15, fontWeight: '600' },
  edit: { alignItems: 'center', height: touchTarget, justifyContent: 'center', width: touchTarget },
  lotEnd: { alignItems: 'center', flexDirection: 'row', gap: 12 },
  remove: { alignItems: 'center', flexDirection: 'row', gap: 6, minHeight: 48, paddingHorizontal: 10 },
  removeText: { color: color.danger, fontSize: 15, fontWeight: '700' },
  mode: { alignItems: 'center', backgroundColor: color.brand, borderRadius: 12, flexDirection: 'row', gap: 10, minHeight: 48, paddingHorizontal: 16 },
  modeSale: { backgroundColor: color.sale },
  modeText: { color: color.textOnBrand, fontSize: 18, fontWeight: '800', letterSpacing: 1.2 },
  modePhraseCenter: { alignItems: 'center', bottom: 0, justifyContent: 'center', left: 0, position: 'absolute', right: 0, top: 0 },
  modePhraseInline: { alignItems: 'flex-end', flex: 1 },
  modePhrase: { color: color.onDeepMuted, fontSize: 18, fontWeight: '600' },
  gridTitle: { alignItems: 'center', flexDirection: 'row', flexShrink: 1, flexWrap: 'wrap', gap: 6 },
  gridHint: { color: color.textSecondary, fontSize: 13, fontWeight: '500' },
  goToInput: { fontSize: 14, minHeight: touchTarget, textAlign: 'center', width: 120 },
  goToButton: { alignItems: 'center', height: touchTarget, justifyContent: 'center', width: touchTarget },
  // The cell where the next sack is typed: a stronger rule, no dashed frame.
  cellDraft: { borderColor: color.brand, borderWidth: 2 },
  clear: { alignItems: 'center', height: 36, justifyContent: 'center', width: 28 },
  clearIdle: { opacity: 0.4 },
  suggestions: { backgroundColor: '#FFFFFF', borderColor: '#CBD5E1', borderRadius: 8, borderWidth: 1, marginTop: 6, overflow: 'hidden' },
  suggestion: { alignItems: 'center', borderBottomColor: rule.color, borderBottomWidth: 1, flexDirection: 'row', gap: 8, minHeight: touchTarget, paddingHorizontal: 12 },
  suggestionText: { color: color.textPrimary, flexShrink: 1, fontSize: 14, fontWeight: '600' },
  suggestionHint: { color: color.textSecondary, fontSize: 12, marginLeft: 'auto' },
  providerNotice: { color: color.textSecondary, flexBasis: '100%', fontSize: 13 },
  cellBlank: { backgroundColor: color.tint, borderColor: color.tintStrong },
  cellNumberBlank: { backgroundColor: '#CBD5E1' },
  cellNumberBlankText: { color: '#334155' },
  cellBlankText: { ...sheetFigure, color: '#556275', fontSize: 16, fontWeight: '600' },
  quickLoad: { alignItems: 'center', backgroundColor: color.mint, borderColor: color.mintLine, borderRadius: 12, borderWidth: 1, flexDirection: 'row', gap: 8, minHeight: 56, paddingHorizontal: 16 },
  quickLoadText: { color: color.mintInk, fontSize: 15, fontWeight: '700' },
  quickLoadLabel: { flexShrink: 1 },
  dateField: { gap: 6 },
  dateLabel: { color: '#556275', fontSize: 12, fontWeight: '600', lineHeight: 16 },
  dateControl: { alignItems: 'center', backgroundColor: '#FFFFFF', borderColor: '#CBD5E1', borderRadius: 8, borderWidth: 1, flexDirection: 'row', gap: 10, minHeight: 48, paddingHorizontal: 13 },
  dateValue: { ...sheetFigure, color: color.textPrimary, fontSize: 15, fontWeight: '500' },
  dateValueLocked: { color: color.textSecondary },
  cellNumberDraft: {},
  cellInput: { ...sheetFigure, backgroundColor: '#FFFFFF', borderColor: '#E2E8F0', borderRadius: 8, borderWidth: 1, flexShrink: 1, fontSize: 16, width: cellWeightWidth, fontWeight: '800', height: touchTarget, minHeight: touchTarget, minWidth: touchTarget, paddingHorizontal: 8, paddingVertical: 0, textAlign: 'right' },
  addRow: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg },
  // Spec 031 (CL-31-13): as the image, «Añadir saco» dashed on lavender and
  // «Carga rápida» mint.
  addSack: { alignItems: 'center', backgroundColor: color.tint, borderColor: '#94A3B8', borderRadius: 12, borderStyle: 'dashed', borderWidth: 1.5, flexDirection: 'row', gap: 8, minHeight: 56, paddingHorizontal: 16 },
  addSackText: { color: color.brand, fontSize: 15, fontWeight: '700' },
  tareBox: { alignItems: 'center', flexDirection: 'row', gap: 8, minHeight: 48 },
  tareLabel: { color: color.textPrimary, fontSize: 15, fontWeight: '600' },
  tareInput: { ...sheetFigure, borderBottomColor: '#94A3B8', borderBottomWidth: 4, fontSize: 18, fontWeight: '700', minHeight: 56, paddingVertical: 2, textAlign: 'right', width: 80 },
  tareUnit: { color: color.textSecondary, fontSize: 13, fontWeight: '600' },
  cancel: { justifyContent: 'center', minHeight: touchTarget, paddingHorizontal: 8 },
  cancelText: { color: color.brand, fontSize: 14, fontWeight: '700' },
  // Spec 031 (CL-31-13): the subtotal of the lot on a lavender panel.
  subtotal: { alignItems: 'center', backgroundColor: color.tint, borderColor: color.tintStrong, borderRadius: 14, borderWidth: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'space-between', paddingHorizontal: spacing.md, paddingVertical: 12 },
  kgUnit: { color: color.textSecondary, fontSize: 13, fontWeight: '700' },
  jump: {},
  jumpText: {},
  bullet: { display: 'none' },
  rowActive: { backgroundColor: band },
  lotTagIdle: {},
  lotTagTextIdle: { color: color.textSecondary },
  basis: { flexDirection: 'row', gap: 2 },
  basisOption: { alignItems: 'center', borderRadius: 6, justifyContent: 'center', minHeight: 32, minWidth: 40, paddingHorizontal: 4 },
  basisText: { color: color.textSecondary, fontSize: 11, fontWeight: '700' },
  totals: { borderTopColor: rule.strong, borderTopWidth: rule.width, flexDirection: 'row', flexWrap: 'wrap', gap: spacing.lg, justifyContent: 'flex-end', paddingTop: spacing.sm },
  bigTotal: { alignItems: 'baseline', flexDirection: 'row', gap: spacing.sm, maxWidth: '100%' },
  bigTotalStrong: {},
  bigTotalLabel: { color: color.textSecondary, fontSize: 14, fontWeight: '600' },
  bigTotalLabelStrong: { color: color.textPrimary, fontWeight: '700' },
  bigTotalValueLine: { alignItems: 'baseline', flexDirection: 'row', gap: 4 },
  bigTotalValue: { ...sheetFigure, color: color.textPrimary, fontSize: 20, fontWeight: '600' },
  bigTotalValueStrong: { color: color.textPrimary, fontSize: 24, fontWeight: '700' },
  bigTotalUnit: { color: color.textSecondary, fontSize: 12 },
  // Segments are touched, so they keep one thin frame.
  segment: { alignSelf: 'flex-start', borderColor: '#CBD5E1', borderRadius: 8, borderWidth: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 2, padding: 2 },
  segmentOption: { alignItems: 'center', borderRadius: 6, justifyContent: 'center', minHeight: touchTarget, paddingHorizontal: 14 },
  segmentSelected: { backgroundColor: color.brand },
  segmentText: { color: color.textPrimary, fontSize: 14, fontWeight: '600' },
  freightUnit: { color: color.textSecondary, fontSize: 13, fontWeight: '600' },
  freightLabel: { color: color.textSecondary, fontSize: 13, fontWeight: '700' },
  freightMore: { alignItems: 'flex-end', flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  vehicle: { flexBasis: 260, flexGrow: 1, maxWidth: '100%' },
  payer: { flexGrow: 1, gap: 6 },
  payerLabel: { color: color.textSecondary, fontSize: 13, fontWeight: '700' },
  summaryHead: {},
  summary: { flexDirection: 'row', flexWrap: 'wrap', gap: 32 },
  summaryLeft: { flexBasis: 320, flexGrow: 1, maxWidth: '100%' },
  summaryRight: { flexBasis: 320, flexGrow: 1, gap: 12, maxWidth: '100%' },
  // Phone: the two halves stack (spec 019).
  summaryRightNarrow: {},
  line: { alignItems: 'center', borderBottomColor: rule.color, borderBottomWidth: rule.width, flexDirection: 'row', gap: 8, justifyContent: 'space-between', minHeight: 48 },
  lineLabel: { color: color.textPrimary, flex: 1, fontSize: 15, fontWeight: '500' },
  lineValueBox: { minWidth: 140 },
  lineValue: { ...sheetFigure, color: color.textPrimary, fontSize: 17, fontWeight: '600', textAlign: 'right' },
  currency: { color: color.textSecondary, fontSize: 13, fontWeight: '600' },
  lineInput: { ...sheetFigure, fontSize: 16, fontWeight: '600', minHeight: touchTarget, paddingVertical: 4, textAlign: 'right', width: 140 },
  // Phone (spec 019): label on its own line, value or input below it.
  lineStacked: { alignItems: 'stretch', flexDirection: 'column', gap: 4 },
  lineWrap: { flexWrap: 'wrap', justifyContent: 'flex-start' },
  lineLabelFull: { flexBasis: '100%', flexGrow: 0 },
  lineInputFill: { flex: 1, width: 'auto' },
  advance: { alignItems: 'center', borderBottomColor: rule.color, borderBottomWidth: rule.width, flexDirection: 'row', gap: 8, justifyContent: 'space-between', minHeight: 48 },
  // The net amount: a strong rule above, the biggest figure of the sheet.
  net: { alignItems: 'baseline', borderTopColor: rule.strong, borderTopWidth: 2, flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between', paddingTop: spacing.sm },
  netTitle: { color: color.textPrimary, fontSize: 16, fontWeight: '700' },
  netHelp: { color: color.textSecondary, fontSize: 13 },
  netValue: { ...sheetFigure, color: color.brand, fontSize: 32, fontWeight: '700' },
  payment: { gap: 6 },
  modalBackdrop: { alignItems: 'center', backgroundColor: 'rgba(15,23,42,0.45)', flex: 1, justifyContent: 'center', padding: 24 },
  modal: { backgroundColor: color.surfaceRaised, borderRadius: 12, gap: 16, maxWidth: 640, padding: 24, width: '100%' },
  modalDone: { alignSelf: 'flex-end' },
});

export function gramsToKg(grams: bigint) {
  return `${grams / 1000n}.${(grams % 1000n).toString().padStart(3, '0')}`;
}

// Text input of the sheet: registers with the screen so the keyboard never
// covers it, like FormField.
export function SheetInput({ onFocus, ref: outerRef, style, ...props }: TextInputProps & { ref?: Ref<TextInput> }) {
  const ref = useRef<TextInput>(null);
  const keyboard = useContext(KeyboardFocusContext);
  return (
    <TextInput
      onFocus={(event) => {
        keyboard?.focus(ref.current);
        onFocus?.(event);
      }}
      placeholderTextColor="#556275"
      ref={(node) => {
        ref.current = node;
        if (typeof outerRef === 'function') outerRef(node);
        else if (outerRef) outerRef.current = node;
      }}
      selectTextOnFocus
      style={[{ fontFamily: appFontFamily }, sheetStyles.input, props.editable === false && sheetStyles.inputDisabled, style, sheetStyles.touchMinimum]}
      {...props}
    />
  );
}

export function Option({ accessibilityLabel, checked, disabled, label, onPress }: { accessibilityLabel?: string; checked: boolean; disabled?: boolean; label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityLabel={accessibilityLabel ?? label} accessibilityRole="radio" accessibilityState={{ checked }} disabled={disabled} onPress={onPress} style={[sheetStyles.option, checked && sheetStyles.optionChecked]}>
      <Text style={[sheetStyles.optionText, checked && sheetStyles.onBrand]}>{label}</Text>
    </Pressable>
  );
}

export function Total({ label, strong, value }: { label: string; strong?: boolean; value: string }) {
  return (
    <View style={[sheetStyles.total, strong && sheetStyles.totalStrong]}>
      <Text style={[sheetStyles.totalLabel, strong && sheetStyles.onBrand]}>{label}:</Text>
      <Text accessibilityLabel={`${label}: ${value}`} style={[sheetStyles.totalValue, strong && sheetStyles.onBrand]}>{value}</Text>
    </View>
  );
}

export function SummaryLine({ label, value }: { label: string; value: string }) {
  return (
    <View style={sheetStyles.summaryLine}>
      <Text style={sheetStyles.summaryLabel}>{label}</Text>
      <Text accessibilityLabel={`${label}: ${value}`} style={sheetStyles.summaryValue}>{value}</Text>
    </View>
  );
}

// Spec 031 (RQ-31-01 to RQ-31-04, CL-31-01): the sheet is drawn with lines,
// columns and type, not boxes. Sections open with a title over a thin rule;
// only what is typed or touched (weights, prices, segments) keeps a border;
// figures use the figure family with fixed-width digits.
const line = rule.color;
const figure = sheetFigure;

export const sheetStyles = StyleSheet.create({
  screen: { gap: spacing.lg, maxWidth: 1280, paddingBottom: spacing.xl, paddingTop: spacing.sm },
  card: { borderTopColor: line, borderTopWidth: rule.width, gap: spacing.md, paddingTop: spacing.md },
  fields: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  field: { flexBasis: 180, flexGrow: 1, maxWidth: '100%' },
  fieldWide: { flexBasis: 320, flexGrow: 2, maxWidth: '100%' },
  help: { color: color.textSecondary, fontSize: 14, lineHeight: 20 },
  grow: { flex: 1 },
  fullLine: { width: '100%' },
  dimmed: { opacity: 0.5 },
  onBrand: { color: color.textOnBrand },

  // Lots as text tabs over one rule, the selected one underlined.
  tabsCard: { alignItems: 'flex-end', borderBottomColor: line, borderBottomWidth: rule.width, borderTopWidth: 0, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', paddingTop: 0 },
  stack: { alignItems: 'stretch', flexDirection: 'column', flexWrap: 'nowrap', justifyContent: 'flex-start' },
  tabs: { alignItems: 'flex-end', flexDirection: 'row', flexGrow: 1, flexShrink: 1, flexWrap: 'wrap', gap: spacing.md },
  tab: { alignItems: 'center', borderBottomColor: 'transparent', borderBottomWidth: 3, flexDirection: 'row', gap: spacing.sm, marginBottom: -1, minHeight: 48, paddingHorizontal: 4 },
  tabSelected: { borderBottomColor: color.vividLine },
  tabLetter: {},
  tabLetterSelected: {},
  tabLetterText: { color: color.textSecondary, fontSize: 15, fontWeight: '700' },
  tabName: { color: color.textSecondary, fontSize: 17, fontWeight: '600', maxWidth: 200 },
  tabTextSelected: { color: color.textPrimary, fontWeight: '700' },
  tabCount: {},
  tabCountSelected: {},
  tabCountText: { ...figure, color: color.textSecondary, fontSize: 14, fontWeight: '600' },
  addLot: { alignItems: 'center', flexDirection: 'row', gap: 6, minHeight: 48, paddingHorizontal: spacing.sm },
  addLotText: { color: color.brand, fontSize: 15, fontWeight: '700' },

  lotHeader: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'space-between' },
  lotChip: { alignItems: 'center', flexDirection: 'row', flexShrink: 1, gap: spacing.sm, minHeight: 44 },
  lotChipText: { color: color.textPrimary, flexShrink: 1, fontSize: 22, fontWeight: '700', maxWidth: 420 },
  lotBadge: {},
  lotBadgeText: { color: color.textSecondary, fontSize: 14, fontWeight: '700' },
  gridHeader: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'space-between' },
  gridTitles: { flexShrink: 1, gap: 2 },
  overline: { color: color.textPrimary, fontSize: 15, fontWeight: '700' },
  goTo: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  goToInput: { minHeight: touchTarget, textAlign: 'center', width: 140 },
  goToButton: { alignItems: 'center', justifyContent: 'center', minHeight: touchTarget, minWidth: 48, paddingHorizontal: spacing.sm },
  goToButtonText: { color: color.brand, fontSize: 15, fontWeight: '700' },
  countBadge: {},
  countBadgeText: { ...figure, color: color.textSecondary, fontSize: 14, fontWeight: '600' },
  targetMessage: { color: color.danger, fontSize: 14, fontWeight: '600' },
  // The sacks: one cell per sack on a rule, no frame around the grid.
  // Spec 031 (CL-31-13): the sacks on a lavender panel, as the image.
  gridBox: { backgroundColor: '#F5F7FF', borderColor: color.tintStrong, borderRadius: 16, borderWidth: 1, padding: 8 },
  grid: { maxHeight: gridMaxHeight },
  gridRow: { alignItems: 'center', flexDirection: 'row', gap: 8, height: sheetRowHeight },
  // Spec 031 (CL-31-09): a cell is something to press, so it has the tactile
  // relief (1 px border, 4 px bottom) and 56 px of height.
  // Spec 031 (CL-31-12): the compact cell of the image of the user: a light
  // tile, the number in a dark box and the weight in a white box.
  cell: { alignItems: 'center', backgroundColor: color.tintStrong, borderColor: color.tintStrong, borderRadius: 12, borderWidth: 1, flex: 1, flexDirection: 'row', gap: 8, height: 48, minWidth: 0, paddingHorizontal: 8 },
  cellGap: { backgroundColor: 'transparent', borderWidth: 0, opacity: 0 },
  cellHighlighted: { backgroundColor: band, borderColor: color.brand, borderWidth: 2 },
  // The number on the left; the weight box, of a fixed width, on the right.
  cellNumber: { alignItems: 'center', backgroundColor: color.brandDeep, borderRadius: 6, height: 28, justifyContent: 'center', marginRight: 'auto', minWidth: 30, paddingHorizontal: 4 },
  cellNumberText: { ...figure, color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  cellValue: { alignItems: 'flex-end', backgroundColor: '#FFFFFF', borderColor: '#E2E8F0', borderRadius: 8, borderWidth: 1, flexShrink: 1, height: 36, width: cellWeightWidth, justifyContent: 'center', minWidth: 0, paddingHorizontal: 8 },
  cellValueText: { ...figure, color: color.textPrimary, fontSize: 16, fontWeight: '800' },
  cellUnit: { color: color.textSecondary, fontSize: 12, fontWeight: '600' },
  empty: { color: color.textSecondary, fontSize: 15, lineHeight: 22, paddingVertical: spacing.md },

  capture: { gap: spacing.sm },
  captureRow: { alignItems: 'flex-end', flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  captureTitle: { color: color.textPrimary, fontSize: 18, fontWeight: '700', minWidth: 120, paddingBottom: 12 },
  captureField: { gap: 4 },
  captureLabel: { color: color.textPrimary, fontSize: 14, fontWeight: '700' },
  captureInput: { ...figure, fontSize: 20, fontWeight: '700', minHeight: 48, textAlign: 'right', width: 150 },
  addSack: { alignItems: 'center', flexDirection: 'row', gap: spacing.sm, minHeight: 48, paddingHorizontal: spacing.sm },
  addSackText: { color: color.brand, fontSize: 16, fontWeight: '700' },
  cancelEdit: { justifyContent: 'center', minHeight: 48, paddingHorizontal: spacing.sm },
  cancelEditText: { color: color.brand, fontSize: 15, fontWeight: '700' },

  subtotal: { alignItems: 'baseline', flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'space-between' },
  subtotalCopy: { alignItems: 'center', flexDirection: 'row', flexShrink: 1, flexWrap: 'wrap', gap: spacing.sm },
  subtotalTitle: { color: color.textPrimary, fontSize: 15, fontWeight: '700' },
  subtotalWeight: { alignItems: 'baseline', flexDirection: 'row', gap: spacing.sm },
  subtotalValue: { ...figure, color: color.textPrimary, fontSize: 26, fontWeight: '700' },

  sectionHeader: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'space-between' },
  sectionTitleRow: { alignItems: 'center', flexDirection: 'row', flexShrink: 1, gap: spacing.sm, maxWidth: '100%' },
  sectionTitle: { color: color.textPrimary, flexShrink: 1, fontSize: 18, fontWeight: '700' },
  // Table: a strong rule under the head, a thin one under each row.
  tableHead: { borderBottomColor: rule.strong, borderBottomWidth: rule.width, flexDirection: 'row', gap: spacing.sm, paddingVertical: 8 },
  th: { color: color.textSecondary, fontSize: 13, fontWeight: '700' },
  tableRow: { alignItems: 'center', borderBottomColor: line, borderBottomWidth: rule.width, flexDirection: 'row', gap: spacing.sm, minHeight: 60, paddingVertical: 6 },
  touchMinimum: { minHeight: touchTarget },
  // The chip stays small; what is touched is at least 48 × 48.
  lotTouch: { alignSelf: 'flex-start', justifyContent: 'center', minHeight: 48, minWidth: 57 },
  colLot: { paddingLeft: 4, width: 84 },
  colVariety: { flex: 1.6, minWidth: 0 },
  colSacks: { alignItems: 'flex-end', textAlign: 'right', width: 110 },
  colWeight: { alignItems: 'flex-end', textAlign: 'right', width: 150 },
  colPrice: { width: 200 },
  colAmount: { paddingRight: 4, textAlign: 'right', width: 150 },
  lotTag: { alignSelf: 'flex-start', minHeight: 40, justifyContent: 'center' },
  lotTagText: { color: color.textPrimary, fontSize: 15, fontWeight: '700' },
  tableInput: { minHeight: 44 },
  sacksPill: {},
  sacksPillText: { ...figure, color: color.textPrimary, fontSize: 16, fontWeight: '600' },
  weightPill: {},
  weightPillText: { ...figure, color: color.textPrimary, fontSize: 16, fontWeight: '700' },
  priceCell: { alignItems: 'center', flexDirection: 'row', gap: 6 },
  basis: { borderColor: line, borderRadius: radius.sm, borderWidth: 1, flexDirection: 'row', padding: 2 },
  basisOption: { alignItems: 'center', borderRadius: 6, justifyContent: 'center', minHeight: 40, minWidth: 46, paddingHorizontal: 6 },
  basisSelected: { backgroundColor: color.brand },
  basisText: { color: color.textPrimary, fontSize: 14, fontWeight: '700' },
  priceInput: { ...figure, flex: 1, fontSize: 17, fontWeight: '700', textAlign: 'right' },
  amount: { ...figure, color: color.textPrimary, fontSize: 18, fontWeight: '700' },
  totals: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, justifyContent: 'flex-end' },
  total: { alignItems: 'center', flexDirection: 'row', gap: spacing.sm, paddingVertical: 10 },
  totalStrong: {},
  totalLabel: { color: color.textSecondary, fontSize: 14, fontWeight: '600' },
  totalValue: { ...figure, color: color.textPrimary, fontSize: 18, fontWeight: '700' },

  options: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  option: { alignItems: 'center', backgroundColor: color.surfaceRaised, borderColor: color.brand, borderRadius: radius.md, borderWidth: 1, justifyContent: 'center', minHeight: touchTarget, paddingHorizontal: spacing.md },
  optionChecked: { backgroundColor: color.brand },
  optionText: { color: color.brand, fontSize: 15, fontWeight: '700' },
  freightRow: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  freightChip: { alignItems: 'center', flexDirection: 'row', gap: spacing.sm },
  freightQuantity: { ...figure, color: color.textPrimary, fontSize: 20, fontWeight: '700' },
  freightTimes: { color: color.textSecondary, fontSize: 16, fontWeight: '700' },
  freightInput: { ...figure, fontSize: 17, fontWeight: '700', minHeight: 44, textAlign: 'right', width: 110 },
  freightAmount: { ...figure, color: color.textPrimary, fontSize: 22, fontWeight: '700' },

  balance: { color: color.textSecondary, fontSize: 13, fontWeight: '700' },
  summaryLine: { alignItems: 'center', borderBottomColor: line, borderBottomWidth: rule.width, flexDirection: 'row', gap: spacing.md, justifyContent: 'space-between', minHeight: 48 },
  summaryLabel: { color: color.textPrimary, flexShrink: 1, fontSize: 16, fontWeight: '600' },
  summaryValue: { ...figure, color: color.textPrimary, fontSize: 18, fontWeight: '700' },
  summaryInput: { ...figure, fontSize: 17, fontWeight: '700', minHeight: 44, textAlign: 'right', width: 160 },
  net: { alignItems: 'baseline', borderTopColor: rule.strong, borderTopWidth: 2, flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, justifyContent: 'space-between', paddingTop: spacing.sm },
  netTitle: { color: color.textPrimary, fontSize: 18, fontWeight: '700' },
  netHelp: { color: color.textSecondary, fontSize: 14 },
  netValue: { ...figure, color: color.textPrimary, fontSize: 30, fontWeight: '700' },

  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, justifyContent: 'flex-start' },
  clear: { alignItems: 'center', flexDirection: 'row', gap: spacing.sm, minHeight: 48, paddingHorizontal: spacing.sm },
  clearText: { color: color.brand, fontSize: 16, fontWeight: '700' },
  save: { alignItems: 'center', backgroundColor: color.brand, borderRadius: radius.md, flexDirection: 'row', gap: spacing.sm, justifyContent: 'center', minHeight: 56, paddingHorizontal: spacing.xl },
  saveText: { color: color.textOnBrand, fontSize: 18, fontWeight: '700' },

  input: { backgroundColor: '#FFFFFF', borderColor: '#CBD5E1', borderRadius: radius.sm, borderWidth: 1, color: color.textPrimary, fontSize: 16, paddingHorizontal: 12, paddingVertical: 8 },
  inputDisabled: { backgroundColor: 'transparent', borderColor: line, color: color.textSecondary },
});

const s = sheetStyles;
