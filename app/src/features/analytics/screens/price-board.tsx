import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Text } from '@/ui/components/text';

import type { AnalyticsPoint } from '@/domain/analytics/analytics';
import { boardPrice, boardWindowStart, priceBoard, type BoardCard, type BoardPrice } from '@/domain/analytics/price-board';
import { largestDifference, latestWeekVolume, priceDifference, priceTrend } from '@/domain/analytics/price-board-summary';
import { formatCivilDate, formatLimaDateInput } from '@/domain/shared/date';
import { analyticsSeries } from '@/services/api/analytics-api';
import { FeedbackState } from '@/ui/components/feedback-state';
import { LoadingState } from '@/ui/components/loading-state';
import { band, color, figureFontFamily, rule } from '@/ui/tokens';

// Spec 011 (RQ-ST08, CL-ST06, CL-ST18, Stitch «Analítica de mercado»): agreed
// prices of the last 8 weeks, read once when Analítica opens: two price
// indicators and the volume, one quote card per variety with its purchase and
// sale price and their difference, the weekly evolution of the chosen variety
// and the variety with the largest difference. Never a suggested price nor a
// margin: those come from a reviewed publication (CL-FM20).
export function PriceBoard({ token, refreshKey = 0 }: { token: string; refreshKey?: number }) {
  const [data, setData] = useState<{ cards: BoardCard[]; points: AnalyticsPoint[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  // On a phone the columns do not fit: each figure carries its own name.
  const narrow = useWindowDimensions().width < 600;
  useEffect(() => {
    let active = true;
    const to = formatLimaDateInput();
    analyticsSeries(token, { from: boardWindowStart(to), to }).then(
      (series) => { if (active) setData({ cards: priceBoard(series.points), points: series.points }); },
      (cause: unknown) => { if (active) setError(cause instanceof Error ? cause.message : 'No se pudo leer la pizarra de precios.'); },
    );
    return () => {
      active = false;
    };
  }, [attempt, refreshKey, token]);
  const cards = data?.cards ?? null;
  const volume = data ? latestWeekVolume(data.points) : null;
  const featured = cards && volume ? [...cards].sort((a, b) => volume.order.indexOf(a.varietyId) - volume.order.indexOf(b.varietyId)).slice(0, 2) : [];
  const selected = cards?.find((card) => card.varietyId === selectedId) ?? cards?.[0] ?? null;
  const best = cards ? largestDifference(cards) : null;
  return (
    <View style={styles.board} testID="price-board">
      <Text accessibilityRole="header" style={styles.title}>Pizarra de precios</Text>
      <Text style={styles.note}>Precio pactado por kilo de las últimas 8 semanas. El precio sugerido está en «Estimaciones».</Text>
      {error ? <FeedbackState title="Pizarra no disponible" message={error} tone="error" actionLabel="Reintentar" onAction={() => { setError(null); setData(null); setAttempt((value) => value + 1); }} /> : null}
      {!error && !cards ? <LoadingState label="Leyendo precios de las últimas semanas" /> : null}
      {cards && !cards.length ? <Text style={styles.note}>Sin compras ni ventas confirmadas en las últimas 8 semanas.</Text> : null}

      {cards?.length && volume ? (
        <View style={styles.kpis}>
          {featured.map((card) => {
            const price = card.sale ?? card.purchase;
            const trend = priceTrend(price?.change ?? null);
            return (
              <View key={card.varietyId} style={styles.kpi}>
                <Text style={styles.kpiLabel}>{`Precio de ${card.sale ? 'venta' : 'compra'} · ${card.varietyName}`}</Text>
                <Text style={styles.kpiValue}>{price ? `S/ ${boardPrice(price.price)}` : '—'}<Text style={styles.kpiUnit}> / kg</Text></Text>
                <Text style={styles.kpiFoot}>{`${volume.byVariety(card.varietyId)} esta semana`}{trend.tone === 'neutral' ? '' : <Text style={trend.tone === 'up' ? styles.trendUp : styles.trendDown}>{` · ${trend.label}`}</Text>}</Text>
              </View>
            );
          })}
          <View style={styles.kpi}>
            <Text style={styles.kpiLabel}>{volume.weekStart ? `Volumen total de la semana del ${formatCivilDate(volume.weekStart)}` : 'Volumen total de la semana'}</Text>
            <Text style={styles.kpiValue}>{volume.total.replace(' kg', '')}<Text style={styles.kpiUnit}> kg netos</Text></Text>
            <Text style={styles.kpiFoot}>{`${volume.sacks} sacos`}</Text>
          </View>
        </View>
      ) : null}

      {cards?.length ? (
        <View style={styles.columns}>
          {/* Spec 031 (study, Analítica): the quotes are a table, one row per
              variety, with the figures aligned in columns. */}
          <View style={styles.left}>
            <View style={styles.sectionHead}>
              <Text accessibilityRole="header" style={styles.section}>Cotizaciones por variedad</Text>
              <Text style={styles.note}>{cards.length} {cards.length === 1 ? 'variedad' : 'variedades'}</Text>
            </View>
            <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.row, styles.head, narrow && styles.hidden]}>
              <Text style={[styles.th, styles.cName]}>Variedad</Text>
              <Text style={[styles.th, styles.cPrice]}>Compra pactada</Text>
              <Text style={[styles.th, styles.cPrice]}>Venta pactada</Text>
              <Text style={[styles.th, styles.cPrice]}>Diferencia venta − compra</Text>
              <Text style={[styles.th, styles.cAction]}> </Text>
            </View>
            {cards.map((card, index) => {
              const trend = priceTrend((card.sale ?? card.purchase)?.change ?? null);
              const difference = priceDifference(card);
              const active = selected?.varietyId === card.varietyId;
              return (
                <View key={card.varietyId} style={[styles.row, index % 2 === 1 && styles.rowBand]}>
                  <View style={[styles.cName, styles.nameCell, narrow && styles.nameNarrow]}>
                    <Text style={[styles.variety, active && styles.varietyActive]}>{card.varietyName}</Text>
                    <Text style={styles.quoteMeta}>{weekLine(card.sale ?? card.purchase)}{trend.tone === 'neutral' ? '' : <Text style={trend.tone === 'up' ? styles.trendUp : styles.trendDown}>{` · ${trend.label}`}</Text>}</Text>
                  </View>
                  <Price caption={narrow ? 'Compra' : undefined} label="Compra pactada" value={card.purchase} />
                  <Price caption={narrow ? 'Venta' : undefined} label="Venta pactada" value={card.sale} />
                  <View accessible accessibilityLabel={difference ? `Diferencia venta menos compra: ${difference.display} por kilo` : 'Diferencia: falta compra o venta'} style={[styles.cPrice, narrow && styles.priceNarrow]}>
                    {narrow ? <Text style={styles.quoteMeta}>Diferencia</Text> : null}
                    <Text style={[styles.priceValue, difference && (difference.value < 0n ? styles.differenceNegative : styles.differenceValue)]}>{difference ? difference.display : '—'}</Text>
                  </View>
                  <View style={[styles.cAction, narrow && styles.actionNarrow]}>
                    <Pressable accessibilityLabel={`Ver evolución de ${card.varietyName}`} accessibilityRole="button" accessibilityState={{ selected: active }} onPress={() => setSelectedId(card.varietyId)} style={styles.history}>
                      <Text style={[styles.historyText, active && styles.historyTextActive]}>{active ? 'Evolución ‹' : 'Evolución ›'}</Text>
                    </Pressable>
                  </View>
                </View>
              );
            })}
          </View>

          <View style={styles.right}>
            {selected ? (
              <View style={styles.panel}>
                <Text accessibilityRole="header" style={styles.panelTitle}>{`Evolución de precio (${selected.weeks.length} ${selected.weeks.length === 1 ? 'semana' : 'semanas'})`}</Text>
                <Text style={styles.note}>{`${selected.varietyName} · precio ${selected.barsOf === 'sale' ? 'de venta' : 'de compra'} pactado por semana (S/ por kg)`}</Text>
                {/* Spec 031 (study): a chart needs at least 3 weeks; with fewer
                    it would be one or two lone bars. */}
                {selected.weeks.length >= 3 ? (
                  <View accessible accessibilityLabel={selected.weeks.map((week) => `${formatCivilDate(week.weekStart)}: S/ ${boardPrice(week.price)}`).join('. ')} style={styles.chart} testID="price-evolution">
                    {(() => {
                      const max = Math.max(0, ...selected.weeks.map((week) => Number(week.price)));
                      return selected.weeks.map((week, index) => (
                        <View key={week.weekStart} style={styles.week}>
                          <Text numberOfLines={1} style={styles.weekValue}>{boardPrice(week.price)}</Text>
                          <View style={styles.weekTrack}><View style={[styles.weekBar, index === selected.weeks.length - 1 && styles.weekBarLast, { height: `${max > 0 ? Math.max(6, Math.round((Number(week.price) / max) * 100)) : 0}%` }]} /></View>
                          <Text style={styles.weekLabel}>{`${week.weekStart.slice(8, 10)}/${week.weekStart.slice(5, 7)}`}</Text>
                        </View>
                      ));
                    })()}
                  </View>
                ) : <Text style={styles.empty}>{`El gráfico aparece con 3 semanas de precios; hay ${selected.weeks.length}.`}</Text>}
              </View>
            ) : null}
            {best ? (
              <View style={styles.opportunity}>
                <Text style={styles.opportunityLabel}>Mayor diferencia pactada</Text>
                <Text style={styles.opportunityTitle}>{`${best.card.varietyName} · ${best.display} /kg`}</Text>
                <Text style={styles.opportunityText}>Venta menos compra de la última semana con datos. No descuenta flete ni estiba y no es un precio sugerido.</Text>
              </View>
            ) : null}
          </View>
        </View>
      ) : null}
    </View>
  );
}

function weekLine(price: BoardPrice | null) {
  return price ? `Semana del ${formatCivilDate(price.weekStart)}${price.complete ? '' : ' (en curso)'}` : 'Sin operaciones';
}

function Price({ caption, label, value }: { caption?: string; label: string; value: BoardPrice | null }) {
  return (
    <View style={[styles.cPrice, caption !== undefined && styles.priceNarrow]} accessible accessibilityLabel={value ? `${label}: S/ ${boardPrice(value.price)} por kilo, semana del ${formatCivilDate(value.weekStart)}` : `${label}: sin operaciones`}>
      {caption ? <Text style={styles.quoteMeta}>{caption}</Text> : null}
      <Text style={styles.priceValue}>{value ? `S/ ${boardPrice(value.price)}` : '—'}</Text>
    </View>
  );
}

const figure = { fontFamily: figureFontFamily, fontVariant: ['tabular-nums' as const] };

// Spec 031 (RQ-31-01, C03, C04, C09): figures on the background, a table of
// quotes with rules and bands, the trend as coloured words and no card, left
// border, bottom bar, icon square or capsule.
const styles = StyleSheet.create({
  board: { gap: 16 },
  title: { color: color.textPrimary, fontSize: 20, fontWeight: '700' },
  note: { color: color.textSecondary, fontSize: 14 },
  empty: { color: color.textSecondary, fontSize: 15, paddingVertical: 12 },
  kpis: { flexDirection: 'row', flexWrap: 'wrap', gap: 24 },
  kpi: { flexBasis: 240, flexGrow: 1, gap: 4, minWidth: 0 },
  kpiLabel: { color: color.textSecondary, fontSize: 14, fontWeight: '600' },
  kpiValue: { ...figure, color: color.textPrimary, fontSize: 30, fontWeight: '700' },
  kpiUnit: { color: color.textSecondary, fontFamily: undefined, fontSize: 14, fontWeight: '500' },
  kpiFoot: { ...figure, color: color.textSecondary, fontSize: 14 },
  trendUp: { color: color.success, fontWeight: '700' },
  trendDown: { color: color.danger, fontWeight: '700' },
  columns: { flexDirection: 'row', flexWrap: 'wrap', gap: 24 },
  left: { flexBasis: 520, flexGrow: 1.6, flexShrink: 1, maxWidth: '100%', minWidth: 0 },
  right: { flexBasis: 300, flexGrow: 1, flexShrink: 1, gap: 20, maxWidth: '100%', minWidth: 0 },
  sectionHead: { alignItems: 'baseline', flexDirection: 'row', justifyContent: 'space-between', paddingBottom: 8 },
  section: { color: color.textPrimary, fontSize: 18, fontWeight: '700' },
  head: { borderBottomColor: rule.strong, minHeight: 36, paddingVertical: 6 },
  th: { color: color.textSecondary, fontSize: 13, fontWeight: '700', textAlign: 'right' },
  row: { alignItems: 'center', borderBottomColor: rule.color, borderBottomWidth: rule.width, flexDirection: 'row', flexWrap: 'wrap', gap: 12, minHeight: 60, paddingHorizontal: 8, paddingVertical: 8 },
  rowBand: { backgroundColor: band },
  cName: { flexBasis: 160, flexGrow: 1.4, flexShrink: 1, minWidth: 0, textAlign: 'left' },
  cPrice: { alignItems: 'flex-end', flexBasis: 90, flexGrow: 1, flexShrink: 1, minWidth: 0 },
  cAction: { alignItems: 'flex-end', width: 112 },
  nameCell: { gap: 2 },
  hidden: { display: 'none' },
  nameNarrow: { flexBasis: '100%' },
  priceNarrow: { alignItems: 'flex-start', flexBasis: 70 },
  actionNarrow: { alignItems: 'flex-start', width: '100%' },
  variety: { color: color.textPrimary, fontSize: 16, fontWeight: '700' },
  varietyActive: { textDecorationLine: 'underline' },
  quoteMeta: { color: color.textSecondary, fontSize: 13 },
  history: { justifyContent: 'center', minHeight: 48, paddingHorizontal: 4 },
  historyText: { color: color.brand, fontSize: 15, fontWeight: '700' },
  historyTextActive: { color: color.textPrimary },
  priceValue: { ...figure, color: color.textPrimary, fontSize: 17, fontWeight: '700' },
  differenceValue: { color: color.success },
  differenceNegative: { color: color.danger },
  panel: { gap: 8 },
  panelTitle: { color: color.textPrimary, fontSize: 18, fontWeight: '700' },
  chart: { alignItems: 'flex-end', borderBottomColor: rule.strong, borderBottomWidth: rule.width, flexDirection: 'row', gap: 8, height: 170, paddingBottom: 4 },
  week: { alignItems: 'center', flex: 1, gap: 4, height: '100%', maxWidth: 64 },
  weekValue: { ...figure, color: color.textSecondary, fontSize: 11, fontWeight: '600' },
  weekTrack: { flex: 1, justifyContent: 'flex-end', width: '60%' },
  weekBar: { backgroundColor: '#B9C9BC', width: '100%' },
  weekBarLast: { backgroundColor: color.brand },
  weekLabel: { ...figure, color: color.textSecondary, fontSize: 12, fontWeight: '600' },
  opportunity: { borderTopColor: rule.color, borderTopWidth: rule.width, gap: 4, paddingTop: 14 },
  opportunityLabel: { color: color.textSecondary, fontSize: 14, fontWeight: '600' },
  opportunityTitle: { ...figure, color: color.textPrimary, fontSize: 20, fontWeight: '700' },
  opportunityText: { color: color.textSecondary, fontSize: 14, lineHeight: 20 },
});
