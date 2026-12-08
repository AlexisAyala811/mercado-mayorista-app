import { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Text } from "@/ui/components/text";
import { useRouter, type Href } from "expo-router";

import {
  createOperationId,
  formatMoney,
  moneyInputToCents,
  type PurchaseSettlement,
} from "@/domain/reception/reception";
import { formatCivilDate, formatLocalDateInput, parseDateInput } from "@/domain/shared/date";
import { formatSaleDate } from '@/domain/sales/sales-history';
import { reviewCostSettlement } from "@/domain/logistics/settlement-review";
import type { Sale } from "@/domain/sales/sale";
import { useSession } from "@/features/auth/session/session-provider";
import { useSyncQueue } from "@/features/sync/sync-queue-provider";

import {
  deactivateWorkGroup,
  createWorkGroup,
  listFreightEntries,
  listStowageEntries,
  listWorkGroups,
  type FreightEntry,
  type StowageEntry,
  type WorkGroup,
} from "@/services/api/operations-api";
import {
  getPurchaseSettlement,
  listAllReceptions,
} from "@/services/api/reception-api";
import { listAllSales } from "@/services/api/sales-api";
import {
  AppButton,
  AppCard,
  AppScreen,
  ChoiceDialog,
  ConfirmationDialog,
  EmptyState,
  FeedbackState,
  FormField,
  LoadingState,
  ScreenHeader,
  SelectionField,
  type Choice,
} from "@/ui/components";
import { band, color, figureFontFamily, rule, spacing, typography } from "@/ui/tokens";
import { formatKilograms } from "@/domain/reception/whole-kilograms";

// Spec 031 (RQ-31-01, RQ-31-03): a pending cost is a table row with a check
// box, its detail and the amount in its own column, not a full-width button.
function PendingRow(props: { label: string; detail: string; amount: string; checked: boolean; disabled: boolean; band: boolean; onPress: () => void }) {
  return <Pressable accessibilityLabel={props.label} accessibilityRole="checkbox" accessibilityState={{ checked: props.checked, disabled: props.disabled }} disabled={props.disabled} onPress={props.onPress} style={({ pressed }) => [styles.pendingRow, props.band && styles.rowBand, pressed && styles.pressed, props.disabled && styles.dimmed]}>
    <View style={[styles.box, props.checked && styles.boxOn]}>{props.checked ? <Text style={styles.boxMark}>✓</Text> : null}</View>
    <View style={styles.pendingCopy}><Text style={styles.pendingTitle}>{props.label.split(' · ')[0]}</Text><Text style={styles.meta}>{props.detail}</Text></View>
    <Text style={styles.amount}>{props.amount}</Text>
  </Pressable>;
}
function selectionTotal(items: { id: string; amountCents: string }[], selected: string[]) {
  return items.filter((item) => selected.includes(item.id)).reduce((sum, item) => sum + BigInt(item.amountCents), 0n).toString();
}

type OperationChoice = { id: string; label: string; type: "purchase" | "sale" };

export function CostSettlementsScreen() {
  const { session } = useSession();
  return session?.user.role === 'wholesaler' ? <CostSettlementsWorkspace key={session.accessToken} token={session.accessToken} /> : null;
}

function CostSettlementsWorkspace({ token }: { token: string }) {
  const router = useRouter();
  const { enqueue, sendQueued } = useSyncQueue();
  const active = useRef(true);
  const querySequence = useRef(0);
  useEffect(() => { active.current = true; return () => { active.current = false; querySequence.current += 1; }; }, []);
  const [freight, setFreight] = useState<FreightEntry[]>([]);
  const [stowage, setStowage] = useState<StowageEntry[]>([]);
  const [groups, setGroups] = useState<WorkGroup[]>([]);
  const [operations, setOperations] = useState<OperationChoice[]>([]);
  const [selectedFreight, setSelectedFreight] = useState<string[]>([]);
  const [selectedStowage, setSelectedStowage] = useState<string[]>([]);
  const [groupName, setGroupName] = useState("");
  const [groupId, setGroupId] = useState("");
  const [operationId, setOperationId] = useState("");
  const [activity, setActivity] = useState<"load" | "unload">("unload");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(() => formatCivilDate(formatLocalDateInput()));
  const [dialog, setDialog] = useState<"group" | "operation" | null>(null);
  const [confirm, setConfirm] = useState<"freight" | "stowage" | null>(null);
  const [deleteGroup, setDeleteGroup] = useState<WorkGroup | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const sending = useRef(false);
  const [needsRefresh, setNeedsRefresh] = useState(false);
  const locked = busy || Boolean(confirm) || Boolean(deleteGroup) || needsRefresh;
  const settlementReview = confirm ? reviewCostSettlement(confirm === "freight" ? freight : stowage, confirm === "freight" ? selectedFreight : selectedStowage, date) : null;
  function reviewSettlement(kind: "freight" | "stowage") {
    if (locked || sending.current) return;
    const review = reviewCostSettlement(kind === "freight" ? freight : stowage, kind === "freight" ? selectedFreight : selectedStowage, date);
    if (review.kind === "invalid") { setError(review.message); return; }
    setError(null);
    setConfirm(kind);
  }
  const fetchData = useCallback(async () => {
    const [f, s, g, receptionPage, salePage] = await Promise.all([
      listFreightEntries(token),
      listStowageEntries(token),
      listWorkGroups(token),
      listAllReceptions(token),
      listAllSales(token),
    ]);
    const settlements = (
      await Promise.all(
        receptionPage.items
          .filter((item) => item.state === "settled")
          .map(async (item) => ({
            reception: item,
            settlement: await getPurchaseSettlement(token, item.id),
          })),
      )
    ).filter(
      (
        item,
      ): item is {
        reception: (typeof receptionPage.items)[number];
        settlement: PurchaseSettlement;
      } => Boolean(item),
    );
    return {
      freight: f.items,
      stowage: s.items,
      groups: g.items,
      operations: [
        ...settlements.map(({ reception, settlement }) => ({
          id: settlement.id,
          label: `Compra ${formatCivilDate(reception.receivedOn)} · ${formatMoney(settlement.liquidAmountCents)}`,
          type: "purchase" as const,
        })),
        ...salePage.items
          .filter((item) => item.state === "confirmed")
          .map((item: Sale) => ({
            id: item.id,
            label: `Venta ${formatSaleDate(item.createdAt)} · ${formatMoney(item.totalAmountCents)}`,
            type: "sale" as const,
          })),
      ],
    };
  }, [token]);
  const apply = useCallback((data: Awaited<ReturnType<typeof fetchData>>) => {
    setFreight(data.freight);
    setStowage(data.stowage);
    setGroups(data.groups);
    setOperations(data.operations);
  }, []);
  async function load() {
    if (!active.current) return;
    const request = ++querySequence.current;
    setError(null);
    try {
      const data = await fetchData();
      if (!active.current || request !== querySequence.current) return;
      apply(data);
      setNeedsRefresh(false);
    } catch (e) {
      if (!active.current || request !== querySequence.current) return;
      setError(
        e instanceof Error ? e.message : "No se pudieron cargar los costos.",
      );
    } finally {
      if (active.current && request === querySequence.current) setLoading(false);
    }
  }
  useEffect(() => {
    let active = true;
    const request = ++querySequence.current;
    fetchData()
      .then((data) => {
        if (active && request === querySequence.current) apply(data);
      })
      .catch((e) => {
        if (active && request === querySequence.current)
          setError(
            e instanceof Error
              ? e.message
              : "No se pudieron cargar los costos.",
          );
      })
      .finally(() => {
        if (active && request === querySequence.current) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [apply, fetchData]);

  function toggle(
    id: string,
    current: string[],
    set: (value: string[]) => void,
  ) {
    set(
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }
  async function sendCost(
    input: { id: string; body: unknown; path: string; type: string },
    success: string,
    clear: () => void,
  ) {
    if (!active.current || sending.current || needsRefresh) return;
    sending.current = true;
    setBusy(true);
    setError(null);
    setMessage(null);
    let saved = false;
    try {
      await enqueue({ ...input, method: "POST" });
      saved = true;
      if (!active.current) return;
      const outcome = await sendQueued(input.id);
      if (!active.current) return;
      if (outcome.status !== "confirmed") {
        router.push("/sync-queue" as Href);
        return;
      }
      saved = false;
      clear();
      setMessage(success);
      setNeedsRefresh(true);
      await load();
    } catch (cause) {
      if (!active.current) return;
      if (saved) {
        router.push("/sync-queue" as Href);
        return;
      }
      setError(
        cause instanceof Error
          ? cause.message
          : "No se pudo conservar la operación.",
      );
    } finally {
      sending.current = false;
      if (active.current) setBusy(false);
    }
  }
  async function performSettlement() {
    if (!confirm || sending.current || needsRefresh) return;
    const kind = confirm;
    const ids = kind === "freight" ? selectedFreight : selectedStowage;
    setConfirm(null);
    const review = reviewCostSettlement(kind === "freight" ? freight : stowage, ids, date);
    if (review.kind === "invalid") {
      setError(review.message);
      return;
    }
    const id = createOperationId();
    const payload = { clientOperationId: id, entryIds: review.entryIds, settledOn: review.settledOn };
    await sendCost(
      {
        id,
        body: payload,
        path:
          kind === "freight" ? "/freight/settlements" : "/stowage/settlements",
        type: kind === "freight" ? "freight.settle" : "stowage.settle",
      },
      "Liquidación confirmada.",
      () => {
        setSelectedFreight([]);
        setSelectedStowage([]);
      },
    );
  }
  async function addEntry() {
    if (sending.current || needsRefresh) return;
    const occurredOn = parseDateInput(date);
    if (!occurredOn) {
      setError('Ingresa una fecha válida en formato dd/mm/aaaa.');
      return;
    }
    const cents = moneyInputToCents(amount);
    const operation = operations.find((item) => item.id === operationId);
    if (!groupId || !operation || !cents) {
      setError("Completa grupo, operación e importe.");
      return;
    }
    const id = createOperationId();
    const payload = {
      activity,
      amountCents: cents,
      clientOperationId: id,
      occurredOn,
      operationId: operation.id,
      operationType: operation.type,
      workGroupId: groupId,
    };
    await sendCost(
      { id, body: payload, path: "/stowage/entries", type: "stowage.entry" },
      "Estiba registrada.",
      () => {
        setAmount("");
        setOperationId("");
      },
    );
  }
  async function addGroup() {
    if (!active.current || sending.current || locked) return;
    if (!groupName.trim()) {
      setError("Escribe el nombre del grupo.");
      return;
    }
    sending.current = true;
    setBusy(true);
    try {
      await createWorkGroup(token, groupName.trim());
      if (!active.current) return;
      setGroupName("");
      await load();
    } catch (e) {
      if (!active.current) return;
      setError(e instanceof Error ? e.message : "No se pudo crear el grupo.");
    } finally {
      sending.current = false;
      if (active.current) setBusy(false);
    }
  }
  async function removeGroup() {
    if (!active.current || !deleteGroup || sending.current) return;
    const current = deleteGroup;
    setDeleteGroup(null);
    sending.current = true;
    setBusy(true);
    try {
      await deactivateWorkGroup(token, current.id);
      if (!active.current) return;
      if (groupId === current.id) setGroupId("");
      await load();
    } catch (e) {
      if (!active.current) return;
      setError(
        e instanceof Error ? e.message : "No se pudo desactivar el grupo.",
      );
    } finally {
      sending.current = false;
      if (active.current) setBusy(false);
    }
  }

  if (loading)
    return (
      <AppScreen contentContainerStyle={styles.center} scrollable={false}>
        <LoadingState label="Cargando flete y estiba" />
      </AppScreen>
    );
  const group = groups.find((item) => item.id === groupId);
  const operation = operations.find((item) => item.id === operationId);
  const pendingFreight = freight.filter((item) => item.state === "pending");
  const pendingStowage = stowage.filter((item) => item.state === "pending");

  return (
    <>
      <AppScreen contentContainerStyle={styles.screen}>
        <ScreenHeader
          eyebrow="Logística"
          title="Flete y estiba"
          description="Registra la estiba y paga el flete y la estiba que están pendientes."
        />
        <View style={styles.top}><AppButton
              appearance="stitch-action"
              disabled={busy || Boolean(confirm) || Boolean(deleteGroup)}
              label="Actualizar"
              onPress={() => void load()}
              tone="secondary"
            /></View>
        {error ? (
          <FeedbackState
            title="Revisa la operación"
            message={error}
            tone="error"
          />
        ) : null}
        {message ? (
          <FeedbackState
            title="Operación completada"
            message={message}
            tone="success"
          />
        ) : null}
        {needsRefresh ? (
          <FeedbackState
            title="Costos pendientes de actualizar"
            message="La operación está confirmada. Actualiza los costos antes de registrar otra."
            actionLabel="Reintentar consulta de costos"
            onAction={() => void load()}
          />
        ) : null}
        <View style={styles.narrow}><FormField
          editable={!locked}
          label="Fecha de operación"
          onChangeText={setDate}
          placeholder="dd/mm/aaaa"
          supportingText="Fecha con la que se registra el pago."
          value={date}
        /></View>
        <AppCard title="Fletes pendientes">
          {pendingFreight.length ? (
            <View>{pendingFreight.map((item, index) => (
              <PendingRow
                key={item.id}
                band={index % 2 === 1}
                disabled={locked}
                checked={selectedFreight.includes(item.id)}
                label={`${item.operationType === "purchase" ? "Compra" : "Venta"} · ${formatMoney(item.amountCents)}`}
                detail={item.basis === "sack" ? `Flete por saco · ${item.derivedSacks} ${item.derivedSacks === 1 ? "saco" : "sacos"}` : `Flete por kilo · ${formatKilograms(item.derivedWeightKg)}`}
                amount={formatMoney(item.amountCents)}
                onPress={() =>
                  toggle(item.id, selectedFreight, setSelectedFreight)
                }
              />
            ))}</View>
          ) : (
            <EmptyState
              title="Sin fletes pendientes"
              message="No hay fletes por pagar."
            />
          )}
          {selectedFreight.length ? <Text style={styles.total}>{`${selectedFreight.length} ${selectedFreight.length === 1 ? "elegido" : "elegidos"} · ${formatMoney(selectionTotal(pendingFreight, selectedFreight))}`}</Text> : null}
          <View style={styles.end}><AppButton
            disabled={!selectedFreight.length || locked}
            label="Revisar liquidación de fletes"
            displayLabel="Pagar fletes elegidos"
            onPress={() => reviewSettlement("freight")}
          /></View>
        </AppCard>
        <AppCard title="Grupos de estiba">
          <View style={styles.row}>
            <View style={styles.grow}>
              <FormField
                editable={!locked}
                label="Nuevo grupo"
                onChangeText={setGroupName}
                value={groupName}
              />
            </View>
            <AppButton
              appearance="stitch-action"
              disabled={locked}
              label="Crear grupo"
              onPress={() => void addGroup()}
            />
          </View>
          {groups.map((item, index) => (
            <View key={item.id} style={[styles.listRow, index % 2 === 1 && styles.rowBand]}>
              <Text style={styles.pendingTitle}>{item.name}</Text>
              <AppButton
                appearance="stitch-action"
                stitchTone="danger"
                disabled={locked}
                label="Desactivar"
                accessibilityLabel={`Desactivar grupo ${item.name}`}
                onPress={() => setDeleteGroup(item)}
                tone="secondary"
              />
            </View>
          ))}
        </AppCard>
        <AppCard title="Registrar estiba">
          <SelectionField
            disabled={locked}
            label="Grupo"
            onPress={() => setDialog("group")}
            placeholder="Elige la cuadrilla"
            value={group?.name}
          />
          <SelectionField
            disabled={locked}
            label="Compra o venta"
            onPress={() => setDialog("operation")}
            placeholder="Elige una compra o venta confirmada"
            value={operation?.label}
          />
          <View style={styles.tabs}>
            <Text style={styles.tabLabel}>Trabajo:</Text>
            <AppButton
              appearance="stitch-chip"
              disabled={locked}
              label="Descarga"
              onPress={() => setActivity("unload")}
              accessibilityRole="radio"
              accessibilityState={{ checked: activity === "unload" }}
              tone="secondary"
            />
            <AppButton
              appearance="stitch-chip"
              disabled={locked}
              label="Carga"
              onPress={() => setActivity("load")}
              accessibilityRole="radio"
              accessibilityState={{ checked: activity === "load" }}
              tone="secondary"
            />
          </View>
          <View style={styles.row}>
            <View style={styles.amountField}><FormField
              editable={!locked}
              keyboardType="decimal-pad"
              label="Importe (S/)"
              onChangeText={setAmount}
              value={amount}
            /></View>
            <AppButton
              appearance="stitch-action"
              disabled={locked}
              label="Registrar estiba"
              onPress={() => void addEntry()}
            />
          </View>
        </AppCard>
        <AppCard title="Estibas pendientes">
          {pendingStowage.length ? (
            <View>{pendingStowage.map((item, index) => (
              <PendingRow
                key={item.id}
                band={index % 2 === 1}
                disabled={locked}
                checked={selectedStowage.includes(item.id)}
                label={`${item.activity === "load" ? "Carga" : "Descarga"} · ${formatMoney(item.amountCents)}`}
                detail={`${groups.find((group) => group.id === item.workGroupId)?.name ?? "Cuadrilla"} · ${item.operationType === "purchase" ? "compra" : "venta"} del ${formatCivilDate(item.occurredOn)}`}
                amount={formatMoney(item.amountCents)}
                onPress={() =>
                  toggle(item.id, selectedStowage, setSelectedStowage)
                }
              />
            ))}</View>
          ) : (
            <EmptyState
              title="Sin estibas pendientes"
              message="No hay estibas por pagar."
            />
          )}
          {selectedStowage.length ? <Text style={styles.total}>{`${selectedStowage.length} ${selectedStowage.length === 1 ? "elegida" : "elegidas"} · ${formatMoney(selectionTotal(pendingStowage, selectedStowage))}`}</Text> : null}
          <View style={styles.end}><AppButton
            disabled={!selectedStowage.length || locked}
            label="Revisar liquidación de estibas"
            displayLabel="Pagar estibas elegidas"
            onPress={() => reviewSettlement("stowage")}
          /></View>
        </AppCard>
      </AppScreen>
      <ChoiceDialog
        choices={
          dialog === "group"
            ? groups.map((item) => ({ id: item.id, label: item.name }))
            : operations.map((item) => ({ id: item.id, label: item.label }))
        }
        onClose={() => setDialog(null)}
        onSelect={(choice: Choice) => {
          if (dialog === "group") setGroupId(choice.id);
          else setOperationId(choice.id);
          setDialog(null);
        }}
        selectedIds={dialog === "group" ? [groupId] : [operationId]}
        title={
          dialog === "group" ? "Seleccionar grupo" : "Seleccionar operación"
        }
        visible={dialog !== null}
      />
      <ConfirmationDialog
        busy={busy}
        confirmLabel="Liquidar"
        message={settlementReview?.kind === "ready" ? `${confirm === "freight" ? "Flete" : "Estiba"} · Fecha ${formatCivilDate(settlementReview.settledOn)}. ${settlementReview.entryCount} ${settlementReview.entryCount === 1 ? "registro seleccionado" : "registros seleccionados"}. Total provisional de salida de caja: ${formatMoney(settlementReview.totalAmountCents)}. El servidor comprobará que todos sigan pendientes antes de confirmar la liquidación.` : "Revisa la fecha y los registros pendientes antes de continuar."}
        onCancel={() => setConfirm(null)}
        onConfirm={() => void performSettlement()}
        title="¿Confirmar liquidación?"
        visible={Boolean(confirm)}
      />
      <ConfirmationDialog
        busy={busy}
        confirmLabel="Desactivar"
        message="El grupo dejará de estar disponible para nuevos registros y se conservará su historial."
        onCancel={() => setDeleteGroup(null)}
        onConfirm={() => void removeGroup()}
        title="¿Desactivar grupo?"
        visible={Boolean(deleteGroup)}
      />
    </>
  );
}

const styles = StyleSheet.create({
  screen: { gap: spacing.xl },
  center: { justifyContent: "center" },
  top: { alignItems: "flex-start" },
  narrow: { maxWidth: 360 },
  end: { alignSelf: "flex-end" },
  row: { alignItems: "flex-end", flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
  grow: { flexBasis: 260, flexGrow: 1, minWidth: 0, maxWidth: 480 },
  amountField: { flexBasis: 200, maxWidth: 240 },
  tabs: { alignItems: "center", flexDirection: "row", flexWrap: "wrap", gap: spacing.md },
  tabLabel: { color: color.textSecondary, fontSize: 14, fontWeight: "700" },
  listRow: { alignItems: "center", borderBottomColor: rule.color, borderBottomWidth: rule.width, flexDirection: "row", flexWrap: "wrap", gap: spacing.md, justifyContent: "space-between", minHeight: 52, paddingHorizontal: 8 },
  pendingRow: { alignItems: "center", borderBottomColor: rule.color, borderBottomWidth: rule.width, flexDirection: "row", gap: spacing.md, minHeight: 56, paddingHorizontal: 8, paddingVertical: 6 },
  rowBand: { backgroundColor: band },
  pressed: { opacity: 0.7 },
  dimmed: { opacity: 0.5 },
  box: { alignItems: "center", borderColor: color.textSecondary, borderRadius: 4, borderWidth: 2, height: 24, justifyContent: "center", width: 24 },
  boxOn: { backgroundColor: color.brand, borderColor: color.brand },
  boxMark: { color: "#FFFFFF", fontSize: 15, fontWeight: "700", lineHeight: 18 },
  pendingCopy: { flex: 1, gap: 2, minWidth: 0 },
  pendingTitle: { color: color.textPrimary, fontSize: 16, fontWeight: "700" },
  meta: { color: color.textSecondary, ...typography.bodySmall },
  amount: { color: color.textPrimary, fontFamily: figureFontFamily, fontSize: 17, fontVariant: ["tabular-nums"], fontWeight: "700", textAlign: "right", width: 120 },
  total: { color: color.textPrimary, fontFamily: figureFontFamily, fontSize: 16, fontVariant: ["tabular-nums"], fontWeight: "700", textAlign: "right" },
  text: { color: color.textPrimary, ...typography.bodySmall },
});
