import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter, useNavigation, type Href } from 'expo-router';
import { usePreventRemove } from 'expo-router/react-navigation';
import {useBrowserTraversalGuard} from '@/navigation/use-browser-traversal-guard';
import { Platform } from 'react-native';
import { backOrHome } from '@/navigation/back-or-home';
import { readInitialPurchaseDraft, rememberInitialPurchaseDraft, clearInitialPurchaseDraft } from '@/domain/reception/initial-purchase-draft';

import type { PotatoVariety, Provider, PurchaseSettlement, Reception, ReceptionSack, Vehicle } from '@/domain/reception/reception';
import { createOperationId, moneyInputToCents, summarizeSacks } from '@/domain/reception/reception';
import { formatKilograms, kilogramsDraft, validateSackWeights } from '@/domain/reception/whole-kilograms';
import { calculatePurchasePreview, compareQuality, emptyLotDraft, formatPreviewMoney, groupPurchaseLots, lotKey, settlementLotsPayload, validateCreditSchedule } from '@/domain/reception/purchase-preview';
import { formatCivilDate, formatLocalDateInput } from '@/domain/shared/date';
import { localEditSack, purchaseEditDraft, purchaseReplaceBody, removeEditSacks, type EditablePurchaseSettlement } from '@/domain/reception/purchase-edit';
import { findAccountBySource, getAccount } from '@/services/api/operations-api';
import { remainingInstallmentAmount } from '@/domain/shared/installments';
import { hasUnresolvedReceptionWrites } from '@/domain/reception/reception-recovery';
import { recoverLocalReception } from '@/domain/reception/local-reception-recovery';
import { useSession } from '@/features/auth/session/session-provider';
import { useSyncQueue } from '@/features/sync/sync-queue-provider';
import { ReceptionDetailsScreen, type ReceptionDetails } from '@/features/reception/screens/reception-details-screen';
import { PurchaseConfirmationScreen } from '@/features/reception/screens/purchase-confirmation-screen';
import { SettlementScreen, type SettlementDraft } from '@/features/reception/screens/settlement-screen';
import { WeighingScreen } from '@/features/reception/screens/weighing-screen';
import { PurchaseSheet } from '@/features/reception/screens/purchase-sheet';
import { LotDialog, type ChoiceKind, type LotChoice, type NewLot } from '@/features/sales/components/lot-dialog';
import {CharacteristicFields} from '@/features/catalog/components/characteristic-fields';
import {OperationReferenceActions} from '@/features/catalog/components/operation-reference-actions';
import {OperationReferenceEditor} from '@/features/catalog/screens/catalog-workspace';
import {createCatalogItem,type CatalogKind} from '@/services/api/catalog-api';
import {captureCommercialSnapshot,commercialDescription,type CommercialCharacteristic,type CommercialInput,type CommercialSnapshot} from '@/domain/catalog/commercial-characteristic';
import { ApiError, ApiUnavailableError } from '@/services/api/api-client';
import {




  getReception,
  getSacks,
  loadReceptionCatalogs,
  getPurchaseSettlement,
} from '@/services/api/reception-api';
import { AppScreen, ChoiceDialog, ConfirmationDialog, FeedbackState, FormField, LoadingState, type Choice } from '@/ui/components';

type Step = 'details' | 'weighing' | 'settlement' | 'confirmation';
type Dialog = 'provider' | 'vehicle' | 'varieties' | 'sack-variety' | 'lot' | 'lot-edit' | null;

function initialDetails(): ReceptionDetails {
  return { date: formatLocalDateInput(), driverName: '', expectedVarieties: '', providerName: '', providerPhone: '', vehiclePlate: '' };
}
const initialSettlement: SettlementDraft = { advances: '0', discounts: '0', freightBasis: 'none', freightRate: '', freightChargedTo: 'provider', installments: [], paymentMode: 'cash', lots: {} };

// Spec 031 (CL-31-24): with editReceptionId the same Anote opens with the
// saved purchase; its sacks change on the tablet and saving replaces it.
export function PurchaseFlowScreen({ initialReceptionId, editReceptionId }: { initialReceptionId?: string; editReceptionId?: string } = {}) {
  const router = useRouter();
  const navigation = useNavigation();
  const { invalidateSession, isOfflineSession, session } = useSession();
  const { enqueue, sendQueued, operations = [], isLoadingQueue = false, queueError } = useSyncQueue();
  const token = session?.accessToken ?? '';
  // Spec 011 (RQ-ST13) and spec 019 (CL-19-01): the whole purchase is one
  // screen, as in Stitch, on the tablet and on the phone; the sheet stacks its
  // columns on narrow screens.
  const sheet = true;
  const [step, setStep] = useState<Step>('details');
  const [initialDraft] = useState(() => ({ baseline: initialDetails(), recovered: initialReceptionId || editReceptionId ? null : readInitialPurchaseDraft(token) }));
  const [details, setDetails] = useState(initialDraft.recovered?.details ?? initialDraft.baseline);
  const originalDetails = initialDraft.baseline;
  const [detailsExitAction, setDetailsExitAction] = useState<(() => void) | null>(null);
  const [detailsDiscarded, setDetailsDiscarded] = useState(false);
  const [initialDetailsSaved, setInitialDetailsSaved] = useState(false);
  const detailsExitAllowed = useRef(false);
  const [providers, setProviders] = useState<Provider[]>([]);
  const [catalogNotice,setCatalogNotice]=useState<string|undefined>();
  const [catalogLoaded,setCatalogLoaded]=useState(false);
  const [catalogAttempt,setCatalogAttempt]=useState(0);
  const [varieties, setVarieties] = useState<PotatoVariety[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [providerId, setProviderId] = useState(initialDraft.recovered?.providerId ?? '');
  const [vehicleId, setVehicleId] = useState(initialDraft.recovered?.vehicleId ?? '');
  const [expectedVarietyIds, setExpectedVarietyIds] = useState<string[]>(initialDraft.recovered?.expectedVarietyIds ?? []);
  const [reception, setReception] = useState<Reception | null>(null);
  const [sacks, setSacks] = useState<ReceptionSack[]>([]);
  const [qualities,setQualities]=useState<CommercialCharacteristic[]>([]);
  const [origins,setOrigins]=useState<CommercialCharacteristic[]>([]);
  const [qualityId,setQualityId]=useState<string|null>(null);
  const [originId,setOriginId]=useState<string|null>(null);
  const [captureBaseline,setCaptureBaseline]=useState<CommercialInput>({qualityId:null,originId:null});
  const [gross, setGross] = useState('');
  const [tare, setTare] = useState('0');
  const [sackVarietyId, setSackVarietyId] = useState('');
  // Spec 031 (CL-31-21): the lots of the sheet, one per variety and quality.
  const [lotList, setLotList] = useState<{ varietyId: string; qualityId: string | null }[]>([]);
  const [editingSackId, setEditingSackId] = useState<string | null>(null);
  const lotTare = useRef('0');
  const [settlementDraft, setSettlementDraft] = useState(initialSettlement);
  const [settlement, setSettlement] = useState<PurchaseSettlement | null>(null);
  const [dialog, setDialog] = useState<Dialog>(null);
  const [confirmation, setConfirmation] = useState<'close' | 'settle' | null>(null);
  const [stageExitAction, setStageExitAction] = useState<(() => void) | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const[referenceKind,setReferenceKind]=useState<CatalogKind|null>(null);
  const[referenceDirty,setReferenceDirty]=useState(false);const[referenceBusy,setReferenceBusy]=useState(false);
  const referenceWorking=useRef(false);const referenceRefresh=useRef(0);
  const referenceReloading=useRef(false);
  const [referenceReloadBusy,setReferenceReloadBusy]=useState(false);
  const [referenceReloadError,setReferenceReloadError]=useState<string|null>(null);
  useEffect(()=>()=>{referenceRefresh.current+=1;},[token]);
  function referenceState(dirty:boolean,working:boolean){referenceWorking.current=working;setReferenceDirty(dirty);setReferenceBusy(working);}
  function manageReference(kind:CatalogKind){if(session?.user.role!=='wholesaler'||isOfflineSession||busy||referenceKind||referenceReloading.current)return;setDialog(null);setReferenceKind(kind);}
  async function refreshReferenceOptions(){
    if(!session||referenceReloading.current)return;
    const request=++referenceRefresh.current;
    referenceReloading.current=true;setReferenceReloadBusy(true);setReferenceReloadError(null);
    try{const data=await loadReceptionCatalogs(token,session);if(request!==referenceRefresh.current)return;setProviders(data.providers);setVarieties(data.varieties);setVehicles(data.vehicles);setQualities(data.qualities??[]);setOrigins(data.origins??[]);setCatalogLoaded(true);setCatalogNotice(data.catalogNotice);}
    catch(cause){if(request===referenceRefresh.current){if(cause instanceof ApiError&&cause.status===401)void invalidateSession();else setReferenceReloadError('El dato fue guardado, pero no se pudieron actualizar las opciones. Reintenta la carga antes de seleccionarlo.');}}
    finally{if(request===referenceRefresh.current){referenceReloading.current=false;setReferenceReloadBusy(false);}}
  }
  function closeReference(changed:boolean){
    setReferenceKind(null);referenceState(false,false);if(changed)void refreshReferenceOptions();
  }
  const referenceFeedback=referenceReloadBusy?<LoadingState label="Actualizando opciones de la operación"/>:referenceReloadError?<FeedbackState title="Dato guardado; opciones pendientes" message={referenceReloadError} tone="error" actionLabel="Reintentar opciones" onAction={()=>void refreshReferenceOptions()}/>:null;
  const referenceEditor=referenceKind?<OperationReferenceEditor kind={referenceKind} onClose={changed=>void closeReference(changed)} onEditingState={referenceState}/>:null;
  const referenceManage=session?.user.role==='wholesaler'?manageReference:undefined;
  const [loading, setLoading] = useState(true);
  const [replacing, setReplacing] = useState<{ label: string; reception: Reception; settlement: PurchaseSettlement } | null>(null);
  const [replaceLoading, setReplaceLoading] = useState(Boolean(editReceptionId));
  const [replaced, setReplaced] = useState(false);
  const [reason, setReason] = useState('');
  const voidOperationRef = useRef<string | null>(null);
  const editMode = Boolean(editReceptionId);

  const createOperationRef = useRef<string | null>(null);
  const sackOperationRef = useRef<string | null>(null);
  const closeOperationRef = useRef<string | null>(null);
  const settlementOperationRef = useRef<string | null>(null);
  const capturing=useRef(false);const pendingReceptionWrites=useRef(false);
  const settling=useRef(false);
  const [confirmedPurchase,setConfirmedPurchase]=useState(false);
  const [recoveryReady, setRecoveryReady] = useState(!initialReceptionId);
  const [recoveryError, setRecoveryError] = useState<string | null>(null);
  const [recoveryAttempt, setRecoveryAttempt] = useState(0);
  const localCreationId = initialReceptionId?.startsWith('local:') ? initialReceptionId.slice(6) : null;
  const localRecovery = useMemo(() => localCreationId ? recoverLocalReception(operations, localCreationId, !isOfflineSession) : null, [localCreationId, operations, isOfflineSession]);
  const detailsChanged = JSON.stringify(details) !== JSON.stringify(originalDetails) || Boolean(providerId || vehicleId || expectedVarietyIds.length);
  const protectDetailsExit = Boolean(session) && step === 'details' && !reception && !initialReceptionId && !detailsDiscarded && !initialDetailsSaved && (detailsChanged || busy || referenceDirty || referenceBusy);
  const weighingChanged = Boolean(qualityId!==captureBaseline.qualityId || originId!==captureBaseline.originId || gross.trim() || editingSackId || (tare.trim() && !/^0(?:[.,]0+)?$/.test(tare.trim())));
  const settlementChanged = JSON.stringify(settlementDraft) !== JSON.stringify(initialSettlement);
  const stageChanged = sheet && (step === 'weighing' || step === 'settlement')
    ? weighingChanged || settlementChanged
    : step === 'weighing' ? weighingChanged : step === 'settlement' && settlementChanged;
  const protectStageExit = Boolean(session) && (step === 'weighing' || step === 'settlement') && (stageChanged || busy || referenceDirty || referenceBusy);
  const protectExit = protectDetailsExit || protectStageExit;
  useEffect(() => {
    if (!token || initialReceptionId || editReceptionId || step !== 'details' || reception || detailsExitAllowed.current || detailsDiscarded || initialDetailsSaved) return;
    if (detailsChanged) rememberInitialPurchaseDraft(token, { details, providerId, vehicleId, expectedVarietyIds });
    else clearInitialPurchaseDraft(token);
  }, [token, initialReceptionId, editReceptionId, step, reception, detailsDiscarded, initialDetailsSaved, detailsChanged, details, providerId, vehicleId, expectedVarietyIds]);
  useBrowserTraversalGuard(protectExit,detailsExitAllowed,leave=>{
    if(busy||capturing.current||referenceWorking.current)return;
    if(protectDetailsExit&&!detailsExitAction)setDetailsExitAction(()=>leave);
    else if(protectStageExit&&!stageExitAction)setStageExitAction(()=>leave);
  },()=>setError('No se pudo completar la navegación. Inténtalo nuevamente.'));
  usePreventRemove(protectExit, ({ data }) => {
    if (detailsExitAllowed.current) { navigation.dispatch(data.action); return; }
    if (busy || capturing.current || referenceWorking.current) return;
    if(protectDetailsExit&&!detailsExitAction)setDetailsExitAction(() => () => navigation.dispatch(data.action));
    else if(protectStageExit&&!stageExitAction)setStageExitAction(() => () => navigation.dispatch(data.action));
  });
  useEffect(() => {
    if (Platform.OS !== 'web' || !protectExit || typeof window === 'undefined') return;
    const beforeUnload = (event: BeforeUnloadEvent) => {
      if (detailsExitAllowed.current) return;
      event.preventDefault(); event.returnValue = '';
    };
    window.addEventListener('beforeunload', beforeUnload);
    return () => window.removeEventListener('beforeunload', beforeUnload);
  }, [protectExit]);
  function requestDetailsExit() {
    if (busy || capturing.current || referenceWorking.current) return;
    const leave = () => backOrHome(router);
    if (detailsChanged||referenceDirty) setDetailsExitAction(() => leave);
    else leave();
  }
  function confirmDetailsExit() {
    if (busy || capturing.current || referenceWorking.current || !detailsExitAction) return;
    const leave = detailsExitAction;
    detailsExitAllowed.current = true;
    clearInitialPurchaseDraft(token);
    setDetailsDiscarded(true); setDetailsExitAction(null); leave();
  }
  const recoveryBlocked = Boolean(initialReceptionId && (queueError || (localRecovery ? localRecovery.kind === 'blocked' : hasUnresolvedReceptionWrites(operations, initialReceptionId))));

  useEffect(() => {
    if (!initialReceptionId || recoveryReady || isLoadingQueue || recoveryBlocked) return;
    let active = true;
    const centralId = localRecovery?.kind === 'central' ? localRecovery.receptionId : initialReceptionId;
    const read = localRecovery?.kind === 'open'
      ? Promise.resolve([localRecovery.reception, localRecovery.sacks] as const)
      : Promise.all([getReception(token, centralId), getSacks(token, centralId)]);
    read
      .then(([current, rows]) => {
        if (!active) return;
        if (!['draft', 'weighing', 'weighed'].includes(current.state)) {
          setRecoveryError('Esta recepción ya fue liquidada o anulada. Consulta su estado desde el historial.');
          return;
        }
        setReception(current);
        pendingReceptionWrites.current = localRecovery?.kind === 'open';
        setSacks(rows);
        setProviderId(current.providerId);
        setVehicleId(current.vehicleId ?? '');
        setExpectedVarietyIds(current.expectedVarieties.map((variety) => variety.id));
        setSackVarietyId(current.expectedVarieties[0]?.id ?? '');
        setDetails({ date: current.receivedOn, driverName: current.driverName ?? '', providerName: localRecovery?.kind === 'open' ? localRecovery.context.providerName : '', providerPhone: current.providerPhone ?? '', vehiclePlate: localRecovery?.kind === 'open' ? localRecovery.context.vehiclePlate : '', expectedVarieties: current.expectedVarieties.map((variety) => variety.name).join(', ') });
        setStep(current.state === 'weighed' ? 'settlement' : 'weighing');
        setRecoveryReady(true);
      })
      .catch((cause) => {
        if (!active) return;
        if (cause instanceof ApiError && cause.status === 401) void invalidateSession();
        else setRecoveryError(messageForError(cause));
      });
    return () => { active = false; };
  }, [initialReceptionId, invalidateSession, isLoadingQueue, localRecovery, recoveryAttempt, recoveryBlocked, recoveryReady, token]);

  useEffect(() => {
    if(!session)return;
    if (localCreationId && (isLoadingQueue || !localRecovery || localRecovery.kind === 'blocked')) return;
    let active = true;
    const catalogs = localRecovery?.kind === 'open'
      ? Promise.resolve({ providers: [{ id: localRecovery.reception.providerId, name: localRecovery.context.providerName, phone: localRecovery.reception.providerPhone }], varieties: localRecovery.context.varieties, qualities:localRecovery.context.qualities??[],origins:localRecovery.context.origins??[],catalogNotice:undefined, vehicles: localRecovery.reception.vehicleId ? [{ id: localRecovery.reception.vehicleId, plate: localRecovery.context.vehiclePlate, description: null }] : [] })
      : loadReceptionCatalogs(token,session);
    catalogs
      .then((catalogs) => { if (active) { setCatalogLoaded(true); setCatalogNotice(catalogs.catalogNotice); setProviders(catalogs.providers); setVarieties(catalogs.varieties); setVehicles(catalogs.vehicles);setQualities(catalogs.qualities??[]);setOrigins(catalogs.origins??[]); } })
      .catch((cause) => {
        if (!active) return;
        if (cause instanceof ApiError && cause.status === 401) void invalidateSession();
        else setError(messageForError(cause));
      })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [invalidateSession, isLoadingQueue, localCreationId, localRecovery, token, session, catalogAttempt]);

  // Spec 031 (CL-31-24): the purchase to correct, loaded once with the catalogs.
  useEffect(() => {
    if (!editReceptionId || !session || !catalogLoaded) return;
    let active = true;
    (async () => {
      const [original, rows, stored] = await Promise.all([getReception(token, editReceptionId), getSacks(token, editReceptionId), getPurchaseSettlement(token, editReceptionId)]);
      const settled = stored as EditablePurchaseSettlement;
      if (settled.state !== 'confirmed') throw new Error('Esta compra está anulada; ya no se puede editar.');
      const account = settled.paymentMode === 'credit' ? (await findAccountBySource(token, 'purchase-settlement', settled.id)).account : null;
      const installments = account ? (await getAccount(token, account.id)).installments : [];
      return { draft: purchaseEditDraft(settled, rows, installments), original, settled };
    })().then(({ draft, original, settled }) => {
      if (!active) return;
      const provider = providers.find((item) => item.id === original.providerId);
      const vehicle = vehicles.find((item) => item.id === original.vehicleId);
      const varietyIds = [...new Set([...original.expectedVarieties.map((item) => item.id), ...draft.lots.map((lot) => lot.varietyId)])];
      const providerName = provider?.name ?? original.providerName ?? '';
      setProviderId(original.providerId); setVehicleId(original.vehicleId ?? ''); setExpectedVarietyIds(varietyIds);
      setDetails({ date: original.receivedOn, driverName: original.driverName ?? '', expectedVarieties: varieties.filter((item) => varietyIds.includes(item.id)).map((item) => item.name).join(', '), providerName, providerPhone: original.providerPhone ?? provider?.phone ?? '', vehiclePlate: vehicle?.plate ?? '' });
      setSacks(draft.sacks); setLotList(draft.lots); setSettlementDraft(draft.settlement);
      const first = draft.lots[0];
      if (first) { setSackVarietyId(first.varietyId); setQualityId(first.qualityId); }
      setReplacing({ label: `${providerName || 'Proveedor'} · ${formatCivilDate(original.receivedOn)}`, reception: original, settlement: settled });
    }).catch((cause) => {
      if (!active) return;
      if (cause instanceof ApiError && cause.status === 401) void invalidateSession();
      else setError(messageForError(cause));
    }).finally(() => { if (active) setReplaceLoading(false); });
    return () => { active = false; };
    // The purchase is loaded once, when the catalogs are ready.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editReceptionId, catalogLoaded, session?.accessToken]);

  // CL-ST28: as in the sale, the sheet opens with «Lote A» of the first
  // variety; it is sent as the variety of the reception with the first sack.
  const lotVarietyIds = expectedVarietyIds.length || !sheet || reception ? expectedVarietyIds : varieties[0] ? [varieties[0].id] : [];
  // CL-ST29: the lots follow the server letters (variety name, as on the
  // receipt and the table), before and after the first sack, so a letter never
  // changes when the purchase is registered.
  const byName = (a: { name: string; id: string }, b: { name: string; id: string }) => a.name.localeCompare(b.name, 'es') || a.id.localeCompare(b.id);
  const chosenVarieties = reception?.expectedVarieties ?? lotVarietyIds.flatMap((id) => varieties.filter((item) => item.id === id));
  const expectedVarieties = sheet ? [...chosenVarieties].sort(byName) : chosenVarieties;
  const currentReception = reception;
  // On the sheet the active tab is the variety of the next sack.
  const captureVarietyId = sheet ? (expectedVarieties.some((item) => item.id === sackVarietyId) ? sackVarietyId : expectedVarieties[0]?.id ?? '') : sackVarietyId;
  const sackChoices = expectedVarieties.map(toChoice);
  const selectedSackVariety = expectedVarieties.find((item) => item.id === sackVarietyId);
  const activeSacks = useMemo(() => sacks.filter((sack) => !sack.voidedAt), [sacks]);
  // Spec 031 (CL-31-21): one tab per variety and quality, ordered and lettered
  // as the settlement lots: the lots chosen, the groups of the sacks and, for a
  // variety with neither, its lot with no quality.
  const sheetTabs = useMemo(() => {
    const found = new Map<string, { varietyId: string; qualityId: string | null }>();
    const put = (varietyId: string, qualityId: string | null) => { const key = lotKey(varietyId, qualityId); if (!found.has(key)) found.set(key, { varietyId, qualityId }); };
    for (const item of lotList) if (expectedVarieties.some((variety) => variety.id === item.varietyId)) put(item.varietyId, item.qualityId);
    for (const sack of activeSacks) put(sack.varietyId, sack.qualityId ?? null);
    for (const variety of expectedVarieties) if (![...found.values()].some((item) => item.varietyId === variety.id)) put(variety.id, null);
    return [...found.entries()].map(([key, item]) => ({
      key, varietyId: item.varietyId, qualityId: item.qualityId,
      name: expectedVarieties.find((variety) => variety.id === item.varietyId)?.name ?? 'Variedad',
      quality: item.qualityId ? qualities.find((quality) => quality.id === item.qualityId)?.name ?? activeSacks.find((sack) => sack.qualityId === item.qualityId)?.qualityName ?? 'Calidad' : null,
    })).sort((a, b) => a.name.localeCompare(b.name, 'es') || compareQuality(a.quality, b.quality) || a.varietyId.localeCompare(b.varietyId) || (a.qualityId ?? '').localeCompare(b.qualityId ?? ''));
  }, [lotList, activeSacks, expectedVarieties, qualities]);
  const activeLotKey = lotKey(captureVarietyId, qualityId);
  const sheetTabViews = sheetTabs.map((tab) => (tab.qualityId ? { id: tab.key, name: tab.name, lotKey: tab.key, quality: tab.quality } : { id: tab.varietyId, name: tab.name }));
  const activeTabId = sheetTabs.find((tab) => tab.key === activeLotKey)?.key ?? sheetTabs.find((tab) => tab.varietyId === captureVarietyId)?.key;
  const activeTabView = sheetTabViews[sheetTabs.findIndex((tab) => tab.key === activeTabId)]?.id ?? captureVarietyId;
  // The lots as a list, so a change keeps the ones shown.
  const shownLots = () => (lotList.length ? lotList : sheetTabs.map(({ varietyId, qualityId: quality }) => ({ varietyId, qualityId: quality })));
  const sameLot = (key: string) => (item: { varietyId: string; qualityId: string | null }) => lotKey(item.varietyId, item.qualityId) === key;
  const sackViews = activeSacks.map((sack) => ({
    id: sack.id,
    sequence: sack.sequence,
    varietyName: varieties.find((item) => item.id === sack.varietyId)?.name ?? expectedVarieties.find((item) => item.id === sack.varietyId)?.name ?? 'Variedad',
    weightDisplay: `${formatKilograms(sack.netWeightKg)} netos`,
    detailDisplay: `Bruto ${formatKilograms(sack.grossWeightKg)} · Tara ${formatKilograms(sack.tareKg)} · ${commercialDescription(sack)}`,
  }));
  const summary = useMemo(() => summarizeSacks(activeSacks), [activeSacks]);
  const purchaseLots = useMemo(() => groupPurchaseLots(activeSacks, (varietyId) => varieties.find((item) => item.id === varietyId)?.name ?? expectedVarieties.find((item) => item.id === varietyId)?.name ?? 'Variedad'), [activeSacks, varieties, expectedVarieties]);
  const effectiveDraft = useMemo<SettlementDraft>(() => {
    if (!sheet) return settlementDraft;
    const rate = moneyInputToCents(settlementDraft.freightRate) ?? 0;
    return { ...settlementDraft, freightBasis: rate > 0 ? (settlementDraft.freightBasis === 'none' ? 'sack' : settlementDraft.freightBasis) : 'none' };
  }, [settlementDraft, sheet]);
  const settlementPreview = useMemo(() => calculatePurchasePreview(purchaseLots, effectiveDraft), [purchaseLots, effectiveDraft]);
  const settlementConfirmationMessage = settlementPreview.kind === 'ready'
    ? `Importes provisionales: ${settlementPreview.lots.length} ${settlementPreview.lots.length === 1 ? 'lote' : 'lotes'}, bruto ${formatPreviewMoney(settlementPreview.grossCents)}; ${settlementPreview.freightDeducted ? `flete descontado ${formatPreviewMoney(settlementPreview.freightCents)}` : settlementDraft.freightBasis === 'none' ? 'sin flete' : `flete a cargo del Mayorista ${formatPreviewMoney(settlementPreview.freightCents)}, no se descuenta`}; adelantos ${formatPreviewMoney(settlementPreview.advancesCents)}; descuentos ${formatPreviewMoney(settlementPreview.discountsCents)}. Total líquido ${formatPreviewMoney(settlementPreview.liquidCents)}. ${settlementDraft.paymentMode === 'cash' ? 'Pago al contado.' : `Crédito con ${settlementDraft.installments.length} ${settlementDraft.installments.length === 1 ? 'cuota' : 'cuotas'}.`} El servidor verificará los importes y registrará los efectos de compra, flete, caja o cuenta por pagar.`
    : 'Revisa los datos de la liquidación antes de confirmar.';
  const varietySummaries = expectedVarieties.map((variety) => ({ varietyId: variety.id, varietyName: variety.name, summary: summarizeSacks(activeSacks.filter((sack) => sack.varietyId === variety.id)) }));
  const displayContext = { username: session?.user?.username ?? '', providerName: details.providerName || providers.find((provider) => provider.id === providerId)?.name || 'Proveedor no disponible', providerPhone: reception?.providerPhone ?? details.providerPhone, receivedOn: reception?.receivedOn ?? details.date };
  const recoveryNotice = localRecovery?.kind === 'open' && recoveryReady ? 'La recepción y sus sacos se recuperaron del almacenamiento cifrado. Los cambios locales deben sincronizarse antes de confirmar efectos comerciales.' : undefined;

  function requestExit(destination: 'home' | 'history') {
    if (busy || capturing.current || referenceWorking.current || stageExitAction) return;
    const leave=()=>router.replace((destination === 'home' ? '/home' : '/purchase-history') as Href);
    if (stageChanged||referenceDirty) setStageExitAction(()=>leave);
    else leave();
  }
  function confirmStageExit() {
    if(busy||capturing.current||referenceWorking.current||!stageExitAction)return;
    const leave=stageExitAction;
    detailsExitAllowed.current=true;
    setStageExitAction(null);
    leave();
  }

  async function handleError(cause: unknown, reloadOnConflict = false) {
    if (cause instanceof ApiError && cause.status === 401) {
      await invalidateSession();
      return;
    }
    if (reloadOnConflict && cause instanceof ApiError && cause.status === 409 && reception) {
      try {
        const [freshReception, freshSacks] = await Promise.all([getReception(token, reception.id), getSacks(token, reception.id)]);
        setReception(freshReception);
        setSacks(freshSacks);
      } catch { /* The original conflict remains visible. */ }
    }
    setError(messageForError(cause));
  }

  async function submitDetails():Promise<Reception|null>{
    if(capturing.current || busy || detailsExitAction)return null;
    setError(null);
    const typedProvider=sheet&&!providerId&&details.providerName.trim().length>0;
    if(!/^\d{4}-\d{2}-\d{2}$/.test(details.date)||!(providerId||typedProvider)||!lotVarietyIds.length){setError('Completa fecha, proveedor y al menos una variedad.');return null;}
    if(typedProvider&&(session?.user.role!=='wholesaler'||isOfflineSession)){setError('Elige un proveedor de la lista: solo el Mayorista registra uno nuevo y necesita conexión.');return null;}
    capturing.current=true;setBusy(true);
    let resolvedProviderId=providerId;
    if(!resolvedProviderId){
      try{const created=await createCatalogItem<Provider>(token,'providers',{name:details.providerName.trim(),phone:details.providerPhone.trim()||undefined});setProviders((all)=>[...all,created]);setProviderId(created.id);resolvedProviderId=created.id;}
      catch(cause){capturing.current=false;setBusy(false);await handleError(cause);return null;}
    }
    // The initial lot becomes a chosen variety: its order is kept after saving.
    if(!expectedVarietyIds.length)setExpectedVarietyIds(lotVarietyIds);
    createOperationRef.current??=createOperationId();
    const operationId=createOperationRef.current;
    // Spec 031 (CL-31-19): no driver typed, no driver sent.
    const payload={clientOperationId:operationId,driverName:details.driverName.trim()||undefined,expectedVarietyIds:lotVarietyIds,providerId:resolvedProviderId,providerPhone:details.providerPhone.trim()||undefined,receivedOn:details.date,vehicleId:vehicleId||undefined};
    let saved=false;
    try{
      await enqueue({body:payload,id:operationId,method:'POST',path:'/receptions',type:'reception.create',receptionContext:{providerName:details.providerName,vehiclePlate:details.vehiclePlate,varieties:expectedVarieties,qualities,origins}});
      clearInitialPurchaseDraft(token);
      setInitialDetailsSaved(true);
      saved=true;createOperationRef.current=null;
      const outcome=await sendQueued(operationId);
      if(outcome.status==='pending'){
        pendingReceptionWrites.current=true;
        const local:Reception={id:`local:${operationId}`,providerId,providerPhone:payload.providerPhone??null,vehicleId:vehicleId||null,driverName:payload.driverName??null,receivedOn:details.date,state:'draft',version:0,expectedVarieties};
        setReception(local);setStep('weighing');return local;
      }
      if(outcome.status!=='confirmed'||!outcome.centralReference){router.replace('/sync-queue' as Href);return null;}
      const created=await getReception(token,outcome.centralReference);
      setReception(created);setStep('weighing');return created;
    }catch(cause){if(saved){router.replace('/sync-queue' as Href);return null;}await handleError(cause);return null}
    finally{capturing.current=false;setBusy(false)}
  }

  async function saveSack(target?:Reception,run?:{gross:string;tare:string;sacks:ReceptionSack[]}):Promise<{reception:Reception;sacks:ReceptionSack[]}|null>{
    const reception=target??currentReception;
    const sackVarietyId=captureVarietyId;
    if(!reception||!sackVarietyId||capturing.current)return null;
    setError(null);
    const weights=validateSackWeights(run?.gross??gross,run?.tare??tare);
    if(!weights.ok){setError(weights.message);return null;}
    let characteristics:CommercialSnapshot;
    try{characteristics=captureCommercialSnapshot({qualityId,originId},qualities,origins,sacks.find(sack=>sack.id===editingSackId));}
    catch(cause){setError(cause instanceof Error?cause.message:'Revisa calidad y procedencia.');return null;}
    capturing.current=true;setBusy(true);sackOperationRef.current??=createOperationId();
    const operationId=sackOperationRef.current;
    const input={clientOperationId:operationId,expectedReceptionVersion:reception.version,grossWeightKg:weights.value.grossWeightKg,tareKg:weights.value.tareKg,varietyId:sackVarietyId,qualityId,originId};
    const receptionReference=reception.id.startsWith('local:')?`@${reception.id.slice(6)}`:reception.id;
    const sackReference=editingSackId?.startsWith('local:')?`@${editingSackId.slice(6)}`:editingSackId;
    const path=editingSackId?`/receptions/${receptionReference}/sacks/${sackReference}`:`/receptions/${receptionReference}/sacks`;
    let saved=false;
    try{
      await enqueue({body:input,id:operationId,method:editingSackId?'PATCH':'POST',path,type:editingSackId?'reception.sack-correct':'reception.sack-add',sackCharacteristics:characteristics});
      saved=true;sackOperationRef.current=null;setCaptureBaseline({qualityId,originId});
      if(pendingReceptionWrites.current||reception.id.startsWith('local:'))return applyLocalSack(operationId,reception,input,editingSackId,characteristics,run?.sacks??sacks);
      const outcome=await sendQueued(operationId);
      if(outcome.status==='pending'){pendingReceptionWrites.current=true;return applyLocalSack(operationId,reception,input,editingSackId,characteristics,run?.sacks??sacks);}
      if(outcome.status!=='confirmed'){router.replace('/sync-queue' as Href);return null;}
      const [freshReception,freshSacks]=await Promise.all([getReception(token,reception.id),getSacks(token,reception.id)]);
      // A weight typed while this sack was being saved stays in the cell.
      const savedGross=run?.gross??gross;
      setReception(freshReception);setSacks(freshSacks);if(!run)setGross((value)=>value===savedGross?'':value);setTare(sheet?lotTare.current:'0');setEditingSackId(null);
      return {reception:freshReception,sacks:freshSacks};
    }catch(cause){if(saved){router.replace('/sync-queue' as Href);return null;}await handleError(cause);return null}
    finally{capturing.current=false;setBusy(false)}
  }
  function applyLocalSack(operationId:string,currentReception:Reception,input:CommercialInput&{grossWeightKg:string;tareKg?:string;varietyId:string},correctedId:string|null,characteristics:CommercialSnapshot,sacks:ReceptionSack[]){const original=sacks.find(x=>x.id===correctedId);const local={...characteristics,id:`local:${operationId}`,sequence:original?.sequence??Math.max(0,...sacks.map(sack=>sack.sequence))+1,varietyId:input.varietyId,grossWeightKg:Number(input.grossWeightKg).toFixed(3),tareKg:Number(input.tareKg??0).toFixed(3),netWeightKg:(Number(input.grossWeightKg)-Number(input.tareKg??0)).toFixed(3)};setSacks(current=>correctedId?current.map(x=>x.id===correctedId?local:x):[...current,local]);const nextReception:Reception={...currentReception,state:'weighing',version:currentReception.version+1};setReception(nextReception);setGross((value)=>value===input.grossWeightKg||value===String(Number(input.grossWeightKg))?'':value);setTare(sheet?lotTare.current:'0');setEditingSackId(null);return {reception:nextReception,sacks:correctedId?sacks.map(x=>x.id===correctedId?local as ReceptionSack:x):[...sacks,local as ReceptionSack]};}

  async function confirmClose():Promise<Reception|null>{
    if(!reception||capturing.current)return null;
    capturing.current=true;setConfirmation(null);setBusy(true);setError(null);closeOperationRef.current??=createOperationId();
    const operationId=closeOperationRef.current;const reference=reception.id.startsWith('local:')?`@${reception.id.slice(6)}`:reception.id;
    const payload={clientOperationId:operationId,expectedReceptionVersion:reception.version};
    let saved=false;
    try{
      await enqueue({body:payload,id:operationId,method:'POST',path:`/receptions/${reference}/close-weighing`,type:'reception.close'});
      saved=true;closeOperationRef.current=null;
      const closedLocally:Reception={...reception,state:'weighed',version:reception.version+1};
      if(pendingReceptionWrites.current||reception.id.startsWith('local:')){setReception(closedLocally);setStep('settlement');return closedLocally;}
      const outcome=await sendQueued(operationId);
      if(outcome.status==='pending'){pendingReceptionWrites.current=true;setReception(closedLocally);setStep('settlement');return closedLocally;}
      if(outcome.status!=='confirmed'){router.replace('/sync-queue' as Href);return null;}
      const closed=await getReception(token,reception.id);
      setReception(closed);setStep('settlement');return closed;
    }catch(cause){if(saved){router.replace('/sync-queue' as Href);return null;}await handleError(cause);return null}
    finally{capturing.current=false;setBusy(false)}
  }
  function requestSettlement() {
    if (busy || confirmedPurchase) return;
    setError(null);
    const preview = settlementPreview;
    if (preview.kind !== 'ready') { setError(preview.message); return; }
    if (effectiveDraft.paymentMode === 'credit') {
      const scheduleError = validateCreditSchedule(effectiveDraft.installments, preview.liquidCents);
      if (scheduleError) { setError(scheduleError); return; }
    }
    const unitPrice = Boolean(purchaseLots?.length && purchaseLots.every((lot) => (moneyInputToCents(effectiveDraft.lots[lot.key]?.unitPrice ?? '') ?? 0) > 0));
    const freightRate = effectiveDraft.freightBasis === 'none' ? 0 : moneyInputToCents(effectiveDraft.freightRate);
    const advances = moneyInputToCents(effectiveDraft.advances);
    const discounts = moneyInputToCents(effectiveDraft.discounts);
    const installmentsValid = effectiveDraft.paymentMode === 'cash' || (effectiveDraft.installments.length > 0 && effectiveDraft.installments.every((item) => /^\d{4}-\d{2}-\d{2}$/.test(item.dueOn) && (moneyInputToCents(item.amount) ?? 0) > 0));
    if (!unitPrice || freightRate === null || advances === null || discounts === null || !installmentsValid) {
      setError('Revisa los importes y, para crédito, registra cuotas con fecha e importe válidos.'); return;
    }
    setConfirmation('settle');
  }

  async function confirmSettlement(target?:Reception) {
    const reception=target??currentReception;
    if(!reception||settling.current||confirmedPurchase||!purchaseLots)return;
    settling.current=true;setConfirmation(null);setBusy(true);setError(null);
    settlementOperationRef.current??=createOperationId();
    const operationId=settlementOperationRef.current;
    const payload={
      advancesCents:moneyInputToCents(effectiveDraft.advances)!,clientOperationId:operationId,
      discountsCents:moneyInputToCents(effectiveDraft.discounts)!,expectedReceptionVersion:reception.version,
      ...(effectiveDraft.freightBasis==='none'?{}:{freightBasis:effectiveDraft.freightBasis,freightRateCents:moneyInputToCents(effectiveDraft.freightRate)!,freightChargedTo:effectiveDraft.freightChargedTo}),
      installments:effectiveDraft.paymentMode==='cash'?[]:effectiveDraft.installments.map(item=>({amountCents:moneyInputToCents(item.amount)!,dueOn:item.dueOn})),
      paymentMode:effectiveDraft.paymentMode,lots:settlementLotsPayload(purchaseLots,effectiveDraft.lots)
    };
    let saved=false;
    try{
      const reference=reception.id.startsWith('local:')?`@${reception.id.slice(6)}`:reception.id;
      await enqueue({body:payload,id:operationId,method:'POST',path:`/purchases/receptions/${reference}/settlement`,type:'purchase.settle'});
      saved=true;settlementOperationRef.current=null;
      if(pendingReceptionWrites.current||reception.id.startsWith('local:')){router.replace('/sync-queue' as Href);return;}
      const outcome=await sendQueued(operationId);
      if(outcome.status!=='confirmed'){router.replace('/sync-queue' as Href);return;}
      saved=false;setConfirmedPurchase(true);setStep('confirmation');
      setSettlement(await getPurchaseSettlement(token,reception.id));
    }catch(cause){
      if(saved){router.replace('/sync-queue' as Href);return;}
      await handleError(cause);
    }finally{settling.current=false;setBusy(false)}
  }
  async function reloadConfirmedPurchase(){
    if(!reception||!confirmedPurchase)return;
    setBusy(true);setError(null);
    try{setSettlement(await getPurchaseSettlement(token,reception.id))}
    catch(cause){await handleError(cause)}
    finally{setBusy(false)}
  }
  // Spec 011 (RQ-ST13): handlers of the single screen. The first sack creates
  // the reception with the data typed above; «Guardar compra» closes the
  // weighing and settles in that order, through the same queued operations.
  // ✓ pressed while the previous sack is still being saved: saved right after.
  const queuedSave=useRef(false);
  useEffect(()=>{
    if(busy||!queuedSave.current)return;
    queuedSave.current=false;
    if(gross.trim())void saveSheetSack();
  });
  async function saveSheetSack(){
    if(busy||capturing.current){queuedSave.current=true;return;}
    if(editMode){saveEditSack();return;}
    if(reception){await saveSack();return;}
    const weights=validateSackWeights(gross,tare);
    if(!weights.ok){setError(weights.message);return;}
    const created=await submitDetails();
    if(created)await saveSack(created);
  }
  // While correcting, a sack is kept on the tablet until the correction is saved.
  function saveEditSack(){
    const weights=validateSackWeights(gross,tare);
    if(!weights.ok){setError(weights.message);return;}
    if(!captureVarietyId)return;
    let characteristics:CommercialSnapshot;
    try{characteristics=captureCommercialSnapshot({qualityId,originId},qualities,origins,sacks.find(sack=>sack.id===editingSackId));}
    catch(cause){setError(cause instanceof Error?cause.message:'Revisa calidad y procedencia.');return;}
    setError(null);
    setSacks((current)=>localEditSack(current,{...characteristics,varietyId:captureVarietyId,grossWeightKg:weights.value.grossWeightKg,tareKg:weights.value.tareKg},editingSackId));
    setGross('');setTare(lotTare.current);setEditingSackId(null);setCaptureBaseline({qualityId,originId});
  }
  function requestSheetSave(){
    if(editMode&&!replacing){setError('La compra a corregir todavía no se ha cargado.');return;}
    if(gross.trim()||editingSackId){setError('Añade o cancela el peso que estás escribiendo antes de guardar la compra.');return;}
    requestSettlement();
  }
  // Spec 031 (CL-31-24): one request voids the purchase and registers the
  // corrected one, with its reception, sacks, closing and settlement.
  async function confirmReplace(){
    if(!replacing||settling.current||!purchaseLots||!reason.trim())return;
    const typed=!providerId&&details.providerName.trim().length>0;
    if(!/^\d{4}-\d{2}-\d{2}$/.test(details.date)||!(providerId||typed)||!lotVarietyIds.length){setConfirmation(null);setError('Completa fecha, proveedor y al menos una variedad.');return;}
    if(!activeSacks.length){setConfirmation(null);setError('La compra corregida necesita al menos un saco.');return;}
    settling.current=true;setConfirmation(null);setBusy(true);setError(null);
    let resolvedProviderId=providerId;
    if(!resolvedProviderId){
      try{const created=await createCatalogItem<Provider>(token,'providers',{name:details.providerName.trim(),phone:details.providerPhone.trim()||undefined});setProviders((all)=>[...all,created]);setProviderId(created.id);resolvedProviderId=created.id;}
      catch(cause){settling.current=false;setBusy(false);await handleError(cause);return;}
    }
    createOperationRef.current??=createOperationId();closeOperationRef.current??=createOperationId();
    settlementOperationRef.current??=createOperationId();voidOperationRef.current??=createOperationId();
    const operationId=settlementOperationRef.current;
    const body=purchaseReplaceBody({
      closeOperationId:closeOperationRef.current,original:replacing,reason,voidOperationId:voidOperationRef.current,sacks:activeSacks,
      reception:{clientOperationId:createOperationRef.current,driverName:details.driverName.trim()||undefined,expectedVarietyIds:[...new Set([...lotVarietyIds,...activeSacks.map((sack)=>sack.varietyId)])],providerId:resolvedProviderId,providerPhone:details.providerPhone.trim()||undefined,receivedOn:details.date,vehicleId:vehicleId||undefined},
      settlement:{
        advancesCents:moneyInputToCents(effectiveDraft.advances)!,clientOperationId:operationId,discountsCents:moneyInputToCents(effectiveDraft.discounts)!,
        ...(effectiveDraft.freightBasis==='none'?{}:{freightBasis:effectiveDraft.freightBasis,freightRateCents:moneyInputToCents(effectiveDraft.freightRate)!,freightChargedTo:effectiveDraft.freightChargedTo}),
        installments:effectiveDraft.paymentMode==='cash'?[]:effectiveDraft.installments.map(item=>({amountCents:moneyInputToCents(item.amount)!,dueOn:item.dueOn})),
        paymentMode:effectiveDraft.paymentMode,lots:settlementLotsPayload(purchaseLots,effectiveDraft.lots),
      },
    });
    let saved=false;
    try{
      await enqueue({body,id:operationId,method:'POST',path:`/purchases/${replacing.settlement.id}/replace`,type:'purchase.replace'});
      saved=true;createOperationRef.current=null;closeOperationRef.current=null;settlementOperationRef.current=null;voidOperationRef.current=null;
      detailsExitAllowed.current=true;
      const outcome=await sendQueued(operationId);
      if(outcome.status!=='confirmed'){router.replace('/sync-queue' as Href);return;}
      setReplaced(true);
    }catch(cause){
      if(saved){router.replace('/sync-queue' as Href);return;}
      await handleError(cause);
    }finally{settling.current=false;setBusy(false)}
  }
  async function confirmSheetSave(){
    if(editMode){await confirmReplace();return;}
    if(!reception)return;
    if(reception.state==='weighed'){await confirmSettlement();return;}
    const closed=await confirmClose();
    if(closed)await confirmSettlement(closed);
  }
  // «Añadir lote / variedad» of the sheet (CL-ST27): the same window as the
  // sale. The variety joins the purchase; quality and origin apply to its
  // next sacks and the price is kept for the settlement.
  function addSheetLot(lot:NewLot){
    if(busy)return;
    // Spec 031 (CL-31-21): one lot per variety and quality; after the first
    // sack only another quality of a variety the reception already has.
    const key=lotKey(lot.varietyId,lot.qualityId);
    if(sheetTabs.some((tab)=>tab.key===key)){setError('Ya hay un lote con esa variedad y calidad; elige otra calidad para añadir otro lote.');return;}
    if(reception){
      if(!reception.expectedVarieties.some((item)=>item.id===lot.varietyId)){setError('Después del primer saco solo se añaden lotes de las variedades de esta compra, con otra calidad.');return;}
    }else{
      const next=lotVarietyIds.includes(lot.varietyId)?lotVarietyIds:[...lotVarietyIds,lot.varietyId];
      setExpectedVarietyIds(next);setDetails((current)=>({...current,expectedVarieties:varieties.filter((item)=>next.includes(item.id)).map((item)=>item.name).join(', ')}));
    }
    setLotList([...shownLots(),{varietyId:lot.varietyId,qualityId:lot.qualityId}]);
    setSackVarietyId(lot.varietyId);setQualityId(lot.qualityId);setOriginId(lot.originId);setLotTraits((value)=>({...value,[key]:{qualityId:lot.qualityId,originId:lot.originId}}));
    if(lot.unitPrice){const key=lotKey(lot.varietyId,lot.qualityId);setSettlementDraft((current)=>({...current,lots:{...current.lots,[key]:{...(current.lots[key]??emptyLotDraft),unitPrice:lot.unitPrice}}}));}
    setDialog(null);
  }
  const canWriteChoices=session?.user.role==='wholesaler'&&!isOfflineSession;
  async function createChoice(kind:ChoiceKind,name:string):Promise<LotChoice>{
    const same=(value:string)=>value.trim().toLocaleLowerCase('es')===name.trim().toLocaleLowerCase('es');
    if(kind==='variety'){
      const known=varieties.find((item)=>same(item.name));
      if(known)return {id:known.id,label:known.name};
      const created=await createCatalogItem<PotatoVariety>(token,'varieties',{name});
      setVarieties((all)=>[...all,created]);
      return {id:created.id,label:created.name};
    }
    const list=kind==='quality'?qualities:origins;
    const known=list.find((item)=>item.isActive&&same(item.name));
    if(known)return {id:known.id,label:known.name};
    const created=await createCatalogItem<CommercialCharacteristic>(token,kind==='quality'?'qualities':'origins',{name});
    (kind==='quality'?setQualities:setOrigins)((all)=>[...all,created]);
    return {id:created.id,label:created.name};
  }
  // ✎ of the lot (CL-ST28): variety (before the first sack), quality, origin
  // and price per kilogram of the active lot.
  function editSheetLot(lot:NewLot){
    const current=captureVarietyId;
    const varietyId=reception?current:lot.varietyId;
    const oldKey=activeTabId??activeLotKey;
    const key=lotKey(varietyId,lot.qualityId);
    // Spec 031 (CL-31-21): the edited lot cannot become another lot already shown.
    if(key!==oldKey&&sheetTabs.some((tab)=>tab.key===key)){setError('Ya hay un lote con esa variedad y calidad.');return;}
    const lots=shownLots().map((item)=>(sameLot(oldKey)(item)?{varietyId,qualityId:lot.qualityId}:item));
    if(!reception&&varietyId!==current){
      const next=[...new Set(lots.map((item)=>item.varietyId))];
      setExpectedVarietyIds(next);setDetails((value)=>({...value,expectedVarieties:varieties.filter((item)=>next.includes(item.id)).map((item)=>item.name).join(', ')}));
    }
    setLotList(lots);
    setSackVarietyId(varietyId);setQualityId(lot.qualityId);setOriginId(lot.originId);
    setLotTraits((value)=>{const next={...value,[key]:{qualityId:lot.qualityId,originId:lot.originId}};if(key!==oldKey)delete next[oldKey];return next;});
    setSettlementDraft((value)=>({...value,lots:{...value.lots,[key]:{...(value.lots[key]??emptyLotDraft),unitPrice:lot.unitPrice}}}));
    setError(null);setDialog(null);
  }
  // Provider typed in its box (CL-ST28): matches of the catalog under the name.
  function typeProvider(name:string){
    const chosen=providers.find((item)=>item.id===providerId);
    if(chosen&&chosen.name!==name)setProviderId('');
    setDetails((value)=>({...value,providerName:name}));
  }
  function pickProvider(id:string){
    const selected=providers.find((item)=>item.id===id);if(!selected)return;
    setProviderId(selected.id);setDetails((value)=>({...value,providerName:selected.name,providerPhone:selected.phone??''}));
  }
  const providerQuery=details.providerName.trim().toLocaleLowerCase('es');
  const providerSuggestions=!reception&&providerQuery&&!providerId?providers.filter((item)=>item.name.toLocaleLowerCase('es').includes(providerQuery)).slice(0,6).map((item)=>({id:item.id,label:item.name,supportingText:item.phone??undefined})):[];
  // × of a sack (CL-ST28): the sack is voided with its reason, not deleted.
  const [voidSackId,setVoidSackId]=useState<string|null>(null);
  // Quality and origin of each lot, kept when moving between lots (CL-ST28).
  const [lotTraits,setLotTraits]=useState<Record<string,CommercialInput>>({});
  function selectSheetVariety(id:string){
    if(editingSackId)return;
    // Spec 031 (CL-31-21): the tab is a variety and a quality.
    const tab=sheetTabs.find((item)=>item.key===id)??sheetTabs.find((item)=>!item.qualityId&&item.varietyId===id);
    const varietyId=tab?.varietyId??id;
    const key=tab?.key??lotKey(id,null);
    setSackVarietyId(varietyId);
    const traits=lotTraits[key];
    setQualityId(tab?tab.qualityId:traits?.qualityId??null);setOriginId(traits?.originId??null);
  }
  // Removes a lot without sacks: before the first sack, and its variety if no
  // other lot has it; after it, only a lot added with another quality.
  function removeSheetLot(id:string){
    const tab=sheetTabs.find((item)=>item.key===id)??sheetTabs.find((item)=>!item.qualityId&&item.varietyId===id);
    if(!tab||activeSacks.some((sack)=>lotKey(sack.varietyId,sack.qualityId??null)===tab.key))return;
    const lots=shownLots().filter((item)=>!sameLot(tab.key)(item));
    if(reception){
      if(!lots.some((item)=>item.varietyId===tab.varietyId)){setError('Ese lote es la variedad de la compra; no se quita después del primer saco.');return;}
    }else{
      const next=[...new Set(lots.map((item)=>item.varietyId))];
      setExpectedVarietyIds(next);setDetails((current)=>({...current,expectedVarieties:varieties.filter((item)=>next.includes(item.id)).map((item)=>item.name).join(', ')}));
    }
    setLotList(lots);
    const rest=sheetTabs.find((item)=>item.key!==tab.key&&lots.some(sameLot(item.key)));
    if(rest&&tab.key===activeTabId){setSackVarietyId(rest.varietyId);setQualityId(rest.qualityId);setOriginId(lotTraits[rest.key]?.originId??null);}
  }
  // The server lists active sacks only but keeps counting the voided ones.
  const [voidedSequence,setVoidedSequence]=useState(0);
  const canVoidSacks=Boolean(reception&&reception.state==='weighing'&&!reception.id.startsWith('local:')&&!isOfflineSession);
  // Voids the given sacks one confirmed operation after another, each with its
  // reason; the first failure stops the rest.
  async function voidSacks(list:typeof sacks){
    if(!reception||capturing.current||!list.length)return;
    if(pendingReceptionWrites.current||list.some((sack)=>sack.id.startsWith('local:'))){setError('Hay sacos pendientes de sincronizar: anula el saco cuando se confirmen.');return;}
    capturing.current=true;setBusy(true);setError(null);
    let target=reception;
    try{
      for(const sack of list){
        const operationId=createOperationId();
        let saved=false;
        try{
          await enqueue({body:{clientOperationId:operationId,expectedReceptionVersion:target.version,reason:'Saco retirado al pesar la compra'},id:operationId,method:'POST',path:`/receptions/${target.id}/sacks/${sack.id}/void`,type:'reception.sack-void'});
          saved=true;
          const outcome=await sendQueued(operationId);
          if(outcome.status!=='confirmed'){router.replace('/sync-queue' as Href);return;}
          const [freshReception,freshSacks]=await Promise.all([getReception(token,target.id),getSacks(token,target.id)]);
          target=freshReception;setReception(freshReception);setSacks(freshSacks);setVoidedSequence((value)=>Math.max(value,sack.sequence));
        }catch(cause){if(saved){router.replace('/sync-queue' as Href);return;}await handleError(cause);return;}
      }
    }finally{capturing.current=false;setBusy(false);}
  }
  async function confirmVoidSack(){
    const sack=sacks.find((item)=>item.id===voidSackId);
    setVoidSackId(null);
    if(editMode){if(sack)setSacks((current)=>removeEditSacks(current,[sack.id]));return;}
    if(sack)await voidSacks([sack]);
  }
  // Spec 031 (CL-31-08): «− Eliminar rápido» voids the last ten sacks of the
  // active lot, newest first, after asking.
  const [quickVoidAsked,setQuickVoidAsked]=useState(false);
  const quickVoidSacks=useMemo(()=>activeSacks.filter((sack)=>lotKey(sack.varietyId,sack.qualityId??null)===activeLotKey).sort((a,b)=>b.sequence-a.sequence).slice(0,10),[activeSacks,activeLotKey]);
  async function confirmQuickVoid(){
    setQuickVoidAsked(false);
    if(editMode){const ids=quickVoidSacks.map((sack)=>sack.id);setSacks((current)=>removeEditSacks(current,ids));return;}
    await voidSacks(quickVoidSacks);
  }
  // «Carga rápida»: ten sacks of 100 kg (CL-31-08), one confirmed operation
  // after another. Spec 031 (CL-31-12): the ten cells show at once; the ones
  // still saving are drawn until their sack arrives.
  const [quickLoadUntil,setQuickLoadUntil]=useState<number|null>(null);
  async function quickLoad(){
    if(busy||capturing.current||editingSackId)return;
    setError(null);
    if(editMode){
      const weights=validateSackWeights('100',lotTare.current);
      if(!weights.ok){setError(weights.message);return;}
      if(!captureVarietyId)return;
      let characteristics:CommercialSnapshot;
      try{characteristics=captureCommercialSnapshot({qualityId,originId},qualities,origins);}
      catch(cause){setError(cause instanceof Error?cause.message:'Revisa calidad y procedencia.');return;}
      setSacks((current)=>{let next=current;for(let index=0;index<10;index+=1)next=localEditSack(next,{...characteristics,varietyId:captureVarietyId,grossWeightKg:weights.value.grossWeightKg,tareKg:weights.value.tareKg},null);return next;});
      return;
    }
    setQuickLoadUntil(activeSacks.filter((sack)=>lotKey(sack.varietyId,sack.qualityId??null)===activeLotKey).length+10);
    try{
      let target=reception??await submitDetails();
      let known=sacks;
      for(let index=0;index<10&&target;index+=1){
        const result=await saveSack(target,{gross:'100',tare:lotTare.current,sacks:known});
        if(!result)break;
        target=result.reception;known=result.sacks;
      }
    }finally{setQuickLoadUntil(null);}
  }
  function clearSheet(){
    if(reception||busy)return;
    clearInitialPurchaseDraft(token);
    setDetails(initialDetails());setProviderId('');setVehicleId('');setExpectedVarietyIds([]);setSackVarietyId('');setLotList([]);setLotTraits({});
    setGross('');setTare('0');setQualityId(null);setOriginId(null);setSettlementDraft(initialSettlement);setError(null);
  }
  function editSack(id:string){
    if(!editingSackId)lotTare.current=tare;
    const sack=sacks.find((item)=>item.id===id);if(!sack)return;
    setEditingSackId(sack.id);setGross(kilogramsDraft(sack.grossWeightKg));setTare(kilogramsDraft(sack.tareKg));setSackVarietyId(sack.varietyId);setQualityId(sack.qualityId??null);setOriginId(sack.originId??null);
  }

  function selectChoice(choice: Choice) {
    if (dialog === 'provider') {
      const selected = providers.find((item) => item.id === choice.id)!;
      setProviderId(selected.id); setDetails((current) => ({ ...current, providerName: selected.name, providerPhone: selected.phone ?? '' })); setDialog(null);
    } else if (dialog === 'vehicle') {
      const selected = vehicles.find((item) => item.id === choice.id)!;
      setVehicleId(selected.id); setDetails((current) => ({ ...current, vehiclePlate: selected.plate })); setDialog(null);
    } else if (dialog === 'varieties') {
      const next = expectedVarietyIds.includes(choice.id) ? expectedVarietyIds.filter((id) => id !== choice.id) : [...expectedVarietyIds, choice.id];
      setExpectedVarietyIds(next); setDetails((current) => ({ ...current, expectedVarieties: varieties.filter((item) => next.includes(item.id)).map((item) => item.name).join(', ') }));
    } else if (dialog === 'sack-variety') { setSackVarietyId(choice.id); setDialog(null); }
  }

  if (!session) return null;
  if (editReceptionId && session.user.role !== 'wholesaler') return <AppScreen><FeedbackState title="Solo el Mayorista corrige compras" message="Pide al Mayorista que corrija esta compra." tone="error" /></AppScreen>;
  if (editReceptionId && replaced) return <AppScreen><FeedbackState title="Compra corregida" message="La compra original quedó anulada con tu motivo y se registró la compra corregida con sus sacos, su liquidación y sus efectos." tone="success" actionLabel="Ver compras" onAction={() => router.replace('/purchase-history' as Href)} /></AppScreen>;
  if (initialReceptionId && !recoveryReady && recoveryBlocked) return <AppScreen><FeedbackState title="Revisa la sincronización" message={queueError ?? (localRecovery?.kind === 'blocked' ? localRecovery.message : 'Hay operaciones de esta recepción sin resolver. Comprueba su resultado antes de continuar.')} actionLabel="Revisar sincronización" onAction={() => router.replace('/sync-queue' as Href)} /></AppScreen>;
  if (initialReceptionId && !recoveryReady && recoveryError) return <AppScreen><FeedbackState title="No se pudo recuperar la recepción" message={recoveryError} tone="error" actionLabel="Reintentar recuperación" onAction={() => { setRecoveryError(null); setRecoveryAttempt((attempt) => attempt + 1); }} /><FeedbackState title="Consultar historial" message="La recepción existente se conserva sin registrar otra." actionLabel="Volver al historial" onAction={() => router.replace('/purchase-history' as Href)} /></AppScreen>;
  if (initialReceptionId && !recoveryReady) return <AppScreen scrollable={false}><LoadingState label="Recuperando recepción y pesaje guardados" /></AppScreen>;
  if (loading) return <AppScreen contentContainerStyle={{ justifyContent: 'center' }} scrollable={false}><LoadingState label="Cargando proveedores, variedades y vehículos" /></AppScreen>;
  if (editReceptionId && catalogLoaded && replaceLoading) return <AppScreen contentContainerStyle={{ justifyContent: 'center' }} scrollable={false}><LoadingState label="Cargando la compra" /></AppScreen>;
  if (editReceptionId && catalogLoaded && !replacing) return <AppScreen><FeedbackState title="No se pudo abrir la compra" message={error ?? 'Vuelve al historial e inténtalo de nuevo.'} tone="error" actionLabel="Volver a compras" onAction={() => router.replace('/purchase-history' as Href)} /></AppScreen>;
  if(step==='details'&&!catalogLoaded)return <AppScreen><FeedbackState title="Catálogos no disponibles" message={error??'Consulta los catálogos antes de registrar una recepción.'} tone="error" actionLabel="Reintentar catálogos" onAction={()=>{setLoading(true);setError(null);setCatalogAttempt(value=>value+1);}}/></AppScreen>;
  if (sheet && (step === 'details' || step === 'weighing' || step === 'settlement')) {
    const started = Boolean(reception);
    const editing = sacks.find((sack) => sack.id === editingSackId);
    const leave = () => { if (step === 'details') requestDetailsExit(); else requestExit('home'); };
    return <>
      {referenceEditor}
      <PurchaseSheet
        noticeTitle={started && recoveryNotice ? 'Pendiente de confirmación central' : 'Aviso'}
        modePhrase={replacing ? `Corriges la compra de ${replacing.label}` : undefined}
        notice={[started ? recoveryNotice : replacing ? 'Corriges una compra guardada: los cambios quedan en esta tablet hasta que guardes la corrección.' : initialDraft.recovered ? 'Se conservaron tus datos durante esta sesión. La compra se registra al añadir el primer saco.' : undefined, catalogNotice].filter(Boolean).join(' ') || undefined}
        errorMessage={error ?? undefined} busy={busy} blocked={Boolean(detailsExitAction || stageExitAction || referenceKind)}
        details={started ? { ...details, providerName: displayContext.providerName, providerPhone: displayContext.providerPhone, date: displayContext.receivedOn } : details} detailsLocked={started}
        onChangeDetail={(field, value) => setDetails((current) => ({ ...current, [field]: value }))}
        onSelectProvider={() => setDialog('provider')} onSelectVehicle={() => setDialog('vehicle')}
        onProviderNameChange={typeProvider} providerSuggestions={providerSuggestions} onPickProvider={pickProvider}
        providerNotice={!reception && details.providerName.trim() && !providerId ? (session?.user.role === 'wholesaler' ? 'Proveedor nuevo: se registrará al añadir el primer saco.' : 'Elige un proveedor de la lista: solo el Mayorista registra uno nuevo.') : undefined}
        onEditLot={() => setDialog('lot-edit')} nextSequence={sacks.reduce((max, sack) => Math.max(max, sack.sequence), voidedSequence) + 1}
        onVoidSack={canVoidSacks || editMode ? (id) => setVoidSackId(id) : undefined}
        // CL-ST28: as in the sale, no «Editar proveedores / variedades» links;
        // a new name is typed in its box.
        referenceActions={referenceFeedback}
        varieties={sheetTabViews} activeVarietyId={activeTabView} onSelectVariety={selectSheetVariety}
        onAddVariety={() => setDialog('lot')}
        onQuickLoad={() => void quickLoad()}
        quickLoadUntil={quickLoadUntil}
        onQuickVoid={(canVoidSacks || editMode) && quickVoidSacks.length ? () => setQuickVoidAsked(true) : undefined} quickVoidCount={quickVoidSacks.length}
        onRemoveVariety={removeSheetLot}
        qualityName={qualities.find((item) => item.id === qualityId)?.name ?? null}
        sacks={activeSacks.map((sack) => ({ id: sack.id, sequence: sack.sequence, varietyId: sack.varietyId, lotKey: lotKey(sack.varietyId, sack.qualityId ?? null), netDisplay: kilogramsDraft(sack.netWeightKg), grossDisplay: kilogramsDraft(sack.grossWeightKg), detail: `Bruto ${formatKilograms(sack.grossWeightKg)}, tara ${formatKilograms(sack.tareKg)}. ${commercialDescription(sack)}` }))}
        weighingLocked={reception?.state === 'weighed'}
        gross={gross} tare={tare} onGrossChange={setGross} onTareChange={(value) => { setTare(value); if (!editingSackId) lotTare.current = value; }}
        editingSequence={editing?.sequence ?? null} onEditSack={editSack} onCancelEdit={() => { setEditingSackId(null); setGross(''); setTare(lotTare.current); }}
        onSaveSack={() => void saveSheetSack()}
        characteristics={<CharacteristicFields appearance="stitch" value={{qualityId,originId}} qualities={qualities} origins={origins} disabled={busy} historical={editing} onChange={(field,id)=>{if(busy)return;if(field==='qualityId')setQualityId(id);else setOriginId(id);}}/>}
        lots={purchaseLots ?? []} values={settlementDraft} preview={settlementPreview}
        onChange={(field, value) => setSettlementDraft((current) => ({ ...current, [field]: value }))}
        onChangeLot={(key, field, value) => setSettlementDraft((current) => ({ ...current, lots: { ...current.lots, [key]: { ...(current.lots[key] ?? emptyLotDraft), [field]: value } } }))}
        onAddInstallment={() => setSettlementDraft((current) => ({ ...current, installments: [...current.installments, { amount: settlementPreview.kind === 'ready' ? remainingInstallmentAmount(settlementPreview.liquidCents, current.installments) : '', dueOn: '', id: createOperationId() }] }))}
        onChangeInstallment={(id, field, value) => setSettlementDraft((current) => ({ ...current, installments: current.installments.map((item) => item.id === id ? { ...item, [field]: value } : item) }))}
        onRemoveInstallment={(id) => setSettlementDraft((current) => ({ ...current, installments: current.installments.filter((item) => item.id !== id) }))}
        onClear={started || editMode ? undefined : clearSheet} onSave={requestSheetSave} onBack={leave} onGoHome={leave}
      />
      <LotDialog askPlanned={false} initial={dialog === 'lot-edit' ? { varietyId: captureVarietyId, qualityId, originId, unitPrice: settlementDraft.lots[lotKey(captureVarietyId, qualityId)]?.unitPrice ?? '' } : undefined} key={dialog === 'lot' || dialog === 'lot-edit' ? `${dialog}-open` : 'lot-closed'} lockVariety={dialog === 'lot-edit' && started} onCancel={() => setDialog(null)} onCreate={dialog === 'lot-edit' ? editSheetLot : addSheetLot} onCreateChoice={canWriteChoices ? createChoice : undefined} origins={origins.filter((item) => item.isActive).map((item) => ({ id: item.id, label: item.name }))} qualities={qualities.filter((item) => item.isActive).map((item) => ({ id: item.id, label: item.name }))} varieties={(started ? expectedVarieties : varieties).map((item) => ({ id: item.id, label: item.name }))} visible={dialog === 'lot' || dialog === 'lot-edit'} />
      <ConfirmationDialog busy={busy} confirmLabel={editMode ? 'Quitar saco' : 'Anular saco'} message={editMode ? `El saco ${sacks.find((item) => item.id === voidSackId)?.sequence ?? ''} se quita de la compra corregida y los demás se numeran de nuevo. La compra guardada no cambia hasta que guardes la corrección.` : `El saco ${sacks.find((item) => item.id === voidSackId)?.sequence ?? ''} se anula con el motivo «Saco retirado al pesar la compra» y queda en el historial de la recepción. Los demás sacos no cambian.`} onCancel={() => setVoidSackId(null)} onConfirm={() => void confirmVoidSack()} title={editMode ? '¿Quitar el saco?' : '¿Anular el saco?'} visible={voidSackId !== null} />
      <ConfirmationDialog busy={busy} confirmLabel={`Anular ${quickVoidSacks.length} ${quickVoidSacks.length === 1 ? 'saco' : 'sacos'}`} message={`${quickVoidSacks.length === 1 ? "El saco" : "Los sacos"} ${[...quickVoidSacks].reverse().map((sack) => sack.sequence).join(', ')} del lote se ${quickVoidSacks.length === 1 ? "anula" : "anulan"} con el motivo «Saco retirado al pesar la compra» y ${quickVoidSacks.length === 1 ? "queda" : "quedan"} en el historial de la recepción.`} onCancel={() => setQuickVoidAsked(false)} onConfirm={() => void confirmQuickVoid()} title={quickVoidSacks.length === 1 ? "¿Anular el último saco?" : `¿Anular los últimos ${quickVoidSacks.length} sacos?`} visible={quickVoidAsked} />
      <ConfirmationDialog busy={busy} confirmLabel={editMode ? 'Salir sin guardar' : 'Salir sin guardar la recepción'} title={editMode ? '¿Salir de la corrección?' : '¿Salir de los datos de compra?'} message={editMode ? 'Los cambios a esta compra no se han guardado. Si sales, la compra queda como estaba.' : 'Los datos en edición todavía no se han guardado como recepción. Si sales, tendrás que ingresarlos nuevamente.'} visible={Boolean(detailsExitAction)} onCancel={() => setDetailsExitAction(null)} onConfirm={confirmDetailsExit} />
      <ConfirmationDialog busy={busy} confirmLabel="Salir sin guardar estos datos" title="¿Salir de la compra?" message="El peso, los precios, las deducciones y las cuotas en edición todavía no se han guardado. Los sacos ya registrados se conservan en la recepción." visible={stageExitAction !== null} onCancel={() => setStageExitAction(null)} onConfirm={confirmStageExit} />
      <ConfirmationDialog busy={busy} confirmDisabled={editMode && !reason.trim()} confirmLabel={editMode ? 'Guardar corrección' : 'Guardar compra'} message={editMode ? `La compra de ${replacing?.label ?? ''} se anulará con este motivo y se registrará la compra corregida con ${activeSacks.length} ${activeSacks.length === 1 ? 'saco' : 'sacos'}. ${settlementConfirmationMessage}` : `${reception?.state === 'weighed' ? '' : 'Se cerrará el pesaje: después, cualquier corrección requiere autorización del Mayorista. '}${settlementConfirmationMessage}`} onCancel={() => setConfirmation(null)} onConfirm={() => void confirmSheetSave()} title={editMode ? '¿Guardar la corrección?' : '¿Guardar la compra?'} visible={confirmation === 'settle'}>
        {editMode ? <FormField editable={!busy} label="Motivo de la corrección" maxLength={240} onChangeText={setReason} placeholder="Ej.: se corrigió el peso de un saco" value={reason} /> : null}
      </ConfirmationDialog>
      <ChoiceDialog choices={dialog === 'provider' ? providers.map(toChoice) : dialog === 'vehicle' ? vehicles.map((item) => ({ id: item.id, label: item.plate, supportingText: item.description ?? undefined })) : varieties.map(toChoice)} multiple={dialog === 'varieties'} onClose={() => setDialog(null)} onSelect={selectChoice} selectedIds={dialog === 'varieties' ? expectedVarietyIds : [providerId, vehicleId]} title={dialog === 'provider' ? 'Seleccionar proveedor' : dialog === 'vehicle' ? 'Seleccionar vehículo' : 'Seleccionar variedades'} visible={dialog === 'provider' || dialog === 'vehicle' || dialog === 'varieties'} />
    </>;
  }
  if (step === 'details') return <>
    {referenceEditor}
    <ReceptionDetailsScreen referenceFeedback={referenceFeedback} referenceActions={<OperationReferenceActions kinds={['providers','varieties']} onManage={referenceManage} disabled={busy||isOfflineSession||Boolean(referenceKind)||referenceReloadBusy}/>} recoveryNotice={initialDraft.recovered ? "Se conservaron tus datos durante esta sesión. Todavía no hay una recepción guardada; continuar los registrará en la cola. Esta copia se pierde al cerrar o recargar la aplicación." : undefined} notice={catalogNotice} errorMessage={error ?? undefined} isSubmitting={busy} isInteractionBlocked={Boolean(detailsExitAction||referenceKind)} onBack={requestDetailsExit} onChange={(field, value) => setDetails((current) => ({ ...current, [field]: value }))} onContinue={() => void submitDetails()} onSelectProvider={() => setDialog('provider')} onSelectVarieties={() => setDialog('varieties')} onSelectVehicle={() => setDialog('vehicle')} values={details} />
    <ConfirmationDialog busy={busy} confirmLabel="Salir sin guardar la recepción" title="¿Salir de los datos de compra?" message="Los datos iniciales en edición todavía no se han guardado como recepción. Si sales, tendrás que ingresarlos nuevamente." visible={Boolean(detailsExitAction)} onCancel={() => setDetailsExitAction(null)} onConfirm={confirmDetailsExit} />
    <ChoiceDialog choices={dialog === 'provider' ? providers.map(toChoice) : dialog === 'vehicle' ? vehicles.map((item) => ({ id: item.id, label: item.plate, supportingText: item.description ?? undefined })) : varieties.map(toChoice)} multiple={dialog === 'varieties'} onClose={() => setDialog(null)} onSelect={selectChoice} selectedIds={dialog === 'varieties' ? expectedVarietyIds : [providerId, vehicleId]} title={dialog === 'provider' ? 'Seleccionar proveedor' : dialog === 'vehicle' ? 'Seleccionar vehículo' : 'Seleccionar variedades'} visible={dialog !== null} />
  </>;
  if (step === 'weighing') return <>
    {referenceEditor}
    <WeighingScreen characteristics={<>{referenceFeedback}<OperationReferenceActions kinds={['qualities','origins']} onManage={referenceManage} disabled={busy||isOfflineSession||Boolean(referenceKind)||referenceReloadBusy}/><CharacteristicFields value={{qualityId,originId}} qualities={qualities} origins={origins} disabled={busy} historical={sacks.find(sack=>sack.id===editingSackId)} onChange={(field,id)=>{if(busy)return;if(field==='qualityId')setQualityId(id);else setOriginId(id);}}/></>} displayContext={displayContext} varietySummaries={varietySummaries} onGoHome={() => requestExit('home')} onGoHistory={() => requestExit('history')} notice={[recoveryNotice,catalogNotice].filter(Boolean).join(' ')||undefined} currentGrossWeight={gross} currentTare={tare} entries={sackViews} errorMessage={error ?? undefined} isSubmitting={busy} onAddSack={() => void saveSack()} onContinue={() => setConfirmation('close')} onEditEntry={(entry) => { const sack = sacks.find((item) => item.id === entry.id); if (!sack) return; setEditingSackId(sack.id); setGross(kilogramsDraft(sack.grossWeightKg)); setTare(kilogramsDraft(sack.tareKg)); setSackVarietyId(sack.varietyId);setQualityId(sack.qualityId??null);setOriginId(sack.originId??null); }} onGrossWeightChange={setGross} onSelectVariety={() => setDialog('sack-variety')} onTareChange={setTare} selectedVariety={selectedSackVariety?.name} summary={summary} />
    <ConfirmationDialog busy={busy} confirmLabel="Salir sin guardar este peso" title="¿Salir del pesaje?" message="El peso o las características en edición todavía no se han guardado. Los sacos ya registrados se conservan en la recepción." visible={stageExitAction !== null} onCancel={() => setStageExitAction(null)} onConfirm={confirmStageExit} />
    <ChoiceDialog choices={sackChoices} onClose={() => setDialog(null)} onSelect={selectChoice} selectedIds={[sackVarietyId]} title="Seleccionar variedad" visible={dialog === 'sack-variety'} />
    <ConfirmationDialog busy={busy} confirmLabel="Cerrar pesaje" message="Después del cierre, el detalle queda bloqueado y cualquier corrección posterior requiere autorización del Mayorista." onCancel={() => setConfirmation(null)} onConfirm={() => void confirmClose()} title="¿Cerrar el pesaje?" visible={confirmation === 'close'} />
  </>;
  if (step === 'settlement') return <>
    <SettlementScreen displayContext={displayContext} sacks={activeSacks} lots={purchaseLots ?? []} preview={settlementPreview} onChangeLot={(key, field, value) => setSettlementDraft((current) => ({ ...current, lots: { ...current.lots, [key]: { ...(current.lots[key] ?? emptyLotDraft), [field]: value } } }))} sackEntries={sackViews} onGoHome={() => requestExit('home')} onGoHistory={() => requestExit('history')} notice={[recoveryNotice,catalogNotice].filter(Boolean).join(' ')||undefined} errorMessage={error ?? undefined} isSubmitting={busy} onAddInstallment={() => setSettlementDraft((current) => ({ ...current, installments: [...current.installments, { amount: '', dueOn: '', id: createOperationId() }] }))} onChange={(field, value) => setSettlementDraft((current) => ({ ...current, [field]: value }))} onChangeInstallment={(id, field, value) => setSettlementDraft((current) => ({ ...current, installments: current.installments.map((item) => item.id === id ? { ...item, [field]: value } : item) }))} onRemoveInstallment={(id) => setSettlementDraft((current) => ({ ...current, installments: current.installments.filter((item) => item.id !== id) }))} onSubmit={requestSettlement} values={settlementDraft} />
    <ConfirmationDialog busy={busy} confirmLabel="Salir sin guardar estos datos" title="¿Salir de la liquidación?" message="Los precios, deducciones y cuotas en edición todavía no se han confirmado. El pesaje cerrado y sus sacos se conservan." visible={stageExitAction !== null} onCancel={() => setStageExitAction(null)} onConfirm={confirmStageExit} />
    <ConfirmationDialog busy={busy} confirmLabel="Liquidar compra" message={settlementConfirmationMessage} onCancel={() => setConfirmation(null)} onConfirm={() => void confirmSettlement()} title="¿Confirmar la liquidación?" visible={confirmation === 'settle'} />
  </>;
  if(confirmedPurchase&&!settlement)return <AppScreen><FeedbackState title="Compra confirmada" message="La liquidación fue confirmada por el servidor. Falta cargar su detalle." tone="success"/>{error?<FeedbackState title="No se pudo cargar el detalle" message={error} tone="error"/>:null}<FeedbackState title="Consultar liquidación" message={busy?'Cargando el detalle confirmado…':'Reintenta la consulta sin registrar otra compra.'} actionLabel={busy?undefined:'Reintentar consulta de liquidación'} onAction={busy?undefined:()=>void reloadConfirmedPurchase()}/></AppScreen>;
  if (settlement) return <PurchaseConfirmationScreen providerName={displayContext.providerName} onNew={() => router.replace({ pathname: '/purchase-flow', params: { nueva: String(Date.now()) } } as Href)} settlement={settlement} />;
  return <AppScreen><FeedbackState title="No se pudo mostrar la operación" message="Vuelve al menú e inténtalo nuevamente." actionLabel="Volver al menú" onAction={() => router.replace('/home' as Href)} tone="error" /></AppScreen>;
}

function toChoice(item: Provider | PotatoVariety): Choice { return { id: item.id, label: item.name, ...('phone' in item && item.phone ? { supportingText: item.phone } : {}) }; }

function messageForError(error: unknown) {
  if (error instanceof ApiUnavailableError) return 'No se pudo conectar con el servidor. Revisa la conexión e intenta nuevamente.';
  if (error instanceof ApiError) {
    if (error.status === 409) return `${error.message} Se recargó la versión vigente.`;
    return error.message;
  }
  return error instanceof Error ? error.message : 'La operación no pudo completarse.';
}
