import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Keyboard, Modal, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Text } from '@/ui/components/text';

import { reviewAccountPayment } from '@/domain/accounts/payment-review';
import { centsToMoneyInput, createOperationId, formatMoney } from '@/domain/reception/reception';
import type { HistoryCard } from '@/domain/shared/history-cards';
import { SheetInput } from '@/features/reception/screens/purchase-sheet';
import { useSyncQueue } from '@/features/sync/sync-queue-provider';
import { findAccountBySource, type Account } from '@/services/api/operations-api';
import { SymbolView } from '@/ui/components/symbol';
import { color, figureFontFamily, rule } from '@/ui/tokens';

type Props = {
  // «Abonar / Liquidar» of a purchase (payable account) or «Cobrar / Liquidar»
  // of a sale (receivable account) (CL-ST32).
  kind?: 'purchase' | 'sale';
  card: HistoryCard;
  token: string;
  onClose: () => void;
  // The payment was confirmed by the server: reload the list and totals.
  onPaid: (message: string) => void;
  // Without connection or when the queue keeps it pending.
  onPending: () => void;
};

// «Abonar / Liquidar» of «Ver compras» and «Cobrar / Liquidar» of «Ver ventas»
// (spec 011, CL-ST30, CL-ST32): the payment or collection of the account, the
// same operation as in «Deudas» and «Cobranzas» (account.payment with its
// clientOperationId and the account version), on this screen.
export function AccountPaymentDialog({ card, kind = 'purchase', onClose, onPaid, onPending, token }: Props) {
  const sale = kind === 'sale';
  const { enqueue, sendQueued } = useSyncQueue();
  const [account, setAccount] = useState<Account | null>(null);
  const [amount, setAmount] = useState('');
  // A fresh dialog is mounted for every card, so the state starts here and the
  // effect only reports what the server answers.
  const missingAccount = sale ? 'No se encontró la cuenta por cobrar de esta venta.' : 'No se encontró la cuenta por pagar de esta compra.';
  const [error, setError] = useState<string | null>(card.sourceId ? null : missingAccount);
  const [loading, setLoading] = useState(Boolean(card.sourceId));
  const [busy, setBusy] = useState(false);
  const operation = useRef<string | null>(null);
  // With the keyboard open the window goes up and fits the free space, so the
  // amount and «Registrar pago» stay visible (same as the lot window, CL-ST26).
  const [keyboardTop, setKeyboardTop] = useState(0);
  const { height } = useWindowDimensions();
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', (event) => setKeyboardTop(event.endCoordinates.screenY || height - event.endCoordinates.height));
    const hide = Keyboard.addListener('keyboardDidHide', () => setKeyboardTop(0));
    return () => { show.remove(); hide.remove(); };
  }, [height]);

  useEffect(() => {
    let active = true;
    if (!card.sourceId) return undefined;
    findAccountBySource(token, sale ? 'sale' : 'purchase-settlement', card.sourceId).then(
      ({ account }) => {
        if (!active) return;
        const found = account?.kind === (sale ? 'receivable' : 'payable') ? account : null;
        setAccount(found);
        if (found) setAmount(centsInput(found.balanceCents));
        else setError(missingAccount);
        setLoading(false);
      },
      (cause: unknown) => {
        if (!active) return;
        setError(cause instanceof Error ? cause.message : 'No se pudo consultar la cuenta.');
        setLoading(false);
      },
    );
    return () => { active = false; };
  }, [card.sourceId, missingAccount, sale, token]);

  async function pay() {
    if (!account || busy) return;
    const review = reviewAccountPayment(account, amount);
    if (review.kind === 'invalid') { setError(review.message); return; }
    setBusy(true); setError(null);
    operation.current ??= createOperationId();
    const id = operation.current;
    let saved = false;
    try {
      await enqueue({ body: { amountCents: review.amountCents, clientOperationId: id, expectedAccountVersion: account.version }, id, method: 'POST', path: `/accounts/${account.id}/payments`, type: 'account.payment' });
      saved = true;
      const outcome = await sendQueued(id);
      if (outcome.status !== 'confirmed') { onPending(); return; }
      onPaid(sale ? `Cobro de ${formatMoney(review.amountCents)} registrado a ${card.party}.` : `Pago de ${formatMoney(review.amountCents)} registrado a ${card.party}.`);
    } catch (cause) {
      if (saved) { onPending(); return; }
      setError(cause instanceof Error ? cause.message : 'No se pudo registrar el pago.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal animationType="fade" onRequestClose={busy ? () => undefined : onClose} transparent visible>
      <View style={[styles.backdrop, keyboardTop > 0 && styles.backdropTop]}>
        <View accessibilityViewIsModal style={[styles.card, keyboardTop > 0 && { maxHeight: Math.max(220, keyboardTop - 24) }]}>
          <View style={styles.head}>
            <Text accessibilityRole="header" style={styles.title}>{sale ? 'Cobrar / Liquidar venta' : 'Abonar / Liquidar deuda'}</Text>
            <Pressable accessibilityLabel="Cerrar" accessibilityRole="button" disabled={busy} hitSlop={8} onPress={onClose} style={styles.close}>
              <SymbolView fallback={null} name={{ android: 'close', ios: 'xmark', web: 'close' }} size={22} tintColor={color.textSecondary} />
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
            <View style={styles.party}>
              <Text style={styles.partyName}>{card.party}</Text>
              <Text style={styles.ticket}>N.° {card.id.slice(0, 8).toUpperCase()}</Text>
            </View>
            {loading ? <ActivityIndicator accessibilityLabel="Consultando la cuenta" color={color.brand} /> : null}
            {account ? (
              <>
                <View style={styles.balance}>
                  <Text style={styles.balanceLabel}>Saldo pendiente actual:</Text>
                  <Text accessibilityLabel={`Saldo pendiente actual: ${formatMoney(account.balanceCents)}`} style={styles.balanceValue}>{formatMoney(account.balanceCents)}</Text>
                </View>
                <Text style={styles.label}>Monto a cancelar / abonar (S/):</Text>
                <SheetInput accessibilityLabel="Monto a cancelar o abonar (S/)" autoComplete="off" autoCorrect={false} editable={!busy} importantForAutofill="no" keyboardType="decimal-pad" onChangeText={(value) => { setAmount(value); setError(null); }} placeholder="0" style={styles.amount} value={amount} />
              </>
            ) : null}
            {error ? <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text> : null}
          </ScrollView>
          <View style={styles.footer}>
            <View style={styles.actions}>
              <Pressable accessibilityRole="button" disabled={busy} onPress={onClose} style={styles.cancel}><Text style={styles.cancelText}>Cancelar</Text></Pressable>
              <Pressable accessibilityLabel="Registrar pago" accessibilityRole="button" accessibilityState={{ disabled: !account || busy }} disabled={!account || busy} onPress={() => void pay()} style={({ pressed }) => [styles.pay, (pressed || !account || busy) && styles.dimmed]}>
                <Text style={styles.payText}>{busy ? 'Registrando…' : 'Registrar pago'}</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

// Spec 031 (CL-31-11): the proposed amount, exact («148.75», «200»).
function centsInput(cents: string) {
  return centsToMoneyInput(cents);
}

const figure = { fontFamily: figureFontFamily, fontVariant: ['tabular-nums' as const] };

// Spec 031 (RQ-31-01, RQ-31-07): a plain sheet, no coloured band or framed
// blocks: the title over a rule, the balance as a line of figures, the amount
// on its own line and one filled action; «Cancelar» is text.
const styles = StyleSheet.create({
  backdrop: { alignItems: 'center', backgroundColor: 'rgba(15,23,42,0.5)', flex: 1, justifyContent: 'center', padding: 16 },
  backdropTop: { justifyContent: 'flex-start', paddingTop: 12 },
  card: { backgroundColor: color.surfaceRaised, borderRadius: 8, maxWidth: 448, overflow: 'hidden', width: '100%' },
  head: { alignItems: 'center', borderBottomColor: rule.strong, borderBottomWidth: rule.width, flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: 24, paddingBottom: 12, paddingTop: 20 },
  title: { color: color.textPrimary, fontSize: 20, fontWeight: '700' },
  close: { alignItems: 'center', height: 48, justifyContent: 'center', marginRight: -12, width: 48 },
  body: { gap: 16, padding: 24, paddingBottom: 12 },
  party: { gap: 2 },
  ticket: { ...figure, color: color.textSecondary, fontSize: 13, fontWeight: '500' },
  partyName: { color: color.textPrimary, fontSize: 17, fontWeight: '700' },
  balance: { alignItems: 'baseline', borderBottomColor: rule.color, borderBottomWidth: rule.width, flexDirection: 'row', justifyContent: 'space-between', paddingBottom: 12 },
  balanceLabel: { color: color.textSecondary, fontSize: 14, fontWeight: '600' },
  balanceValue: { ...figure, color: color.danger, fontSize: 22, fontWeight: '700' },
  label: { color: color.textSecondary, fontSize: 14, fontWeight: '600', marginBottom: -10 },
  amount: { ...figure, fontSize: 22, fontWeight: '700', minHeight: 52 },
  error: { color: color.danger, fontSize: 14, fontWeight: '600' },
  footer: { paddingBottom: 20, paddingHorizontal: 24 },
  actions: { alignItems: 'center', flexDirection: 'row', gap: 12, justifyContent: 'flex-end' },
  cancel: { alignItems: 'center', justifyContent: 'center', minHeight: 48, paddingHorizontal: 12 },
  cancelText: { color: color.brand, fontSize: 15, fontWeight: '700' },
  pay: { alignItems: 'center', backgroundColor: color.brand, borderRadius: 8, justifyContent: 'center', minHeight: 48, paddingHorizontal: 24 },
  payText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  dimmed: { opacity: 0.5 },
});
