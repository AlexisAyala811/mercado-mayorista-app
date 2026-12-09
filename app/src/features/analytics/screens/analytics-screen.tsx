import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/components/text';
import { SymbolView } from '@/ui/components/symbol';
import { analyticsExclusionReason, analyticsFilterLabel, analyticsPointKey, weeklyComparisons, type AnalyticsFilterOption, type AnalyticsSeries, type PredictionReadiness } from '@/domain/analytics/analytics';
import { formatCivilDate, formatInstantDateTime, formatLimaDateInput, formatLimaDateTime, parseDateInput } from '@/domain/shared/date';
import { validateAnalyticsPeriod } from '@/domain/analytics/period';
import { useSession } from '@/features/auth/session/session-provider';
import { analyticsSeries, loadAnalyticsFilters, predictionReadiness } from '@/services/api/analytics-api';
import { ApiError } from '@/services/api/api-client';
import { AppButton, AppCard, AppScreen, ChoiceDialog, EmptyState, FeedbackState, FormField, LoadingState, ScreenHeader, SelectionField } from '@/ui/components';
import { band, color, figureFontFamily, rule, spacing, typography } from '@/ui/tokens';
import { formatKilograms } from '@/domain/reception/whole-kilograms';
import { EvaluationPanel } from './evaluation-panel';
import { EvaluationHistory } from './evaluation-history';
import { PublicationHistory } from './publication-history';
import {PointSources} from './point-sources';
import { PriceBoard } from './price-board';

function filterName(options: AnalyticsFilterOption[], id: string) {
  if (id === 'unreported') return 'No informada';
  const selected = options.find(item => item.id === id);
  return selected ? analyticsFilterLabel(selected) : undefined;
}

// priceBoard (spec 011, RQ-ST08): Analítica opens with the price board; false
// leaves only the filtered analysis (used to test the descriptive queries).
export function AnalyticsScreen({ priceBoard = true }: { priceBoard?: boolean }) {
  const { session } = useSession();
  return session ? <AnalyticsContent key={session.accessToken} priceBoard={priceBoard} /> : null;
}

// Tabs of the Stitch mockup (CL-ST31): the price board, the filtered analysis
// and the estimates with their publications.
type AnalyticsTab = 'board' | 'performance' | 'estimates';
const analyticsTabs: { id: AnalyticsTab; label: string }[] = [
  { id: 'board', label: 'Pizarra de precios' },
  { id: 'performance', label: 'Rendimiento por variedad' },
  { id: 'estimates', label: 'Estimaciones y publicaciones' },
];
function todayLabel() {
  return `Hoy ${formatCivilDate(formatLimaDateInput())}`;
}

function AnalyticsContent({ priceBoard }: { priceBoard: boolean }) {
  const { session, invalidateSession } = useSession();
  const [tab, setTab] = useState<AnalyticsTab>('board');
  const [boardRefresh, setBoardRefresh] = useState(0);
  const token = session?.accessToken ?? '';
  const [period, setPeriod] = useState(() => { const to = formatLimaDateInput(); return { from: formatCivilDate(`${to.slice(0, 8)}01`), to: formatCivilDate(to) }; });
  // Spec 025: typed as dd/mm/aaaa, sent as aaaa-mm-dd.
  const periodIso = { from: parseDateInput(period.from) ?? '', to: parseDateInput(period.to) ?? '' };
  const [varietyId, setVarietyId] = useState('');
  const [varieties, setVarieties] = useState<AnalyticsFilterOption[]>([]);
  const [providers, setProviders] = useState<AnalyticsFilterOption[]>([]);
  const [buyers, setBuyers] = useState<AnalyticsFilterOption[]>([]);
  const [qualities, setQualities] = useState<AnalyticsFilterOption[]>([]);
  const [origins, setOrigins] = useState<AnalyticsFilterOption[]>([]);
  const [qualityId, setQualityId] = useState('');
  const [originId, setOriginId] = useState('');
  const [providerId, setProviderId] = useState('');
  const [buyerId, setBuyerId] = useState('');
  const [dialog, setDialog] = useState<'variety' | 'provider' | 'buyer' | 'quality' | 'origin' | null>(null); const [busy, setBusy] = useState(false);
  const [data, setData] = useState<AnalyticsSeries | null>(null); const [error, setError] = useState<string | null>(null);
  const [catalogError, setCatalogError] = useState(false); const [catalogAttempt, setCatalogAttempt] = useState(0);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const request = useRef(0);
  const readinessRequest = useRef(0);
  const [readiness, setReadiness] = useState<PredictionReadiness | null>(null);
  const [checking, setChecking] = useState(false);
  const [readinessError, setReadinessError] = useState<string | null>(null);
  const [showWeeks, setShowWeeks] = useState(false);
  const [moreFilters, setMoreFilters] = useState(false);
  const [historyRefresh,setHistoryRefresh]=useState(0);
  const [publicationRefresh,setPublicationRefresh]=useState(0);
  useEffect(() => {
    let active = true;
    loadAnalyticsFilters(token).then(catalogs => { if (active) { setVarieties(catalogs.varieties); setProviders(catalogs.providers); setBuyers(catalogs.buyers); setQualities(catalogs.qualities); setOrigins(catalogs.origins); setCatalogError(false); } }).catch(cause => {
      if (!active) return;
      if (cause instanceof ApiError && cause.status === 401) void invalidateSession(); else setCatalogError(true);
    }).finally(() => { if (active) setCatalogLoading(false); });
    return () => { active = false; };
  }, [token, invalidateSession, catalogAttempt]);
  useEffect(() => () => { request.current += 1; readinessRequest.current += 1; }, []);
  function clearResult() { request.current += 1; setData(null); setError(null); setBusy(false); readinessRequest.current += 1; setReadiness(null); setReadinessError(null); setChecking(false); setShowWeeks(false); }
  async function checkHistory() {
    if (!varietyId) return;
    if (!periodIso.to) { setReadinessError('Escribe una fecha de corte válida con el formato dd/mm/aaaa.'); return; }
    const id = ++readinessRequest.current; setChecking(true); setReadinessError(null); setReadiness(null); setShowWeeks(false);
    try {
      const result = await predictionReadiness(token, periodIso.to, varietyId);
      if (id === readinessRequest.current) setReadiness(result);
    } catch (cause) {
      if (id !== readinessRequest.current) return;
      if (cause instanceof ApiError && cause.status === 401) void invalidateSession();
      else setReadinessError(cause instanceof ApiError ? cause.message : 'No se pudo revisar el historial. Revisa tu conexión y reintenta.');
    } finally { if (id === readinessRequest.current) setChecking(false); }
  }
  async function run() {
    const validation = validateAnalyticsPeriod(period.from, period.to);
    if (validation) { setError(validation); return; }
    const id = ++request.current; setBusy(true); setError(null); setData(null);
    try {
      const result = await analyticsSeries(token, { ...periodIso, varietyId: varietyId || undefined, providerId: providerId || undefined, buyerId: buyerId || undefined, qualityId: qualityId || undefined, originId: originId || undefined });
      if (id === request.current) setData(result);
    } catch (cause) {
      if (id !== request.current) return;
      if (cause instanceof ApiError && cause.status === 401) void invalidateSession();
      else setError(cause instanceof ApiError ? cause.message : 'No se pudo consultar el análisis. Revisa tu conexión y reintenta.');
    } finally { if (id === request.current) setBusy(false); }
  }
  if (!session) return null;
  const comparisons = weeklyComparisons(data?.points ?? []);
  const dialogs = {
    variety: { title: 'Seleccionar variedad', all: 'Todas las variedades', options: varieties, selected: varietyId, select: setVarietyId },
    provider: { title: 'Seleccionar proveedor de compras', all: 'Todos los proveedores', options: providers, selected: providerId, select: setProviderId },
    buyer: { title: 'Seleccionar comprador de ventas', all: 'Todos los compradores', options: buyers, selected: buyerId, select: setBuyerId },
    quality: { title: 'Filtrar por calidad comercial', all: 'Todas las calidades', options: qualities, selected: qualityId, select: setQualityId },
    origin: { title: 'Filtrar por procedencia de la papa', all: 'Todas las procedencias', options: origins, selected: originId, select: setOriginId },
  };
  const selectedDialog = dialogs[dialog ?? 'variety'];
  return <><AppScreen contentContainerStyle={styles.screen}>
    <ScreenHeader eyebrow="Analítica" subtitle="Pizarra de precios, volumen y tendencias de operaciones confirmadas" title="Analítica de mercado" />
    {priceBoard ? (
      <View style={styles.bar}>
        <View accessibilityRole="tablist" style={styles.tabs}>
          {analyticsTabs.map((item) => (
            <Pressable accessibilityLabel={item.label} accessibilityRole="tab" accessibilityState={{ selected: tab === item.id }} key={item.id} onPress={() => setTab(item.id)} style={[styles.tab, tab === item.id && styles.tabSelected]}>
              <Text style={[styles.tabText, tab === item.id && styles.tabTextSelected]}>{item.label}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.barEnd}>
          <View style={styles.dateChip}>
            <SymbolView fallback={null} name={{ android: 'calendar_today', ios: 'calendar', web: 'calendar_today' }} size={18} tintColor={color.textSecondary} />
            <Text style={styles.dateText}>{todayLabel()}</Text>
          </View>
          {tab === 'board' ? <Pressable accessibilityHint="Vuelve a leer los precios y el volumen" accessibilityLabel="Actualizar precios" accessibilityRole="button" onPress={() => setBoardRefresh((value) => value + 1)} style={({ pressed }) => [styles.refresh, pressed && styles.pressed]}>
            <Text style={styles.refreshText}>Actualizar precios</Text>
          </Pressable> : null}
        </View>
      </View>
    ) : null}
    {priceBoard && tab === 'board' ? <PriceBoard refreshKey={boardRefresh} token={token} /> : null}
    {!priceBoard || tab !== 'board' ? <>
    {/* Spec 031 (study, Rendimiento): period and variety in one row, the
        other filters folded under «Más filtros ›». */}
    {!priceBoard || tab === 'performance' ? <AppCard title="Periodo y variedad">
      <View style={styles.fields}>
        <View style={styles.field}><FormField editable={!busy} label="Desde" placeholder="dd/mm/aaaa" value={period.from} onChangeText={from => { clearResult(); setPeriod(current => ({ ...current, from })); }} /></View>
        <View style={styles.field}><FormField editable={!busy} label="Hasta" placeholder="dd/mm/aaaa" value={period.to} onChangeText={to => { clearResult(); setPeriod(current => ({ ...current, to })); }} /></View>
        <View style={styles.field}><SelectionField disabled={busy || catalogError || catalogLoading} label="Variedad" placeholder="Todas las variedades" value={filterName(varieties, varietyId)} onPress={() => setDialog('variety')} /></View>
      </View>
      <View style={styles.start}><AppButton accessibilityState={{ expanded: moreFilters }} appearance="stitch-action" displayLabel={moreFilters ? 'Menos filtros' : 'Más filtros ›'} label="Más filtros" onPress={() => setMoreFilters((open) => !open)} tone="secondary" /></View>
      {moreFilters ? <View style={styles.fields}>
      <View style={styles.field}><SelectionField disabled={busy || catalogError || catalogLoading} label="Proveedor de compras" placeholder="Todos los proveedores" value={filterName(providers, providerId)} onPress={() => setDialog('provider')} /></View>
      <View style={styles.field}><SelectionField disabled={busy || catalogError || catalogLoading} label="Comprador de ventas" placeholder="Todos los compradores" value={filterName(buyers, buyerId)} onPress={() => setDialog('buyer')} /></View>
      <View style={styles.field}><SelectionField disabled={busy || catalogError || catalogLoading} label="Calidad comercial" placeholder="Todas las calidades" value={filterName(qualities, qualityId)} onPress={() => setDialog('quality')} /></View>
      <View style={styles.field}><SelectionField disabled={busy || catalogError || catalogLoading} label="Procedencia de la papa" placeholder="Todas las procedencias" value={filterName(origins, originId)} onPress={() => setDialog('origin')} /></View>
      <Text style={styles.meta}>El proveedor filtra compras y el comprador, ventas. «No informada» muestra solo operaciones sin ese dato.</Text>
      </View> : null}
      {catalogLoading ? <LoadingState label="Cargando filtros históricos" /> : null}
      {catalogError ? <FeedbackState title="Filtros no disponibles" message="Puedes consultar sin cambiar participantes o reintentar la carga de los catálogos." actionLabel="Reintentar filtros" onAction={() => { setCatalogLoading(true); setCatalogAttempt(current => current + 1); }} tone="warning" /> : null}
      {error ? <FeedbackState title="No se pudo consultar" message={error} tone="error" actionLabel="Reintentar análisis" onAction={() => void run()} /> : null}
      {busy ? <LoadingState label="Consultando operaciones confirmadas" /> : null}
      <View style={styles.start}><AppButton disabled={busy} label={busy ? 'Consultando…' : 'Consultar análisis'} onPress={() => void run()} /></View>
    </AppCard> : null}
    {!priceBoard || tab === 'estimates' ? <>
    {priceBoard ? <View style={styles.narrow}><SelectionField disabled={busy || catalogError || catalogLoading} label="Variedad" placeholder="Elige la variedad a estimar" value={filterName(varieties, varietyId)} onPress={() => setDialog('variety')} /></View> : null}
    <AppCard title="Disponibilidad de estimaciones" description={`Corte ${period.to} · se revisan las 26 semanas anteriores.`}>
      {!varietyId ? <Text style={styles.text}>Elige una variedad para revisar si se puede estimar.</Text> : null}
      <View style={styles.start}><AppButton disabled={!varietyId || checking || busy} label={checking ? 'Revisando historial…' : 'Revisar disponibilidad predictiva'} onPress={() => void checkHistory()} tone="secondary" /></View>
      {checking ? <LoadingState label="Revisando las 26 semanas anteriores" /> : null}
      {readinessError ? <FeedbackState title="No se pudo revisar el historial" message={readinessError} tone="error" actionLabel="Reintentar disponibilidad" onAction={() => void checkHistory()} /> : null}
      {readiness ? <>
        <FeedbackState title={readiness.dataSufficient ? 'Historial apto para evaluación' : 'Historial insuficiente para estimar'} message="Publicar requiere una evaluación que cumpla los criterios y la revisión del Mayorista. Las versiones conservadas se consultan por separado." tone={readiness.dataSufficient ? 'neutral' : 'warning'} />
        <FeedbackState title={readiness.availability.state==='current'?'Publicación vigente':readiness.availability.state==='requires_reevaluation'?'Publicación requiere reevaluación':readiness.availability.state==='not_published'?'Sin publicación conservada':'Corte histórico'} message={readiness.availability.message} tone={readiness.availability.state==='requires_reevaluation'?'warning':'neutral'}/>
        {readiness.availability.publicationId?<Text style={styles.meta}>Publicación {readiness.availability.publicationId} · Verificada al {formatInstantDateTime(readiness.availability.checkedAt, readiness.timeZone)}. Puedes recuperar su versión original en Publicaciones conservadas.</Text>:null}
        <Text style={styles.text}>{readiness.varietyName} · {formatCivilDate(readiness.window.from)} – {formatCivilDate(readiness.window.to)} · {readiness.timeZone}</Text>
        <Text style={styles.text}>{readiness.sufficientWeeks} de {readiness.window.weeksRequired} semanas cumplen el mínimo de {readiness.window.minimumSalesPerWeek} ventas válidas.</Text>
        {readiness.criteria.map(criterion => <View key={criterion.id}><Text style={styles.text}>{criterion.status === 'met' ? 'Cumplido' : criterion.status === 'unmet' ? 'Falta' : 'Pendiente'} · {criterion.message}</Text></View>)}
        <AppButton label={showWeeks ? 'Ocultar semanas revisadas' : 'Ver semanas revisadas'} onPress={() => setShowWeeks(current => !current)} tone="secondary" />
        {showWeeks ? readiness.weeks.map(week => <View key={week.weekStart}><Text style={styles.text}>{formatCivilDate(week.weekStart)} – {formatCivilDate(week.weekEnd)} · {week.validSaleCount} ventas válidas · {week.sufficient ? 'Cumple' : 'Insuficiente'}</Text><Text style={styles.meta}>{week.weightKg === null ? 'Sin peso comercial válido; no se calculó precio.' : `${week.weightKg} kg de mercadería`}</Text></View>) : null}
        {readiness.excluded.length ? <Text style={styles.meta}>{readiness.excluded.length} registros excluidos del historial; no se imputaron fechas, pesos ni precios.</Text> : null}
        {readiness.excluded.map((item, index) => <AppCard key={`${item.operationId}:${item.varietyId}:${index}`} title={`Venta excluida · ${item.varietyName}`} description={`Semana ${formatCivilDate(item.weekStart)}`}><Text style={styles.text}>{analyticsExclusionReason(item.reason)}</Text><Text style={styles.meta}>Referencia de operación: {item.operationId}</Text></AppCard>)}
      </> : null}
    </AppCard>
    {readiness?.dataSufficient && varietyId ? <EvaluationPanel key={`${token}:${varietyId}:${periodIso.to}`} token={token} varietyId={varietyId} asOf={periodIso.to} onSaved={()=>setHistoryRefresh(current=>current+1)} onPublished={()=>setPublicationRefresh(current=>current+1)}/> : null}
    {varietyId ? <PublicationHistory key={`publications:${token}:${varietyId}:${publicationRefresh}`} token={token} varietyId={varietyId}/> : null}
    {varietyId ? <EvaluationHistory key={`evaluations:${token}:${varietyId}:${historyRefresh}`} token={token} varietyId={varietyId} onPublished={()=>setPublicationRefresh(current=>current+1)}/> : null}
    </> : null}
    {!priceBoard || tab === 'performance' ? <>
    {!data && !busy && !error ? <EmptyState title="Selecciona un periodo" message="Consulta hasta 366 días para comparar precios y cantidades registrados." /> : null}
    {data ? <>
      <Text style={styles.meta}>Periodo {formatCivilDate(data.filters.from)} – {formatCivilDate(data.filters.to)} · {data.timeZone}{'\n'}Actualizado {formatLimaDateTime(data.generatedAt)}</Text>
      <Text style={styles.meta}>Compras: {data.filters.providerId ? filterName(providers, data.filters.providerId) ?? data.filters.providerId : 'Todos los proveedores'} · Ventas: {data.filters.buyerId ? filterName(buyers, data.filters.buyerId) ?? data.filters.buyerId : 'Todos los compradores'}</Text>
      <Text style={styles.meta}>Calidad: {data.filters.qualityId ? filterName(qualities, data.filters.qualityId) ?? data.filters.qualityId : 'Todas las calidades'} · Procedencia: {data.filters.originId ? filterName(origins, data.filters.originId) ?? data.filters.originId : 'Todas las procedencias'}</Text>
      <Text style={styles.text}>El precio por kg pondera el peso real. Corresponde a mercadería antes de descuentos, adelantos y flete.</Text>
      {!data.points.length ? <EmptyState title="Sin operaciones analizables" message="No hay cantidades comerciales válidas en este periodo y variedad. Prueba otro periodo." /> : null}
      {/* Spec 031 (study, Rendimiento): one row per week and operation, with
          the price per kg aligned in its column. */}
      {data.points.length ? <View>
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.row, styles.head]}>
          <Text style={[styles.th, styles.cWeek]}>Semana</Text>
          <Text style={[styles.th, styles.cWhat]}>Operación</Text>
          <Text style={[styles.th, styles.cNum, styles.right]}>Precio por kg</Text>
          <Text style={[styles.th, styles.cNum, styles.right]}>Volumen</Text>
          <Text style={[styles.th, styles.cWhat]}>Frente a la semana anterior</Text>
        </View>
        {data.points.slice().reverse().map((point, index) => <View key={`${point.operationType}:${point.varietyId}:${point.weekStart}`} style={[styles.pointRow, index % 2 === 1 && styles.rowBand]}>
          <View style={styles.row}>
            <View style={styles.cWeek}><Text style={styles.cellStrong}>{formatCivilDate(point.weekStart)}</Text><Text style={styles.meta}>{point.complete ? 'Semana completa' : 'Semana parcial'}</Text></View>
            <Text style={[styles.cellStrong, styles.cWhat]}>{`${point.operationType === 'purchase' ? 'Compras' : 'Ventas'} · ${point.varietyName}`}</Text>
            <Text accessibilityLabel={`S/ ${point.priceSolesPerKg} por kg`} style={[styles.figure, styles.cNum, styles.right]}>{`S/ ${point.priceSolesPerKg}`}</Text>
            <View style={[styles.cNum, styles.rightBox]}><Text style={styles.figureSmall}>{`${point.sacks} ${point.sacks === 1 ? 'saco' : 'sacos'}`}</Text><Text style={styles.meta}>{`${formatKilograms(point.weightKg)} · ${point.operationCount} ${point.operationCount === 1 ? 'operación' : 'operaciones'}`}</Text></View>
            <Text style={[styles.meta, styles.cWhat]}>{comparisons.get(analyticsPointKey(point))}</Text>
          </View>
          <PointSources point={point}/>
        </View>)}
      </View> : null}
      {data.excluded.length ? <FeedbackState title="Operaciones excluidas" message={`${data.excluded.length} registros no aportan cantidades válidas o quedaron totalmente compensados. No se rellenaron precios ni pesos.`} tone="warning" /> : null}
      {data.excluded.map((item, index) => <AppCard key={`${item.operationId}:${item.varietyId}:${index}`} title={`${item.operationType === 'purchase' ? 'Compra' : 'Venta'} excluida · ${item.varietyName}`} description={`Semana ${formatCivilDate(item.weekStart)}`}><Text style={styles.text}>{analyticsExclusionReason(item.reason)}</Text><Text style={styles.meta}>Referencia de operación: {item.operationId}</Text></AppCard>)}
    </> : null}
    </> : null}
    </> : null}
  </AppScreen><ChoiceDialog visible={dialog !== null && !busy} title={selectedDialog.title} choices={[{ id: '', label: selectedDialog.all }, ...(dialog === 'quality' || dialog === 'origin' ? [{ id: 'unreported', label: 'No informada' }] : []), ...selectedDialog.options.map(item => ({ id: item.id, label: analyticsFilterLabel(item) }))]} selectedIds={[selectedDialog.selected]} onClose={() => setDialog(null)} onSelect={choice => { if (!dialog) return; clearResult(); selectedDialog.select(choice.id); setDialog(null); }} /></>;
}
const styles = StyleSheet.create({ screen: { gap: spacing.lg },
  bar: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between' },
  // Spec 031 (RQ-31-04): text tabs, the chosen one underlined.
  tabs: { flexShrink: 1, maxWidth: '100%', flexDirection: 'row', flexWrap: 'wrap', gap: 20 },
  tab: { alignItems: 'center', borderBottomColor: 'transparent', borderBottomWidth: 3, justifyContent: 'center', minHeight: 48, paddingHorizontal: 4 },
  tabSelected: { borderBottomColor: color.vividLine },
  tabText: { color: color.textSecondary, fontSize: 15, fontWeight: '600' },
  tabTextSelected: { color: color.textPrimary, fontWeight: '700' },
  barEnd: { flexShrink: 1, maxWidth: '100%', alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  dateChip: { alignItems: 'center', flexDirection: 'row', gap: 8, minHeight: 48 },
  dateText: { color: color.textSecondary, fontFamily: figureFontFamily, fontSize: 15, fontWeight: '600' },
  refresh: { alignItems: 'center', flexDirection: 'row', minHeight: 48, paddingHorizontal: 8 },
  refreshText: { color: color.brand, fontSize: 15, fontWeight: '700' },
  start: { alignSelf: 'flex-start' },
  narrow: { maxWidth: 480 },
  head: { borderBottomColor: rule.strong, borderBottomWidth: rule.width, minHeight: 36, paddingVertical: 6 },
  th: { color: color.textSecondary, fontSize: 13, fontWeight: '700' },
  row: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: 12, paddingHorizontal: 8, paddingVertical: 8 },
  pointRow: { borderBottomColor: rule.color, borderBottomWidth: rule.width, paddingBottom: 8 },
  rowBand: { backgroundColor: band },
  cWeek: { flexBasis: 120, flexGrow: 0.8 },
  cWhat: { flexBasis: 180, flexGrow: 1.4, flexShrink: 1, minWidth: 0 },
  cNum: { flexBasis: 110, flexGrow: 1 },
  right: { textAlign: 'right' },
  rightBox: { alignItems: 'flex-end' },
  cellStrong: { color: color.textPrimary, fontSize: 15, fontWeight: '700' },
  figure: { color: color.textPrimary, fontFamily: figureFontFamily, fontSize: 18, fontVariant: ['tabular-nums'], fontWeight: '700' },
  figureSmall: { color: color.textPrimary, fontFamily: figureFontFamily, fontSize: 15, fontVariant: ['tabular-nums'], fontWeight: '600' },
  pressed: { opacity: 0.6 }, fields: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }, field: { flexGrow: 1, flexBasis: 220 }, text: { color: color.textPrimary, ...typography.body }, meta: { color: color.textSecondary, ...typography.bodySmall }, price: { color: color.textPrimary, ...typography.body, fontWeight: '700' } });
