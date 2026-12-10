import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/components/text';

import { formatMoney } from '@/domain/reception/reception';
import { saleClientItem, type SaleRowFilter } from '@/domain/shared/sales-report';
import { listClientSales, type ClientSalesPage } from '@/services/api/report-rows-api';
import type { ReportSelection } from '@/services/reports/report-sharing';
import { FormField } from '@/ui/components';
import { CountChips } from '@/ui/components/count-chips';
import { SymbolView } from '@/ui/components/symbol';
import { color, figureFontFamily, rule } from '@/ui/tokens';

type Item = ReturnType<typeof saleClientItem>;

// «Ventas por cliente mayorista» of the Stitch sales report (spec 011,
// CL-ST33): one line per sale of the period with its total, advance, balance
// and state, searchable by client and filtered by Todos / Cobrados / Crédito;
// «Ver» opens the figures of the sale. The server filters, orders, sums and
// sends them 20 at a time (spec 036).
export function SalesByClient({ selection, token }: { selection: ReportSelection; token: string }) {
  const [filter, setFilter] = useState<SaleRowFilter>('all');
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState<Item | null>(null);
  const [data, setData] = useState<ClientSalesPage | null>(null);
  const [offset, setOffset] = useState(0);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const { from, operation, to } = selection;
  useEffect(() => {
    let active = true;
    // Waits for the typing to stop before asking.
    const timer = setTimeout(() => {
      listClientSales(token, { from, operation, to }, { state: filter, search, offset }).then(
        (page) => {
          if (!active) return;
          setError(false);
          setData((current) => (offset && current ? { ...page, items: [...current.items, ...page.items] } : page));
        },
        () => { if (active) setError(true); },
      );
    }, search ? 300 : 0);
    return () => { active = false; clearTimeout(timer); };
  }, [attempt, filter, from, offset, operation, search, to, token]);
  const all = Number(data?.summary.all ?? 0);
  const credit = Number(data?.summary.credit ?? 0);
  const total = Number(data?.total ?? 0);
  const items = (data?.items ?? []).map(saleClientItem);
  return (
    <View style={styles.panel} testID="sales-by-client">
      <View style={styles.head}>
        <View style={styles.titles}>
          <Text accessibilityRole="header" style={styles.title}>Ventas por cliente mayorista</Text>
          <Text style={styles.subtitle}>{`Período consultado · ${total} ${total === 1 ? 'operación' : 'operaciones'}`}</Text>
        </View>
        <View style={styles.controls}>
          <View style={styles.search}>
            <FormField accessibilityLabel="Buscar cliente" appearance="search" autoComplete="off" autoCorrect={false} hideLabel importantForAutofill="no" label="Buscar cliente" leadingIcon="search" onChangeText={(text: string) => { setSearch(text); setOffset(0); }} placeholder="Buscar cliente…" value={search} />
          </View>
          <CountChips
            chips={[
              { count: all, id: 'all', label: 'Todos', tone: 'neutral' },
              { count: all - credit, id: 'collected', label: 'Cobrados', tone: 'success' },
              { count: credit, id: 'credit', label: 'Crédito', tone: 'danger' },
            ]}
            onSelect={(next: SaleRowFilter) => { setFilter(next); setOffset(0); }}
            selected={filter}
          />
        </View>
      </View>

      <View style={styles.tableHead}>
        <Text style={[styles.th, styles.cClient]}>Cliente</Text>
        <Text style={[styles.th, styles.cNum]}>Sacos / kg</Text>
        <Text style={[styles.th, styles.cNum]}>Total venta</Text>
        <Text style={[styles.th, styles.cNum]}>Cobrado</Text>
        <Text style={[styles.th, styles.cNum]}>Saldo</Text>
        <Text style={[styles.th, styles.cState]}>Estado</Text>
        <Text style={[styles.th, styles.cAction]}>Acción</Text>
      </View>
      {items.length ? items.map((item) => (
        <View key={item.id} style={styles.row} testID={`sale-row-${item.id}`}>
          <View style={styles.cClient}><Text numberOfLines={2} style={styles.client}>{item.client}</Text><Text style={styles.date}>{item.date}</Text></View>
          <View style={styles.cNum}><Text style={styles.strong}>{item.sacks}</Text><Text style={styles.date}>{item.weight}</Text></View>
          <Text style={[styles.strong, styles.cNum]}>{item.total}</Text>
          <Text style={[styles.td, styles.cNum, item.state === 'collected' && styles.collected]}>{item.collected}</Text>
          <Text style={[item.state === 'credit' ? styles.strong : styles.td, styles.cNum]}>{item.balance}</Text>
          <View style={styles.cState}><View style={[styles.pill, item.state === 'credit' && styles.pillCredit]}><View style={[styles.dot, item.state === 'credit' && styles.dotCredit]} /><Text style={[styles.pillText, item.state === 'credit' && styles.pillTextCredit]}>{item.stateLabel}</Text></View></View>
          <View style={styles.cAction}>
            <Pressable accessibilityLabel={`Ver venta de ${item.client}, ${item.date}`} accessibilityRole="button" onPress={() => setOpen(item)} style={({ pressed }) => [styles.see, pressed && styles.pressed]}><Text style={styles.seeText}>Ver</Text></Pressable>
          </View>
        </View>
      )) : <Text style={styles.empty}>{!data ? (error ? '' : 'Cargando ventas…') : all ? 'Ninguna venta coincide con la búsqueda y el filtro.' : 'Sin ventas en el período.'}</Text>}
      {error ? (
        <View style={styles.footer}>
          <Text style={styles.empty}>No se pudieron cargar las ventas.</Text>
          <Pressable accessibilityRole="button" onPress={() => { setError(false); setAttempt((value) => value + 1); }} style={styles.see}><Text style={styles.seeText}>Reintentar</Text></Pressable>
        </View>
      ) : null}
      {items.length < total ? (
        <Pressable accessibilityRole="button" onPress={() => setOffset(items.length)} style={styles.see}><Text style={styles.seeText}>{`Ver más ventas (${items.length} de ${total})`}</Text></Pressable>
      ) : null}

      <View style={styles.footer}>
        <Text style={styles.footerLabel}>Total sacos: <Text style={styles.footerValue}>{data?.summary.sacks ?? '0'}</Text></Text>
        <Text style={styles.footerLabel}>Neto facturado: <Text style={styles.footerValue}>{formatMoney(data?.summary.amount ?? '0')}</Text></Text>
      </View>

      {open ? (
        <Modal animationType="fade" onRequestClose={() => setOpen(null)} transparent visible>
          <View style={styles.backdrop}>
            <View accessibilityViewIsModal style={styles.dialog}>
              <View style={styles.dialogHead}>
                <View style={styles.dialogTitles}><Text accessibilityRole="header" style={styles.dialogTitle}>{open.client}</Text><Text style={styles.dialogSub}>{`Venta del ${open.date}`}</Text></View>
                <Pressable accessibilityLabel="Cerrar" accessibilityRole="button" hitSlop={8} onPress={() => setOpen(null)} style={styles.close}><SymbolView fallback={null} name={{ android: 'close', ios: 'xmark', web: 'close' }} size={20} tintColor={color.textSecondary} /></Pressable>
              </View>
              <View style={styles.dialogBody}>
                <View style={styles.pair}><Box label="Carga neta" value={`${open.sacks} / ${open.weight}`} /><Box label="Estado" value={open.stateLabel} /></View>
                <View style={styles.money}>
                  <Line label="Importe total facturado:" value={open.total} />
                  <Line label="Monto cobrado a la fecha:" value={open.collected} />
                  <View style={styles.rule} />
                  <Line label="Saldo pendiente:" strong value={open.balance} />
                </View>
                <Pressable accessibilityRole="button" onPress={() => setOpen(null)} style={({ pressed }) => [styles.ok, pressed && styles.pressed]}><Text style={styles.okText}>Cerrar</Text></Pressable>
              </View>
            </View>
          </View>
        </Modal>
      ) : null}
    </View>
  );
}

function Box({ label, value }: { label: string; value: string }) {
  return <View style={styles.box}><Text style={styles.boxLabel}>{label}</Text><Text style={styles.boxValue}>{value}</Text></View>;
}
function Line({ label, strong = false, value }: { label: string; strong?: boolean; value: string }) {
  return <View style={styles.line}><Text style={styles.lineLabel}>{label}</Text><Text style={[styles.lineValue, strong && styles.lineStrong]}>{value}</Text></View>;
}

const styles = StyleSheet.create({
  panel: { borderTopColor: rule.color, borderTopWidth: rule.width, gap: 12, paddingTop: 16 },
  head: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between' },
  titles: { flexShrink: 1 },
  title: { color: color.textPrimary, fontSize: 18, fontWeight: '700' },
  subtitle: { color: color.textSecondary, fontSize: 14 },
  controls: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  search: { minWidth: 200 },
  tableHead: { borderBottomColor: rule.strong, borderBottomWidth: rule.width, flexDirection: 'row', gap: 12, paddingHorizontal: 8, paddingVertical: 8 },
  th: { color: color.textSecondary, fontSize: 13, fontWeight: '700' },
  row: { alignItems: 'center', borderBottomColor: rule.color, borderBottomWidth: rule.width, flexDirection: 'row', gap: 12, minHeight: 60, paddingHorizontal: 8 },
  cClient: { flex: 2 },
  cNum: { flex: 1.2, textAlign: 'right', alignItems: 'flex-end' },
  cState: { flex: 1.1, paddingLeft: 8 },
  cAction: { alignItems: 'center', flex: 0.8 },
  client: { color: color.textPrimary, fontSize: 16, fontWeight: '700' },
  date: { color: color.textSecondary, fontFamily: figureFontFamily, fontVariant: ['tabular-nums'], fontSize: 13 },
  td: { color: color.textPrimary, fontFamily: figureFontFamily, fontVariant: ['tabular-nums'], fontSize: 15, fontWeight: '600' },
  strong: { color: color.textPrimary, fontFamily: figureFontFamily, fontVariant: ['tabular-nums'], fontSize: 16, fontWeight: '700' },
  collected: { color: color.success },
  pill: { alignItems: 'center', flexDirection: 'row', gap: 6 },
  pillCredit: {},
  dot: { backgroundColor: color.success, borderRadius: 4, height: 8, width: 8 },
  dotCredit: { backgroundColor: color.danger },
  pillText: { color: color.success, fontSize: 14, fontWeight: '700' },
  pillTextCredit: { color: color.danger },
  see: { alignItems: 'center', justifyContent: 'center', minHeight: 48, paddingHorizontal: 8 },
  seeText: { color: color.brand, fontSize: 15, fontWeight: '700' },
  pressed: { opacity: 0.6 },
  empty: { color: color.textSecondary, fontSize: 15, paddingVertical: 14 },
  footer: { borderTopColor: rule.strong, borderTopWidth: 2, flexDirection: 'row', flexWrap: 'wrap', gap: 24, justifyContent: 'flex-end', paddingTop: 12 },
  footerLabel: { color: color.textSecondary, fontSize: 14, fontWeight: '600' },
  footerValue: { color: color.textPrimary, fontFamily: figureFontFamily, fontVariant: ['tabular-nums'], fontSize: 17, fontWeight: '700' },
  backdrop: { alignItems: 'center', backgroundColor: 'rgba(15,23,42,0.5)', flex: 1, justifyContent: 'center', padding: 16 },
  dialog: { backgroundColor: color.surfaceRaised, borderRadius: 8, maxWidth: 560, overflow: 'hidden', width: '100%' },
  dialogHead: { alignItems: 'center', borderBottomColor: rule.strong, borderBottomWidth: rule.width, flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: 20, paddingBottom: 12, paddingTop: 18 },
  dialogTitles: { flexShrink: 1 },
  dialogTitle: { color: color.textPrimary, fontSize: 20, fontWeight: '700' },
  dialogSub: { color: color.textSecondary, fontSize: 14 },
  close: { alignItems: 'center', height: 48, justifyContent: 'center', marginRight: -12, width: 48 },
  dialogBody: { gap: 14, padding: 20 },
  pair: { flexDirection: 'row', gap: 24 },
  box: { flex: 1, gap: 2 },
  boxLabel: { color: color.textSecondary, fontSize: 13, fontWeight: '600' },
  boxValue: { color: color.textPrimary, fontFamily: figureFontFamily, fontVariant: ['tabular-nums'], fontSize: 17, fontWeight: '700' },
  money: { gap: 8 },
  line: { flexDirection: 'row', justifyContent: 'space-between' },
  lineLabel: { color: color.textSecondary, fontSize: 15 },
  lineValue: { color: color.textPrimary, fontFamily: figureFontFamily, fontVariant: ['tabular-nums'], fontSize: 15, fontWeight: '700' },
  lineStrong: { fontSize: 20 },
  rule: { backgroundColor: rule.strong, height: 2 },
  ok: { alignItems: 'center', alignSelf: 'flex-end', backgroundColor: color.brand, borderRadius: 8, justifyContent: 'center', minHeight: 48, paddingHorizontal: 24 },
  okText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
});
