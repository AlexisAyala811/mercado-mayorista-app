import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Text } from '@/ui/components/text';

import type { AccountKindCopy } from '@/domain/accounts/account-kind';
import { accountCounterpartyName } from '@/domain/accounts/account-filters';
import { accountDueLabel, accountMovementLabel } from '@/domain/accounts/account-dates';
import { formatMoney } from '@/domain/reception/reception';
import type { Account, AccountOverview } from '@/services/api/operations-api';
import { AppButton, AppScreen, EmptyState, FormField, MetricTile } from '@/ui/components';
import { CountChips } from '@/ui/components/count-chips';
import { AppHeader } from '@/ui/navigation/app-header';
import { band, color, figureFontFamily, rule, spacing } from '@/ui/tokens';

type Props = {
  copy: AccountKindCopy;
  accounts: Account[]; total: number; ready: boolean;
  search: string; onSearch: (value: string) => void;
  onOpen: (account: Account) => void;
  // Spec 011 (RQ-ST06): totals on top, state chips and the payment from the card.
  totals: AccountOverview['totals'] | null;
  stateFilter: 'all' | 'open' | 'paid' | 'voided'; onStateFilter: (state: 'all' | 'open' | 'paid' | 'voided') => void;
  counts: Record<'all' | 'open' | 'paid' | 'voided', number>;
  onSettle: (account: Account) => void;
  // Spec 036: the rest of the accounts that match, one page more each time.
  more?: { remaining: number; busy: boolean; onMore: () => void };
  onClearFilters: () => void;
  onRefresh: () => void; onNewSource: () => void;
  // Stitch switch between «Deudas» and «Cobranzas» (two routes, CL-FM18).
  onSwitchKind?: () => void;
  feedback: ReactNode; children: ReactNode;
};

// Spec 031 (CL-31-01): the state is a word with a dot of its colour.
const stateInk = { open: color.danger, paid: color.success, voided: color.textSecondary } as const;

function stateLabel(state: 'open' | 'paid' | 'voided', purchase: boolean) {
  if (state === 'open') return purchase ? 'Falta pagar' : 'Saldo pendiente';
  return state === 'paid' ? 'Al día' : 'Anulada';
}

function chipLabels(purchase: boolean) {
  return [
    ['open', purchase ? 'Pendientes de abono / Falta pagar' : 'Pendientes de cobro', 'danger'],
    ['all', 'Todos', 'neutral'],
    ['paid', purchase ? 'Abonados / Al día' : 'Cobradas / Al día', 'success'],
    ['voided', 'Anulados', 'neutral'],
  ] as const;
}

// MAÑAY Deudas / Cobranzas list (spec 011, T1130, CL-ST18): the layout of the
// Stitch «Deudas» mockup: search and actions on top, state chips with counts
// and the switch between debts and collections, three totals and one card per
// account. Financial commands stay in AccountsContent; this view only lists,
// searches and opens accounts.
export function AccountsOverview(props: Props) {
  const { copy } = props;
  const purchase = copy.originSource === 'purchase';
  const settleLabel = purchase ? 'Abonar' : 'Registrar cobro';
  // One line per account on a tablet; on a phone the columns wrap (spec 031).
  const wide = useWindowDimensions().width >= 1000;
  return <AppScreen contentContainerStyle={styles.screen} testID="accounts-overview">
    <AppHeader eyebrow={purchase ? 'Compra' : 'Venta'} subtitle={purchase ? 'Control y cobranzas de saldos pendientes' : 'Control y recuperación de saldos pendientes - clientes'} title={copy.title} />
    <View style={styles.toolbar}>
      <View style={styles.search}><FormField appearance="search" hideLabel label={copy.searchLabel} leadingIcon="search" value={props.search} onChangeText={props.onSearch} placeholder={purchase ? 'Buscar productor o referencia…' : 'Buscar comprador o referencia…'} autoCorrect={false} /></View>
      <AppButton appearance="stitch-action" label="Actualizar" tone="secondary" onPress={props.onRefresh} />
      {props.ready ? <AppButton appearance="stitch-action" label="Limpiar búsqueda de cuentas" displayLabel="Limpiar filtros" tone="secondary" onPress={props.onClearFilters} /> : null}
      <AppButton appearance="stitch-action" displayLabel={purchase ? '+ Nueva compra' : '+ Nueva venta'} label={copy.originLabel} onPress={props.onNewSource} stitchTone="success" />
    </View>
    {props.feedback}
    {props.ready ? <View style={styles.filters}>
      <CountChips chips={chipLabels(purchase).map(([id, label, tone]) => ({ count: props.counts[id], id, label, tone }))} onSelect={props.onStateFilter} selected={props.stateFilter} />
      {props.onSwitchKind ? (
        <View accessibilityRole="tablist" style={styles.kinds}>
          {([['purchase', 'Deudas a productores (compras)'], ['sale', 'Cuentas por cobrar (clientes)']] as const).map(([kind, label]) => {
            const selected = copy.originSource === kind;
            return <Pressable accessibilityRole="tab" accessibilityState={{ selected }} key={kind} onPress={() => { if (!selected) props.onSwitchKind?.(); }} style={[styles.kind, selected && styles.kindSelected]}><Text style={[styles.kindText, selected && styles.kindTextSelected]}>{label}</Text></Pressable>;
          })}
        </View>
      ) : null}
    </View> : null}
    {props.ready && props.totals ? <View style={styles.totals}>
      <MetricTile appearance="stitch" label={purchase ? 'Total deuda acumulada' : 'Total por cobrar'} value={formatMoney(props.totals.pendingCents)} />
      <MetricTile appearance="stitch" label={purchase ? 'Total abonado este mes' : 'Cobrado este mes'} tone="success" value={formatMoney(props.totals.monthCents)} />
      <MetricTile appearance="stitch" description="Saldo de cuentas con un vencimiento pasado" label="Saldo vencido" tone="danger" value={formatMoney(props.totals.overdueCents)} />
    </View> : null}
    {props.ready ? <>
      <Text accessibilityLiveRegion="polite" style={styles.count}>{props.accounts.length} de {props.total} cuentas</Text>
      {!props.accounts.length ? <EmptyState title={props.total ? 'Sin resultados' : `Sin ${copy.title.toLowerCase()}`} message={props.total ? 'No hay cuentas que coincidan con la búsqueda y los filtros.' : copy.empty} /> : null}
      {props.accounts.length ? <View style={styles.list}>
        {wide ? (
          <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.row, styles.head]}>
            <Text style={[styles.th, styles.colParty]}>{purchase ? 'Productor' : 'Comprador'}</Text>
            <Text style={[styles.th, styles.colState]}>Estado</Text>
            <Text style={[styles.th, styles.colMovement]}>Último movimiento</Text>
            <Text style={[styles.th, styles.colMoney, styles.right]}>Total</Text>
            <Text style={[styles.th, styles.colMoney, styles.right]}>{purchase ? 'Abonado' : 'Cobrado'}</Text>
            <Text style={[styles.th, styles.colMoney, styles.right]}>Saldo</Text>
            <Text style={[styles.th, styles.colActions]}> </Text>
          </View>
        ) : null}
        {props.accounts.map((account, index) => {
          const name = accountCounterpartyName(account);
          const paid = BigInt(account.initialAmountCents) - BigInt(account.balanceCents);
          const open = account.state === 'open';
          return <View key={account.id} style={[styles.row, !wide && styles.rowNarrow, index % 2 === 1 && styles.rowBand]}>
            <View style={[styles.colParty, styles.partyCopy]}>
              <Text numberOfLines={1} style={styles.name}>{name}</Text>
              <Text ellipsizeMode="middle" numberOfLines={1} style={styles.reference}>{`#${account.id.slice(0, 8).toUpperCase()} · ${accountDueLabel(account.nextDueOn)}`}</Text>
            </View>
            <View accessibilityLabel={`Estado: ${stateLabel(account.state, purchase)}`} style={[styles.colState, styles.state]}>
              <View style={[styles.stateDot, { backgroundColor: stateInk[account.state] }]} />
              <Text numberOfLines={1} style={[styles.stateText, { color: stateInk[account.state] }]}>{stateLabel(account.state, purchase)}</Text>
            </View>
            <View accessibilityLabel={`Último movimiento: ${accountMovementLabel(account.lastMovementAt)}`} accessible style={styles.colMovement}>
              <Text numberOfLines={2} style={styles.cell}>{accountMovementLabel(account.lastMovementAt)}</Text>
            </View>
            <View accessibilityLabel={`${purchase ? 'Total / abonado' : 'Total / adelanto'}: ${formatMoney(account.initialAmountCents)}`} accessible style={[styles.colMoney, styles.rightBox]}>
              <Text style={styles.figure}>{formatMoney(account.initialAmountCents)}</Text>
            </View>
            <View accessible style={[styles.colMoney, styles.rightBox]}>
              <Text style={[styles.figure, paid === 0n && styles.muted]}>{paid === 0n ? (purchase ? 'Sin abono' : 'Sin adelanto') : formatMoney(paid.toString())}</Text>
            </View>
            <View style={[styles.colMoney, styles.rightBox]}>
              <Text accessibilityLabel={`Saldo: ${formatMoney(account.balanceCents)}`} style={[styles.amount, open && styles.amountOwed]}>{formatMoney(account.balanceCents)}</Text>
            </View>
            <View style={[styles.colActions, styles.actions]}>
              {open ? <AppButton appearance="stitch-action" label={settleLabel} displayLabel={purchase ? 'Abonar' : 'Cobrar'} accessibilityLabel={`${settleLabel}: ${name}, referencia ${account.id}`} onPress={() => props.onSettle(account)} stitchTone="brand" /> : null}
              <AppButton appearance="stitch-action" label="Ver detalle" displayLabel="Detalle" accessibilityLabel={`Ver detalle de ${name}, referencia ${account.id}`} tone="secondary" onPress={() => props.onOpen(account)} />
            </View>
          </View>;
        })}
      </View> : null}
    </> : null}
    {props.ready && props.more ? <AppButton disabled={props.more.busy} label={props.more.busy ? 'Cargando más cuentas' : `Cargar más cuentas (${props.more.remaining})`} onPress={props.more.onMore} tone="secondary" /> : null}
    {props.children}
  </AppScreen>;
}

const figure = { fontFamily: figureFontFamily, fontVariant: ['tabular-nums' as const] };

// Spec 031 (RQ-31-01, RQ-31-03): toolbar and filters without frames and the
// accounts as a table with rules, bands and right-aligned figures.
const styles = StyleSheet.create({
  screen: { gap: spacing.md, maxWidth: 1280 },
  toolbar: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  search: { flexBasis: 320, flexGrow: 1, flexShrink: 1, maxWidth: '100%', minWidth: 0 },
  filters: { alignItems: 'flex-end', flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between' },
  kinds: { flexShrink: 1, maxWidth: '100%', flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  kind: { borderBottomColor: 'transparent', borderBottomWidth: 3, justifyContent: 'center', minHeight: 48, paddingHorizontal: 4 },
  kindSelected: { borderBottomColor: color.vividLine },
  kindText: { color: color.textSecondary, fontSize: 14, fontWeight: '600' },
  kindTextSelected: { color: color.textPrimary, fontWeight: '700' },
  totals: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  count: { color: color.textSecondary, fontSize: 13, fontWeight: '500' },
  list: {},
  head: { borderBottomColor: rule.strong, minHeight: 36, paddingVertical: 6 },
  th: { color: color.textSecondary, fontSize: 13, fontWeight: '700' },
  row: { alignItems: 'center', borderBottomColor: rule.color, borderBottomWidth: rule.width, flexDirection: 'row', gap: 12, minHeight: 64, paddingHorizontal: 8, paddingVertical: 8 },
  rowNarrow: { flexWrap: 'wrap' },
  rowBand: { backgroundColor: band },
  colParty: { flexBasis: 220, flexGrow: 1.4, flexShrink: 1, minWidth: 0 },
  colState: { width: 156 },
  colMovement: { flexBasis: 140, flexGrow: 1, flexShrink: 1, minWidth: 0 },
  colMoney: { width: 116 },
  colActions: { flexShrink: 0, width: 190 },
  right: { textAlign: 'right' },
  rightBox: { alignItems: 'flex-end' },
  partyCopy: { gap: 2 },
  name: { color: color.textPrimary, fontSize: 16, fontWeight: '700', lineHeight: 22 },
  reference: { ...figure, color: color.textSecondary, fontSize: 13, fontWeight: '500' },
  state: { alignItems: 'center', flexDirection: 'row', gap: 6 },
  stateDot: { borderRadius: 4, height: 8, width: 8 },
  stateText: { flexShrink: 1, fontSize: 14, fontWeight: '700' },
  cell: { color: color.textPrimary, fontSize: 14, fontWeight: '500' },
  figure: { ...figure, color: color.textPrimary, fontSize: 15, fontWeight: '600' },
  muted: { color: color.textSecondary, fontFamily: undefined, fontSize: 13 },
  amount: { ...figure, color: color.textPrimary, fontSize: 17, fontWeight: '700' },
  amountOwed: { color: color.danger },
  actions: { alignItems: 'center', flexDirection: 'row', gap: 4, justifyContent: 'flex-end' },
});
