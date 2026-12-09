import { SymbolView } from '@/ui/components/symbol';
import type { AndroidSymbol } from 'expo-symbols';
import { useEffect, useState, type ReactNode } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Text } from '@/ui/components/text';

import { partyRanking, varietyShares, varietyTableRow } from '@/domain/shared/report-board';
import { dailyBars } from '@/domain/shared/report-figures';
import { dayBadge, highestPriceVariety, purchaseVarietyView } from '@/domain/shared/purchase-report';
import { listAllReportRows, listTopParties, type DailyReportRow, type OperationReportRow, type PartyReportRow, type VarietyReportRow } from '@/services/api/report-rows-api';
import type { ReportSelection } from '@/services/reports/report-sharing';
import { FeedbackState } from '@/ui/components/feedback-state';
import { LoadingState } from '@/ui/components/loading-state';
import { SalesByClient } from './sales-by-client';
import { color, figureFontFamily, rule, seriesColors, touchTarget } from '@/ui/tokens';

// The detail of every sale is read only for «Ventas por cliente»; purchases need no detail (spec 036).
type Rows = { daily: DailyReportRow[]; varieties: VarietyReportRow[]; parties: PartyReportRow[]; detail: OperationReportRow[] };

// Spec 030 (H01): one distinct colour per variety; the daily bars use the brand.
const shades = seriesColors;

// Spec 011 (RQ-ST07, CL-ST10, CL-ST18): the board of the Stitch reports: the
// period by day in columns, the distribution by variety, the consolidated table
// and the main providers or buyers, from /reports/rows. Mounted once per query.
export function ReportCharts({ selection, token }: { selection: ReportSelection; token: string }) {
  const [rows, setRows] = useState<Rows | null>(null);
  const [error, setError] = useState<string | null>(null);
  // CL-ST34 (purchases): variety isolated in the table and the distribution,
  // day badge of the touched bar, and the figures window of a variety or provider.
  const [variety, setVariety] = useState('all');
  const [dayInfo, setDayInfo] = useState<string | null>(null);
  const [openVariety, setOpenVariety] = useState<string | null>(null);
  const [openParty, setOpenParty] = useState<string | null>(null);
  const { from, operation, to } = selection;
  useEffect(() => {
    let active = true;
    const period = { from, operation, to };
    Promise.all([
      listAllReportRows(token, period, 'daily'),
      listAllReportRows(token, period, 'variety'),
      listTopParties(token, period),
      operation === 'sale' ? listAllReportRows(token, period, 'detail') : Promise.resolve([] as OperationReportRow[]),
    ]).then(
      ([daily, varieties, parties, detail]) => { if (active) setRows({ daily, detail, parties, varieties }); },
      (cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : 'No se pudieron cargar los gráficos.'); },
    );
    return () => {
      active = false;
    };
  }, [from, operation, to, token]);
  if (error) return <FeedbackState title="Gráficos no disponibles" message={error} tone="error" />;
  if (!rows) return <LoadingState label="Cargando gráficos del período" />;
  const purchase = operation === 'purchase';
  const days = dailyBars(rows.daily);
  const max = Math.max(0, ...days.map((day) => day.value));
  const shares = varietyShares(rows.varieties);
  const parties = partyRanking(rows.parties);
  const view = purchaseVarietyView(rows.varieties, variety);
  const best = highestPriceVariety(rows.varieties);
  const chosen = variety === 'all' ? null : rows.varieties.find((item) => item.id === variety) ?? null;
  const chosenShare = chosen ? shares.items.find((item) => item.id === chosen.id) ?? null : null;
  const detailRow = openVariety ? rows.varieties.find((item) => item.id === openVariety) ?? null : null;
  const detailParty = openParty ? parties.find((item) => item.id === openParty) ?? null : null;
  return (
    <View style={styles.board}>
      {purchase && rows.varieties.length ? (
        <View accessibilityRole="radiogroup" style={styles.filter} testID="variety-filter">
          <View style={styles.filterTitle}><Text style={styles.filterLabel}>Variedad:</Text></View>
          <View style={styles.filterChips}>
            {[{ id: 'all', name: `Todas (${rows.varieties.length})` }, ...rows.varieties].map((item, index) => {
              const checked = variety === item.id;
              return (
                <Pressable accessibilityLabel={item.id === 'all' ? item.name : `Variedad ${item.name}`} accessibilityRole="radio" accessibilityState={{ checked }} key={item.id} onPress={() => setVariety(item.id)} style={[styles.chip, checked && styles.chipOn]}>
                  {item.id === 'all' ? null : <View style={[styles.dot, { backgroundColor: shades[(index - 1) % shades.length] }]} />}
                  <Text style={[styles.chipText, checked && styles.chipTextOn]}>{item.name}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      ) : null}
      <View style={styles.columns}>
        <Panel icon="monitoring" subtitle={purchase ? 'Toca una barra para ver el detalle del día' : 'Importe confirmado por día, en hora de Lima'} title={purchase ? 'Evolución de compras' : 'Evolución de ventas'} wide>
          {purchase ? <View accessibilityLiveRegion="polite" style={styles.badge} testID="day-badge"><Text style={styles.badgeText}>{dayInfo ?? 'Selecciona una barra'}</Text></View> : null}
          {days.length ? (
            <View accessibilityLabel={days.map((day) => `${day.label}: ${day.display}`).join('. ')} accessible style={styles.chart} testID="daily-columns">
              {days.map((day, index) => (
                <Pressable accessibilityLabel={`Día ${day.label}: ${day.display}`} accessibilityRole="button" disabled={!purchase} key={day.key} onPress={() => { const found = rows.daily.find((item) => item.date === day.key); if (found) setDayInfo(dayBadge(found)); }} style={styles.dayColumn}>
                  <Text numberOfLines={1} style={styles.dayValue}>{day.display.replace('S/ ', '')}</Text>
                  <View style={styles.dayTrack}>
                    <View style={[styles.dayBar, { backgroundColor: color.brand, height: `${max > 0 ? Math.max(4, Math.round((day.value / max) * 100)) : 0}%` }]} />
                  </View>
                  <Text style={styles.dayLabel}>{day.label}</Text>
                </Pressable>
              ))}
            </View>
          ) : <Text style={styles.empty}>Sin operaciones en el período.</Text>}
        </Panel>
        <Panel icon="donut_large" subtitle={purchase ? 'Toca una variedad para aislarla' : 'Kilos de cada variedad en el período'} title="Distribución por variedad">
          {purchase && variety !== 'all' ? <Pressable accessibilityLabel="Ver todas las variedades" accessibilityRole="button" onPress={() => setVariety('all')} style={styles.seeAll}><Text style={styles.seeAllText}>Ver todo</Text></Pressable> : null}
          {shares.items.length ? (
            <View style={styles.distribution}>
              <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.stack}>
                {shares.items.map((item, index) => <View key={item.id} style={{ backgroundColor: shades[index % shades.length], flex: Math.max(item.fraction, 0.01), opacity: purchase && variety !== 'all' && variety !== item.id ? 0.25 : 1 }} />)}
              </View>
              <View style={styles.totalBox}><Text style={styles.totalLabel}>{chosenShare ? chosenShare.name : 'Total'}</Text><Text style={styles.totalValue}>{chosenShare ? chosenShare.weight : shares.total}</Text>{chosenShare ? <Text style={styles.legendShare}>{`(${chosenShare.share} del total)`}</Text> : null}</View>
              {shares.items.map((item, index) => (
                <Pressable accessibilityLabel={`${item.name}: ${item.weight}, ${item.share}`} accessibilityRole={purchase ? 'button' : undefined} accessibilityState={purchase ? { selected: variety === item.id } : undefined} accessible disabled={!purchase} key={item.id} onPress={() => setVariety(variety === item.id ? 'all' : item.id)} style={[styles.legend, purchase && variety === item.id && styles.legendOn]}>
                  <View style={[styles.dot, { backgroundColor: shades[index % shades.length] }]} />
                  <Text numberOfLines={1} style={styles.legendName}>{item.name}</Text>
                  <Text style={styles.legendValue}>{item.weight}</Text>
                  <Text style={styles.legendShare}>({item.share})</Text>
                </Pressable>
              ))}
              {purchase && best ? <View style={styles.best}><Text style={styles.bestLabel}>Variedad pagada a mayor precio:</Text><Text style={styles.bestValue}>{`${best.name} (${best.average}/kg)`}</Text></View> : null}
            </View>
          ) : <Text style={styles.empty}>Sin variedades en el período.</Text>}
        </Panel>
      </View>

      <View style={styles.columns}>
        <Panel icon="table_view" subtitle="Sacos, kilos, precio promedio y total por variedad" title="Consolidado por variedad de papa" wide>
          <NarrowTable>
          <View style={styles.tableHead}>
            <Text style={[styles.th, styles.cName]}>Variedad</Text>
            <Text style={[styles.th, styles.cNum]}>Sacos</Text>
            <Text style={[styles.th, styles.cNum]}>Kilos netos</Text>
            <Text style={[styles.th, styles.cNum]}>P. PROM. / kg</Text>
            <Text style={[styles.th, styles.cTotal]}>{purchase ? 'Total liquidado' : 'Total vendido'}</Text>
            {purchase ? <Text style={[styles.th, styles.cAction]}>Acción</Text> : null}
          </View>
          {rows.varieties.length ? (purchase ? view.visible : rows.varieties).map((item) => {
            const index = rows.varieties.indexOf(item);
            const row = varietyTableRow(item);
            return (
              <View key={row.id} style={styles.tableRow} testID={`variety-row-${row.id}`}>
                <View style={[styles.cName, styles.nameCell]}><View style={[styles.dot, { backgroundColor: shades[index % shades.length] }]} /><Text numberOfLines={2} style={styles.td}>{row.name}</Text></View>
                <Text style={[styles.td, styles.cNum]}>{row.sacks}</Text>
                <Text style={[styles.td, styles.cNum]}>{row.weight}</Text>
                <Text style={[styles.td, styles.cNum]}>{row.average}</Text>
                <Text style={[styles.tdStrong, styles.cTotal]}>{row.total}</Text>
                {purchase ? <View style={styles.cAction}><Pressable accessibilityLabel={`Detalle de ${row.name}`} accessibilityRole="button" onPress={() => setOpenVariety(item.id)} style={({ pressed }) => [styles.detailButton, pressed && styles.pressed]}><Text style={styles.detailText}>Detalle</Text></Pressable></View> : null}
              </View>
            );
          }) : <Text style={styles.empty}>Sin variedades en el período.</Text>}
          {purchase && rows.varieties.length ? (
            <View style={styles.tableFooter} testID="variety-footer">
              <Text style={[styles.footerText, styles.cName]}>{view.footer.title}</Text>
              <Text style={[styles.footerText, styles.cNum]}>{view.footer.sacks}</Text>
              <Text style={[styles.footerText, styles.cNum]}>{view.footer.weight}</Text>
              <Text style={[styles.footerText, styles.cNum]}>{view.footer.average}</Text>
              <Text style={[styles.footerTotal, styles.cTotal]}>{view.footer.total}</Text>
              <View style={styles.cAction} />
            </View>
          ) : null}
          </NarrowTable>
        </Panel>
        {purchase ? <Panel icon="groups" subtitle="Proveedores del período por kilos" title="Principales proveedores">
          {parties.length ? parties.map((party) => (
            <Pressable accessibilityLabel={`Ver detalle de ${party.name}`} accessibilityRole="button" key={party.id} onPress={() => setOpenParty(party.id)} style={styles.party} testID={`top-party-${party.position}`}>
              <View style={[styles.position, party.position > 3 && styles.positionLight]}><Text style={[styles.positionText, party.position > 3 && styles.positionTextLight]}>{party.position}</Text></View>
              <View style={styles.partyCopy}>
                <Text numberOfLines={1} style={styles.partyName}>{party.name}</Text>
                <Text style={styles.partyDetail}>{party.detail}</Text>
              </View>
              <View style={styles.partyEnd}>
                <Text style={styles.partyWeight}>{party.weight}</Text>
                <View style={[styles.state, party.pending && styles.statePending]}><Text style={[styles.stateText, party.pending && styles.stateTextPending]}>{party.state}</Text></View>
              </View>
            </Pressable>
          )) : <Text style={styles.empty}>Sin operaciones en el período.</Text>}
        </Panel> : null}
      </View>
      {/* CL-ST33: the sales report ends with the table of sales by client. */}
      {purchase ? null : <SalesByClient rows={rows.detail} />}
      {detailRow ? (
        <FiguresWindow onClose={() => setOpenVariety(null)} subtitle={`${detailRow.operations} ${detailRow.operations === '1' ? 'operación' : 'operaciones'} en el período`} title={varietyTableRow(detailRow).name}
          lines={[['Total de sacos', varietyTableRow(detailRow).sacks], ['Peso neto', varietyTableRow(detailRow).weight], ['Precio promedio por kilo', varietyTableRow(detailRow).average]]}
          total={['Total liquidado:', varietyTableRow(detailRow).total]} />
      ) : null}
      {detailParty ? (
        <FiguresWindow onClose={() => setOpenParty(null)} subtitle={detailParty.detail} title={detailParty.name}
          lines={[['Volumen del período', detailParty.weight], ['Estado de sus cuentas', detailParty.state]]} />
      ) : null}
    </View>
  );
}

// Small window with the figures of a variety or a provider (CL-ST34).
function FiguresWindow({ lines, onClose, subtitle, title, total }: { lines: [string, string][]; onClose: () => void; subtitle: string; title: string; total?: [string, string] }) {
  return (
    <Modal animationType="fade" onRequestClose={onClose} transparent visible>
      <View style={styles.backdrop}>
        <View accessibilityViewIsModal style={styles.window}>
          <View style={styles.windowHead}>
            <View style={styles.windowTitles}><Text accessibilityRole="header" style={styles.windowTitle}>{title}</Text><Text style={styles.windowSub}>{subtitle}</Text></View>
            <Pressable accessibilityLabel="Cerrar" accessibilityRole="button" hitSlop={8} onPress={onClose} style={styles.windowClose}><SymbolView fallback={null} name={{ android: 'close', ios: 'xmark', web: 'close' }} size={20} tintColor={color.textSecondary} /></Pressable>
          </View>
          <View style={styles.windowBody}>
            {lines.map(([label, value]) => <View key={label} style={styles.windowLine}><Text style={styles.windowLabel}>{label}</Text><Text style={styles.windowValue}>{value}</Text></View>)}
            {total ? <View style={styles.windowTotal}><Text style={styles.windowTotalLabel}>{total[0]}</Text><Text style={styles.windowTotalValue}>{total[1]}</Text></View> : null}
            <Pressable accessibilityRole="button" onPress={onClose} style={({ pressed }) => [styles.windowOk, pressed && styles.pressed]}><Text style={styles.windowOkText}>Cerrar</Text></Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

// Spec 031 (RQ-31-01, C03): a section with its title over a rule, no card
// and no icon square; `icon` stays in the props of the callers.
// Spec 035: below 360 px the columns of the table slide inside their card
// (a data table may scroll both ways, WCAG 1.4.10); the page never does.
function NarrowTable({ children }: { children: ReactNode }) {
  const { width } = useWindowDimensions();
  if (width >= 360) return <>{children}</>;
  return <ScrollView accessibilityHint="Desliza de lado para ver todas las columnas" contentContainerStyle={styles.narrowTable} horizontal nestedScrollEnabled><View style={styles.narrowTableInner}>{children}</View></ScrollView>;
}

function Panel({ children, subtitle, title, wide = false }: { children: ReactNode; icon: AndroidSymbol; subtitle: string; title: string; wide?: boolean }) {
  return (
    <View style={[styles.panel, wide && styles.panelWide]}>
      <View style={styles.panelHead}>
        <View style={styles.panelTitles}>
          <Text accessibilityRole="header" style={styles.panelTitle}>{title}</Text>
          <Text style={styles.panelSubtitle}>{subtitle}</Text>
        </View>
      </View>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  narrowTable: { flexGrow: 1, minWidth: 360 },
  narrowTableInner: { flex: 1, gap: 14 },
  board: { gap: 16 },
  filter: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between' },
  filterTitle: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  filterLabel: { color: color.textSecondary, fontSize: 14, fontWeight: '600' },
  filterChips: { flexShrink: 1, maxWidth: '100%', flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  chip: { alignItems: 'center', borderBottomColor: 'transparent', borderBottomWidth: 3, flexDirection: 'row', gap: 8, minHeight: 48, paddingHorizontal: 4 },
  chipOn: { borderBottomColor: color.vividLine },
  chipText: { color: color.textSecondary, fontSize: 15, fontWeight: '600' },
  chipTextOn: { color: color.textPrimary, fontWeight: '700' },
  badge: { alignItems: 'center', alignSelf: 'flex-start', flexDirection: 'row', gap: 6 },
  badgeText: { color: color.textSecondary, flexShrink: 1, fontSize: 14, fontWeight: '600' },
  seeAll: { alignSelf: 'flex-start', justifyContent: 'center', minHeight: 48 },
  seeAllText: { color: color.brand, fontSize: 15, fontWeight: '700' },
  legendOn: { borderBottomColor: color.vividLine, borderBottomWidth: 2 },
  best: { borderTopColor: rule.color, borderTopWidth: rule.width, flexDirection: 'row', flexWrap: 'wrap', gap: 6, justifyContent: 'space-between', paddingTop: 10 },
  bestLabel: { color: color.textSecondary, fontSize: 14, fontWeight: '600' },
  bestValue: { color: color.textPrimary, fontFamily: figureFontFamily, fontVariant: ['tabular-nums'], fontSize: 14, fontWeight: '700' },
  cAction: { alignItems: 'center', flex: 1 },
  detailButton: { alignItems: 'center', justifyContent: 'center', minHeight: 48, paddingHorizontal: 8 },
  detailText: { color: color.brand, fontSize: 15, fontWeight: '700' },
  pressed: { opacity: 0.6 },
  tableFooter: { alignItems: 'center', borderTopColor: rule.strong, borderTopWidth: 2, flexDirection: 'row', gap: 8, minHeight: 52, paddingHorizontal: 8 },
  footerText: { color: color.textPrimary, fontFamily: figureFontFamily, fontVariant: ['tabular-nums'], fontSize: 14, fontWeight: '700' },
  footerTotal: { color: color.textPrimary, fontFamily: figureFontFamily, fontVariant: ['tabular-nums'], fontSize: 17, fontWeight: '700', textAlign: 'right' },
  backdrop: { alignItems: 'center', backgroundColor: 'rgba(15,23,42,0.5)', flex: 1, justifyContent: 'center', padding: 16 },
  window: { backgroundColor: color.surfaceRaised, borderRadius: 8, maxWidth: 520, overflow: 'hidden', width: '100%' },
  windowHead: { alignItems: 'center', borderBottomColor: rule.strong, borderBottomWidth: rule.width, flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: 20, paddingBottom: 12, paddingTop: 18 },
  windowTitles: { flexShrink: 1 },
  windowTitle: { color: color.textPrimary, fontSize: 20, fontWeight: '700' },
  windowSub: { color: color.textSecondary, fontSize: 14 },
  windowClose: { alignItems: 'center', height: 48, justifyContent: 'center', marginRight: -12, width: 48 },
  windowBody: { gap: 10, padding: 20 },
  windowLine: { borderBottomColor: rule.color, borderBottomWidth: rule.width, flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  windowLabel: { color: color.textSecondary, fontSize: 15 },
  windowValue: { color: color.textPrimary, fontFamily: figureFontFamily, fontVariant: ['tabular-nums'], fontSize: 15, fontWeight: '700' },
  windowTotal: { alignItems: 'baseline', borderTopColor: rule.strong, borderTopWidth: 2, flexDirection: 'row', justifyContent: 'space-between', paddingTop: 10 },
  windowTotalLabel: { color: color.textPrimary, fontSize: 16, fontWeight: '700' },
  windowTotalValue: { color: color.textPrimary, fontFamily: figureFontFamily, fontVariant: ['tabular-nums'], fontSize: 22, fontWeight: '700' },
  windowOk: { alignItems: 'center', alignSelf: 'flex-end', backgroundColor: color.brand, borderRadius: 8, justifyContent: 'center', minHeight: 48, paddingHorizontal: 24 },
  windowOkText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  columns: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 },
  panel: { borderTopColor: rule.color, borderTopWidth: rule.width, flexBasis: 300, minWidth: 0, maxWidth: '100%', flexGrow: 1, gap: 14, paddingTop: 16 },
  panelWide: { flexBasis: 340, flexGrow: 1.4 },
  panelHead: { gap: 2 },
  panelTitles: { flexShrink: 1 },
  panelTitle: { color: color.textPrimary, fontSize: 18, fontWeight: '700' },
  panelSubtitle: { color: color.textSecondary, fontSize: 14 },
  empty: { color: color.textSecondary, fontSize: 15, paddingVertical: 12 },
  chart: { alignItems: 'flex-end', borderBottomColor: rule.strong, borderBottomWidth: rule.width, flexDirection: 'row', gap: 10, height: 180, paddingBottom: 4 },
  dayColumn: { alignItems: 'center', flex: 1, gap: 4, height: '100%', maxWidth: 56 },
  dayValue: { color: color.textSecondary, fontFamily: figureFontFamily, fontVariant: ['tabular-nums'], fontSize: 11, fontWeight: '600' },
  dayTrack: { flex: 1, justifyContent: 'flex-end', width: '70%' },
  dayBar: { width: '100%' },
  dayLabel: { color: color.textSecondary, fontFamily: figureFontFamily, fontVariant: ['tabular-nums'], fontSize: 12, fontWeight: '600' },
  distribution: { gap: 10 },
  stack: { flexDirection: 'row', height: 14 },
  totalBox: { alignItems: 'center', alignSelf: 'flex-start', flexDirection: 'row', gap: 8 },
  totalLabel: { color: color.textSecondary, fontSize: 14, fontWeight: '600' },
  totalValue: { color: color.textPrimary, fontFamily: figureFontFamily, fontVariant: ['tabular-nums'], fontSize: 20, fontWeight: '700' },
  legend: { alignItems: 'center', flexDirection: 'row', gap: 8, minHeight: touchTarget },
  dot: { borderRadius: 999, height: 10, width: 10 },
  legendName: { color: '#0F172A', flex: 1, fontSize: 14, fontWeight: '600' },
  legendValue: { color: color.textPrimary, fontFamily: figureFontFamily, fontVariant: ['tabular-nums'], fontSize: 14, fontWeight: '700' },
  legendShare: { color: color.textSecondary, fontFamily: figureFontFamily, fontVariant: ['tabular-nums'], fontSize: 13, width: 60 },
  tableHead: { borderBottomColor: rule.strong, borderBottomWidth: rule.width, flexDirection: 'row', gap: 8, paddingHorizontal: 8, paddingVertical: 8 },
  th: { color: color.textSecondary, fontSize: 13, fontWeight: '700' },
  tableRow: { alignItems: 'center', borderBottomColor: rule.color, borderBottomWidth: rule.width, flexDirection: 'row', gap: 8, minHeight: 52, paddingHorizontal: 8 },
  cName: { flex: 1.6 },
  nameCell: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  cNum: { flex: 1, textAlign: 'right' },
  cTotal: { flex: 1.3, textAlign: 'right' },
  td: { color: color.textPrimary, flexShrink: 1, fontFamily: figureFontFamily, fontVariant: ['tabular-nums'], fontSize: 15 },
  tdStrong: { color: color.textPrimary, fontFamily: figureFontFamily, fontVariant: ['tabular-nums'], fontSize: 16, fontWeight: '700' },
  party: { alignItems: 'center', borderBottomColor: rule.color, borderBottomWidth: rule.width, flexDirection: 'row', gap: 12, minHeight: 56, paddingVertical: 8 },
  position: { alignItems: 'center', justifyContent: 'center', width: 24 },
  positionLight: {},
  positionText: { color: color.textPrimary, fontFamily: figureFontFamily, fontVariant: ['tabular-nums'], fontSize: 16, fontWeight: '700' },
  positionTextLight: { color: color.textSecondary },
  partyCopy: { flex: 1, minWidth: 0 },
  partyName: { color: color.textPrimary, fontSize: 16, fontWeight: '700' },
  partyDetail: { color: color.textSecondary, fontSize: 13 },
  partyEnd: { alignItems: 'flex-end', gap: 4 },
  partyWeight: { color: color.textPrimary, fontFamily: figureFontFamily, fontVariant: ['tabular-nums'], fontSize: 16, fontWeight: '700' },
  state: {},
  statePending: {},
  stateText: { color: color.success, fontSize: 13, fontWeight: '700' },
  stateTextPending: { color: color.danger },
});
