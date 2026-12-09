import { AccountsOverview } from "./accounts-overview";
import { accountKindCopy, type AccountKind } from "@/domain/accounts/account-kind";
import { installmentStateLabel } from "@/domain/accounts/installment-label";
import { useEffect, useRef, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Text } from "@/ui/components/text";
import { useRouter, type Href } from "expo-router";
import { createOperationId, formatMoney } from "@/domain/reception/reception";
import { useSession } from "@/features/auth/session/session-provider";
import { useSyncQueue } from "@/features/sync/sync-queue-provider";
import { ApiError } from "@/services/api/api-client";
import {
  findAccountBySource,
  getAccount,
  getAccountOverview,
  getCashSummary,
  listAccountPage,
  listCashPage,
  type Account,
  type AccountDetail,
  type AccountOverview,
  type AccountState,
  type CashMovement,
  type CashSummary,
  type Payment,
} from "@/services/api/operations-api";
import {
  AppButton,
  AppCard,
  AppScreen,
  ConfirmationDialog,
  EmptyState,
  FeedbackState,
  FormField,
  LoadingState,
  MetricTile,
  ScreenHeader,
} from "@/ui/components";
import { color, spacing, typography } from "@/ui/tokens";
import { useBottomNav } from "@/ui/navigation/app-chrome";
import { reviewAccountPayment } from "@/domain/accounts/payment-review";
import { paymentWasReversed, reviewPaymentReversal } from "@/domain/accounts/reversal-review";
import {
  accountCounterpartyName,
  type AccountFilters,
} from "@/domain/accounts/account-filters";
import { formatCivilDate, formatInstantDateTime } from "@/domain/shared/date";

// Spec 011 (CL-FM18): one screen per kind, Deudas or Cobranzas.
// openSourceId (spec 011, RQ-ST05): «Abonar» / «Cobrar» from Ver compras or Ver
// ventas opens the account of that settlement or sale with its payment form.
export function AccountsScreen({ kind, openSourceId }: { kind: AccountKind; openSourceId?: string }) {
  const { session } = useSession();
  return session ? <AccountsContent key={`${session.accessToken}:${kind}`} kind={kind} openSourceId={openSourceId} /> : null;
}

function AccountsContent({ kind, openSourceId }: { kind: AccountKind; openSourceId?: string }) {
  const copy = accountKindCopy[kind];
  const router = useRouter();
  const { session, invalidateSession } = useSession();
  const { enqueue, sendQueued } = useSyncQueue();
  const token = session?.accessToken ?? "";
  const mounted = useRef(true);
  const collectionRequest = useRef(0);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; collectionRequest.current += 1; };
  }, []);
  const [page, setPage] = useState<{ items: Account[]; total: number }>({ items: [], total: 0 });
  const [overview, setOverview] = useState<AccountOverview | null>(null);
  const [cashSummary, setCashSummary] = useState<CashSummary | null>(null);
  const [movements, setMovements] = useState<{ items: CashMovement[]; total: number } | null>(null);
  const [paging, setPaging] = useState(false);
  const [sourceMissing, setSourceMissing] = useState(false);
  const pageRequest = useRef(0);
  const searchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (searchTimer.current) clearTimeout(searchTimer.current); }, []);
  const [accountFilters, setAccountFilters] = useState<AccountFilters>({
    search: "",
    kind,
    state: "all",
  });
  const [showCash, setShowCash] = useState(false);
  const [collectionError, setCollectionError] = useState<string | null>(null);
  const [collectionsReady, setCollectionsReady] = useState(false);
  const [detail, setDetail] = useState<AccountDetail | null>(null);
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [reverseTarget, setReverseTarget] = useState<Payment | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirm, setConfirm] = useState(false);
  const op = useRef<string | null>(null);
  const submitting = useRef(false);
  const [result, setResult] = useState<string | null>(null);
  const [needsRefresh, setNeedsRefresh] = useState(false);
  const [focusAmount, setFocusAmount] = useState(false);
  const openedSource = useRef(false);
  const paymentReview = detail
    ? reviewAccountPayment(detail.account, amount)
    : null;
  const reversalReview = detail && reverseTarget
    ? reviewPaymentReversal(detail.account, detail.payments, reverseTarget.id, reason)
    : null;
  function reviewReversal() {
    if (!detail || !reverseTarget || submitting.current || needsRefresh) return;
    const review = reviewPaymentReversal(detail.account, detail.payments, reverseTarget.id, reason);
    if (review.kind === "invalid") {
      setError(review.message);
      setConfirm(false);
      return;
    }
    setError(null);
    setConfirm(true);
  }
  function reviewPayment() {
    if (!detail || submitting.current || needsRefresh) return;
    const review = reviewAccountPayment(detail.account, amount);
    setReverseTarget(null);
    if (review.kind === "invalid") {
      setError(review.message);
      setConfirm(false);
      return;
    }
    setError(null);
    setConfirm(true);
  }
  const failureOf = (cause: unknown) => (cause instanceof Error ? cause.message : "No se pudieron cargar las cuentas.");
  const readCollections = (state: AccountState | "all", search: string) =>
    Promise.all([
      getAccountOverview(token, kind),
      listAccountPage(token, { kind, state, search, offset: 0 }),
      getCashSummary(token),
    ]);
  function publish([totals, first, box]: Awaited<ReturnType<typeof readCollections>>) {
    setOverview(totals);
    setPage({ items: first.items, total: first.total });
    setCashSummary(box);
    setMovements(null);
    setShowCash(false);
    setCollectionsReady(true);
    setCollectionError(null);
  }
  async function load() {
    const requestId = ++collectionRequest.current;
    pageRequest.current += 1;
    setLoading(true);
    setError(null);
    setCollectionError(null);
    try {
      const value = await readCollections(accountFilters.state, accountFilters.search);
      if (!mounted.current || requestId !== collectionRequest.current) return;
      publish(value);
    } catch (e) {
      if (!mounted.current || requestId !== collectionRequest.current) return;
      setCollectionsReady(false);
      if (e instanceof ApiError && e.status === 401) await invalidateSession();
      else setCollectionError(failureOf(e));
    } finally {
      if (mounted.current && requestId === collectionRequest.current) setLoading(false);
    }
  }
  useEffect(() => {
    let active = true;
    const requestId = ++collectionRequest.current;
    readCollections("all", "")
      .then((value) => {
        if (active && requestId === collectionRequest.current) publish(value);
      })
      .catch((e) => {
        if (!active || requestId !== collectionRequest.current) return;
        if (e instanceof ApiError && e.status === 401) void invalidateSession();
        else setCollectionError(failureOf(e));
      })
      .finally(() => {
        if (active && requestId === collectionRequest.current) setLoading(false);
      });
    return () => {
      active = false;
    };
    // The token and the kind identify the screen (its key); reading once is intended.
  }, [token, kind, invalidateSession]); // eslint-disable-line react-hooks/exhaustive-deps
  async function readPage(filters: AccountFilters, offset: number) {
    const requestId = ++pageRequest.current;
    setPaging(true);
    try {
      const next = await listAccountPage(token, { kind, state: filters.state, search: filters.search, offset });
      if (!mounted.current || requestId !== pageRequest.current) return;
      setPage((current) => {
        if (!offset) return { items: next.items, total: next.total };
        const known = new Set(current.items.map((item) => item.id));
        return { items: [...current.items, ...next.items.filter((item) => !known.has(item.id))], total: next.total };
      });
    } catch (e) {
      if (!mounted.current || requestId !== pageRequest.current) return;
      if (e instanceof ApiError && e.status === 401) await invalidateSession();
      else {
        // No partial financial list: the screen asks to read everything again.
        setCollectionsReady(false);
        setCollectionError(failureOf(e));
      }
    } finally {
      if (mounted.current && requestId === pageRequest.current) setPaging(false);
    }
  }
  function changeFilters(next: AccountFilters, wait: number) {
    setAccountFilters(next);
    if (searchTimer.current) clearTimeout(searchTimer.current);
    pageRequest.current += 1;
    if (!wait) { void readPage(next, 0); return; }
    searchTimer.current = setTimeout(() => { void readPage(next, 0); }, wait);
  }
  async function readMovements(offset: number) {
    try {
      const next = await listCashPage(token, offset);
      if (!mounted.current) return;
      setMovements((current) => ({ items: offset && current ? [...current.items, ...next.items] : next.items, total: next.total }));
    } catch (e) {
      if (!mounted.current) return;
      setShowCash(false);
      setError(failureOf(e));
    }
  }
  function toggleCash() {
    if (!showCash && !movements) void readMovements(0);
    setShowCash(!showCash);
  }
  async function open(account: Account, payNow = false) {
    setLoading(true);
    setError(null);
    setFocusAmount(payNow);
    try {
      const value = await getAccount(token, account.id);
      if (!mounted.current) return;
      setDetail(value);
      setResult(null);
      setNeedsRefresh(false);
    } catch (e) {
      if (!mounted.current) return;
      setError(e instanceof Error ? e.message : "No se pudo abrir la cuenta.");
    } finally {
      if (mounted.current) setLoading(false);
    }
  }
  useEffect(() => {
    if (!openSourceId || openedSource.current || !collectionsReady) return;
    openedSource.current = true;
    // The account may be far down the list: it is asked for by its origin.
    findAccountBySource(token, kind === "payable" ? "purchase-settlement" : "sale", openSourceId).then(
      ({ account }) => {
        if (!mounted.current) return;
        if (!account || account.kind !== kind) { setSourceMissing(true); return; }
        void open(account, account.state === "open");
      },
      (cause: unknown) => { if (mounted.current) setError(failureOf(cause)); },
    );
    // open only reads the account; running once per request is intended.
  }, [collectionsReady, kind, openSourceId]); // eslint-disable-line react-hooks/exhaustive-deps
  async function refreshDetail(accountId: string) {
    const value = await getAccount(token, accountId);
    if (!mounted.current) return false;
    setDetail(value);
    setNeedsRefresh(false);
    return true;
  }
  async function retryDetail() {
    if (!detail) return;
    setBusy(true);
    setError(null);
    try {
      if (!await refreshDetail(detail.account.id)) return;
      await load();
    } catch (cause) {
      if (!mounted.current) return;
      setError(
        cause instanceof Error
          ? cause.message
          : "No se pudo actualizar la cuenta.",
      );
    } finally {
      if (mounted.current) setBusy(false);
    }
  }
  async function sendMovement(
    input: { body: unknown; id: string; path: string; type: string },
    message: string,
  ) {
    if (!detail || submitting.current || needsRefresh) return;
    submitting.current = true;
    setBusy(true);
    setConfirm(false);
    setError(null);
    setResult(null);
    const accountId = detail.account.id;
    let saved = false;
    try {
      await enqueue({ ...input, method: "POST" });
      if (!mounted.current) return;
      saved = true;
      op.current = null;
      const outcome = await sendQueued(input.id);
      if (!mounted.current) return;
      if (outcome.status !== "confirmed") {
        router.push("/sync-queue" as Href);
        return;
      }
      saved = false;
      setResult(message);
      setNeedsRefresh(true);
      setAmount("");
      setReverseTarget(null);
      setReason("");
      if (!await refreshDetail(accountId)) return;
      await load();
    } catch (cause) {
      if (!mounted.current) return;
      if (saved) {
        router.push("/sync-queue" as Href);
        return;
      }
      setError(
        cause instanceof Error
          ? cause.message
          : "No se pudo completar el movimiento.",
      );
    } finally {
      submitting.current = false;
      if (mounted.current) setBusy(false);
    }
  }
  async function pay() {
    if (!detail || submitting.current || needsRefresh) return;
    const review = reviewAccountPayment(detail.account, amount);
    if (review.kind === "invalid") {
      setError(review.message);
      setConfirm(false);
      return;
    }
    op.current ??= createOperationId();
    const payload = {
      amountCents: review.amountCents,
      clientOperationId: op.current,
      expectedAccountVersion: detail.account.version,
    };
    await sendMovement(
      {
        body: payload,
        id: op.current,
        path: "/accounts/" + detail.account.id + "/payments",
        type: "account.payment",
      },
      copy.savedMessage,
    );
  }
  async function reverse() {
    if (!detail || !reverseTarget || submitting.current || needsRefresh) return;
    const review = reviewPaymentReversal(detail.account, detail.payments, reverseTarget.id, reason);
    if (review.kind === "invalid") {
      setError(review.message);
      setConfirm(false);
      return;
    }
    op.current ??= createOperationId();
    const payload = {
      clientOperationId: op.current,
      expectedAccountVersion: detail.account.version,
      reason: review.reason,
    };
    await sendMovement(
      {
        body: payload,
        id: op.current,
        path:
          "/accounts/" +
          detail.account.id +
          "/payments/" +
          reverseTarget.id +
          "/reversal",
        type: "account.payment-reversal",
      },
      "Reverso confirmado. Se registró el movimiento compensatorio.",
    );
  }
  // Spec 011 (RQ-ST02): with an account open, «Atrás» returns to the list.
  useBottomNav({
    back: detail
      ? { label: "Atrás", accessibilityLabel: `Volver a ${copy.title.toLowerCase()}`, disabled: busy || confirm, onPress: () => { setDetail(null); setReverseTarget(null); setReason(""); setConfirm(false); } }
      : null,
  });
  if (!session) return null;
  if (loading)
    return (
      <AppScreen
        contentContainerStyle={{ justifyContent: "center" }}
        scrollable={false}
      >
        <LoadingState label="Cargando cuentas" />
      </AppScreen>
    );
  if (detail)
    return (
      <>
        <AppScreen contentContainerStyle={styles.screen}>
          <ScreenHeader
            eyebrow={copy.eyebrow}
            title={copy.detailTitle}
            description={`${accountCounterpartyName(detail.account)} · Referencia #${detail.account.id.slice(0, 8).toUpperCase()} · Origen: ${commercialLabel(detail.account.sourceType)}`}
          />
          {error ? (
            <FeedbackState
              title="Revisa la operación"
              message={error}
              tone="error"
            />
          ) : null}
          {result ? (
            <FeedbackState
              title={result === copy.savedMessage ? copy.savedTitle : "Reverso guardado"}
              message={result}
              tone="success"
            />
          ) : null}
          {collectionError ? <FeedbackState title="Lista de cuentas y caja pendiente" message={collectionError} tone="warning" actionLabel="Reintentar cuentas y caja" onAction={() => void load()} /> : null}
          {needsRefresh ? (
            <FeedbackState
              title="Saldo pendiente de actualizar"
              message="El movimiento está confirmado. Actualiza la cuenta antes de registrar otro."
              actionLabel="Reintentar consulta de cuenta"
              onAction={() => void retryDetail()}
            />
          ) : null}
          <View style={styles.metrics}>
            <MetricTile
              label="Importe inicial"
              value={formatMoney(detail.account.initialAmountCents)}
            />
            <MetricTile
              label="Saldo"
              value={formatMoney(detail.account.balanceCents)}
            />
            <MetricTile
              label="Estado"
              value={accountStateLabel(detail.account.state)}
            />
          </View>
          {kind === "receivable" && detail.account.counterpartyType === "buyer" && detail.account.counterpartyId ? (
            <AppButton
              label="Estado de cuenta"
              accessibilityLabel={`Estado de cuenta de ${accountCounterpartyName(detail.account)}`}
              disabled={busy || confirm}
              tone="secondary"
              onPress={() => router.push({ pathname: "/buyer-statement", params: { buyerId: detail.account.counterpartyId! } } as Href)}
            />
          ) : null}
          <AppCard title="Registrar movimiento">
            <FormField
              autoFocus={focusAmount}
              editable={!busy && !confirm && !needsRefresh}
              keyboardType="decimal-pad"
              label={copy.amountLabel}
              onChangeText={setAmount}
              value={amount}
            />
            <AppButton
              disabled={busy || confirm || needsRefresh || detail.account.state !== "open"}
              label={busy ? "Registrando…" : "Confirmar importe"}
              onPress={reviewPayment}
            />
          </AppCard>
          <AppCard title="Vencimientos">
            {!detail.installments.length ? <EmptyState title="Sin vencimientos registrados" message="La cuenta consultada no contiene un calendario de vencimientos." /> : null}
            {detail.installments.map((x) => (
              <Text key={x.id} style={styles.text}>
                {formatCivilDate(x.dueOn)} · {formatMoney(x.balanceCents)} ·{" "}
                {installmentStateLabel(x.state, detail.account.state, detail.account.kind)}
              </Text>
            ))}
          </AppCard>
          <AppCard title="Historial de movimientos">
            {!detail.payments.length ? <EmptyState title="Sin pagos ni cobros" message="Todavía no hay movimientos de pago, cobro o reverso registrados en esta cuenta." /> : null}
            {detail.payments.map((x) => (
              <View key={x.id} style={styles.row}>
                <Text style={styles.text}>
                  {x.isReversal ? "Reverso" : "Movimiento"} ·{" "}
                  {formatMoney(x.amountCents)}
                </Text>
                {!x.isReversal && paymentWasReversed(x.id, detail.payments) ? <Text style={styles.text}>Movimiento revertido</Text> : null}
                {!x.isReversal && !paymentWasReversed(x.id, detail.payments) ? (
                  <AppButton
                    disabled={busy || confirm || needsRefresh || detail.account.state === "voided"}
                    label="Revertir"
                    onPress={() => { setReverseTarget(x); setReason(""); setError(null); }}
                    tone="secondary"
                  />
                ) : null}
              </View>
            ))}
            {reverseTarget ? (
              <>
                <FormField
                  editable={!busy && !confirm && !needsRefresh}
                  label="Motivo del reverso"
                  onChangeText={setReason}
                  value={reason}
                />
                <AppButton
                  disabled={busy || confirm || needsRefresh}
                  label="Confirmar reverso"
                  onPress={reviewReversal}
                />
                <AppButton disabled={busy || confirm} label="Cancelar reverso" tone="secondary" onPress={() => { setReverseTarget(null); setReason(""); setError(null); }} />
              </>
            ) : null}
          </AppCard>
        </AppScreen>
        <ConfirmationDialog
          busy={busy}
          confirmLabel={reverseTarget ? "Revertir" : copy.confirmLabel}
          message={
            reverseTarget
              ? reversalReview?.kind === "ready"
                ? `${accountCounterpartyName(detail.account)} · Referencia #${detail.account.id.slice(0, 8).toUpperCase()}. Movimiento ${reverseTarget.id}: ${formatMoney(reversalReview.amountCents)}. Saldo anterior ${formatMoney(reversalReview.beforeCents)}; saldo resultante provisional ${formatMoney(reversalReview.afterCents)}. Motivo: ${reversalReview.reason}. El servidor comprobará la versión y restaurará los vencimientos mediante un movimiento compensatorio en caja.`
                : "Actualiza y revisa el movimiento y motivo antes de continuar."
              : paymentReview?.kind === "ready"
                ? `${accountCounterpartyName(detail.account)} · Referencia #${detail.account.id.slice(0, 8).toUpperCase()}. ${copy.movement} ${formatMoney(paymentReview.amountCents)}. Saldo anterior ${formatMoney(paymentReview.beforeCents)}; saldo resultante provisional ${formatMoney(paymentReview.afterCents)}. El servidor comprobará la versión y aplicará el importe al vencimiento abierto más antiguo.`
                : "Actualiza y revisa el importe antes de continuar."
          }
          onCancel={() => setConfirm(false)}
          onConfirm={() => (reverseTarget ? void reverse() : void pay())}
          title={
            reverseTarget ? "¿Confirmar reverso?" : copy.confirmTitle
          }
          visible={confirm}
        />
      </>
    );
  const incoming = BigInt(cashSummary?.incomingCents ?? "0");
  const outgoing = BigInt(cashSummary?.outgoingCents ?? "0");
  return (
    <AccountsOverview
      copy={copy}
      accounts={page.items} total={overview?.counts.all ?? 0} ready={collectionsReady}
      more={page.items.length < page.total ? { remaining: page.total - page.items.length, busy: paging, onMore: () => void readPage(accountFilters, page.items.length) } : undefined}
      search={accountFilters.search}
      onSearch={(search) => changeFilters({ ...accountFilters, search }, 300)}
      onOpen={(account) => void open(account)} onRefresh={() => void load()}
      onSettle={(account) => void open(account, true)}
      totals={collectionsReady ? overview?.totals ?? null : null} counts={overview?.counts ?? { all: 0, open: 0, paid: 0, voided: 0 }} stateFilter={accountFilters.state}
      onStateFilter={(state) => changeFilters({ ...accountFilters, state }, 0)}
      onClearFilters={() => changeFilters({ search: "", kind, state: "all" }, 0)}
      onNewSource={() => router.push((copy.originSource === "purchase" ? "/purchase-flow" : "/sale-flow") as Href)}
      onSwitchKind={() => router.replace((copy.originSource === "purchase" ? "/collections" : "/debts") as Href)}
      feedback={error || !collectionsReady || sourceMissing ? <>
        {sourceMissing ? <FeedbackState title="Cuenta no encontrada" message="No hay una cuenta abierta de esa operación. Puede estar saldada o anulada." tone="error" /> : null}
        {error ? <FeedbackState title="No se pudo completar" message={error} tone="error" /> : null}
        {!collectionsReady ? <FeedbackState title="Datos financieros no disponibles" message={collectionError ?? "No se pudo completar la consulta de cuentas y caja. No se muestran saldos ni resultados parciales."} tone="error" actionLabel="Reintentar cuentas y caja" onAction={() => void load()} /> : null}
      </> : null}
    >
      {collectionsReady ? <>
      <AppCard title="Movimientos de caja" description={`${cashSummary?.count ?? 0} movimientos de toda la caja del negocio. Los totales incluyen la colección completa.`}>
        <View style={styles.metrics}>
          <MetricTile label="Entradas" value={formatMoney(incoming.toString())} />
          <MetricTile label="Salidas" value={formatMoney(outgoing.toString())} />
          <MetricTile label="Neto" value={formatMoney((incoming - outgoing).toString())} />
        </View>
        {cashSummary?.count ? (
          <>
          <AppButton label={showCash ? "Ocultar movimientos de caja" : "Ver movimientos de caja"} tone="secondary" accessibilityState={{ expanded: showCash }} onPress={toggleCash} />
          {showCash && !movements ? <LoadingState label="Consultando movimientos de caja" /> : null}
          {showCash ? movements?.items.map((x) => (
            <View key={x.id} style={styles.row}>
              <View>
                <Text style={styles.text}>
                  {x.direction === "in" ? "Entrada" : "Salida"} ·{" "}
                  {commercialLabel(x.category)}
                </Text>
                <Text style={styles.text}>
                  {formatInstantDateTime(x.createdAt)} ·{" "}
                  {commercialLabel(x.sourceType)}
                </Text>
              </View>
              <Text style={styles.balance}>
                {x.direction === "in" ? "+" : "−"} {formatMoney(x.amountCents)}
              </Text>
            </View>
          )) : null}
          {showCash && movements && movements.items.length < movements.total ? <AppButton label={`Ver más movimientos (${movements.total - movements.items.length})`} tone="secondary" onPress={() => void readMovements(movements.items.length)} /> : null}
          </>
        ) : (
          <EmptyState
            title="Sin movimientos"
            message="No existen entradas o salidas registradas."
          />
        )}
      </AppCard>
      </> : null}
    </AccountsOverview>
  );
}
const styles = StyleSheet.create({
  screen: { gap: spacing.xl },
  top: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  metrics: { flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
  row: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.md,
  },
  balance: { color: color.textPrimary, ...typography.body, fontWeight: "700" },
  text: { color: color.textSecondary, ...typography.bodySmall },
});

function accountStateLabel(state: Account["state"]) {
  return { open: "Pendiente", paid: "Pagada", voided: "Anulada" }[state];
}
function commercialLabel(value: string) {
  const labels: Record<string, string> = {
    sale: "Venta",
    "purchase-settlement": "Liquidación de compra",
    "sale-return": "Devolución de venta",
    "account-payment": "Pago o cobro de cuenta",
    "account-payment-reversal": "Reverso de pago o cobro",
    "purchase-payment": "Pago de compra",
    "purchase-void": "Anulación de compra",
    "sale-collection": "Cobro de venta",
    "sale-void": "Anulación de venta",
    "sale-return-refund": "Reembolso por devolución",
    "freight-settlement": "Liquidación de flete",
    "stowage-settlement": "Liquidación de estiba",
  };
  return labels[value] ?? "Otra operación comercial";
}
