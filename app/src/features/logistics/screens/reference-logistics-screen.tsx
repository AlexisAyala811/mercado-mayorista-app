import { useState, type ReactNode } from 'react';
import { SymbolView } from '@/ui/components/symbol';
import { Pressable, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import { appFontFamily, Text } from '@/ui/components/text';
import type { Carrier, LogisticsVehicle } from '@/services/api/operations-api';
import { AppButton, AppScreen, EmptyState } from '@/ui/components';
import { AppHeader } from '@/ui/navigation/app-header';
import { band, color, rule, spacing } from '@/ui/tokens';
import { logisticsRecords, type LogisticsRecord } from '../logistics-records';

type Props = {
  carriers: Carrier[];
  vehicles: LogisticsVehicle[];
  search: string;
  onSearchChange: (value: string) => void;
  canEdit: boolean;
  blocked: boolean;
  loading: boolean;
  unavailable: boolean;
  feedback: ReactNode;
  editor: ReactNode;
  onNew: () => void;
  onEditCarrier: (carrier: Carrier) => void;
  onEditVehicle: (vehicle: LogisticsVehicle) => void;
};

type Filter = 'all' | 'vehicle' | 'carrier';

// MAÑAY Carros (spec 011, T1141, CL-ST35), redrawn by spec 031 (RQ-31-01,
// RQ-31-03, RQ-31-06, RQ-31-07): one table row per carrier or vehicle, the
// filter as text tabs and a single «+ Registrar carro» button (no floating
// button). «Ver ›» opens the editor below. The commands stay in LogisticsScreen.
export function ReferenceLogisticsScreen(props: Props) {
  const narrow = useWindowDimensions().width < 600;
  const [editorOpen, setEditorOpen] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');
  const all = logisticsRecords(props.carriers, props.vehicles, props.search);
  const withVehicle = all.filter((row) => row.vehicle).length;
  const counts: Record<Filter, number> = { all: all.length, carrier: all.length - withVehicle, vehicle: withVehicle };
  const visible = filter === 'all' ? all : all.filter((row) => (filter === 'vehicle') === Boolean(row.vehicle));
  const disabled = props.blocked || props.loading;
  const canCreate = !disabled && props.canEdit && !props.unavailable;
  function open(row: LogisticsRecord) { setEditorOpen(true); if (row.vehicle) props.onEditVehicle(row.vehicle); else if (row.carrier) props.onEditCarrier(row.carrier); }
  const chips: [Filter, string, string][] = [['all', 'Todos los Carros', 'Todos'], ['vehicle', 'Con vehículo', 'Con vehículo'], ['carrier', 'Solo transportista', 'Solo transportista']];

  return <View style={styles.root}>
    <AppScreen contentContainerStyle={styles.screen} testID="reference-logistics-screen">
      <AppHeader eyebrow="Compra" title="Carros" />
      <View style={styles.searchRow}>
        <View style={styles.searchBox}>
          <TextInput accessibilityLabel="Buscar transportista o vehículo" autoCorrect={false} onChangeText={props.onSearchChange} placeholder="Buscar por placa, chofer o teléfono…" placeholderTextColor="#64748B" style={styles.searchInput} value={props.search} />
          <SymbolView fallback={null} name={{ android: 'search', ios: 'magnifyingglass', web: 'search' }} size={22} tintColor="#475569" />
        </View>
        {props.canEdit ? <Pressable accessibilityLabel="Nuevo transportista o vehículo" accessibilityRole="button" disabled={!canCreate} onPress={() => { setEditorOpen(true); props.onNew(); }} style={({ pressed }) => [styles.register, (!canCreate || pressed) && styles.dimmed]} testID="logistics-new">
          <Text style={styles.registerText}>+ Registrar carro</Text>
        </Pressable> : null}
      </View>
      {!props.unavailable ? <View accessibilityRole="radiogroup" style={styles.filters}>
        {chips.map(([id, label, short]) => {
          const checked = filter === id;
          return <Pressable accessibilityLabel={`${label} (${counts[id]})`} accessibilityRole="radio" accessibilityState={{ checked }} key={id} onPress={() => setFilter(id)} style={[styles.tab, checked && styles.tabOn]}>
            <Text style={[styles.tabText, checked && styles.tabTextOn]}>{`${short} (${counts[id]})`}</Text>
          </Pressable>;
        })}
      </View> : null}
      {props.feedback}
      {!props.unavailable && visible.length === 0 ? <EmptyState title={props.carriers.length || props.vehicles.length ? 'Sin coincidencias' : 'Sin carros registrados'} message={props.carriers.length || props.vehicles.length ? 'Prueba otro nombre, teléfono o placa, o cambia el filtro.' : 'Registra un transportista o vehículo con «+ Registrar carro».'} /> : null}
      {!props.unavailable && visible.length ? <View>
        {narrow ? null : <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.row, styles.head]}>
          <Text style={[styles.th, styles.cPlate]}>Placa</Text>
          <Text style={[styles.th, styles.cVehicle]}>Vehículo</Text>
          <Text style={[styles.th, styles.cCarrier]}>Transportista</Text>
          <Text style={[styles.th, styles.cPhone]}>Celular</Text>
          <Text style={[styles.th, styles.cAction]}> </Text>
        </View>}
        {visible.map((row, index) => {
          const primary = row.vehicle ? `vehículo ${row.vehicle.plate}` : `transportista ${row.name}`;
          const carrierName = <Text numberOfLines={1} style={[styles.cell, styles.strong]}>{row.name}</Text>;
          const view = props.canEdit ? <Pressable accessibilityLabel={`Ver registro de ${primary}`} accessibilityRole="button" disabled={disabled} onPress={() => open(row)} style={({ pressed }) => [styles.cAction, styles.view, (disabled || pressed) && styles.dimmed]}>
            <Text style={styles.viewText}>Ver ›</Text>
          </Pressable> : <View style={styles.cAction} />;
          // Spec 031 (T3116): on a phone the row reads in two lines (plate and
          // vehicle, then carrier and phone) instead of squeezed columns.
          if (narrow) return <View key={row.key} style={[styles.row, index % 2 === 1 && styles.rowBand]}>
            <View style={styles.stacked}>
              <Text numberOfLines={1} style={styles.cell}><Text style={styles.plate}>{row.vehicle?.plate ?? 'Sin vehículo'}</Text>{row.vehicle ? `  ${row.vehicle.description || 'Sin descripción'}` : ''}</Text>
              <Text numberOfLines={1} style={[styles.cell, styles.phone]}><Text style={[styles.strong, styles.carrierInk]}>{row.name}</Text>{` · ${row.phone ?? 'Sin celular'}`}</Text>
            </View>
            {view}
          </View>;
          return <View key={row.key} style={[styles.row, index % 2 === 1 && styles.rowBand]}>
            <Text style={[styles.plate, styles.cPlate]}>{row.vehicle?.plate ?? '—'}</Text>
            <Text numberOfLines={1} style={[styles.cell, styles.cVehicle]}>{row.vehicle ? (row.vehicle.description || 'Sin descripción') : 'Sin vehículo'}</Text>
            {props.canEdit && row.vehicle && row.carrier
              ? <Pressable accessibilityRole="button" accessibilityLabel={`Editar transportista ${row.name} para ${row.vehicle.plate}`} accessibilityHint="Abre el formulario del transportista. La placa se edita por separado." disabled={disabled} onPress={() => { setEditorOpen(true); props.onEditCarrier(row.carrier!); }} style={({ pressed }) => [styles.cCarrier, pressed && styles.dimmed]}>{carrierName}</Pressable>
              : <View style={styles.cCarrier}>{carrierName}</View>}
            <Text style={[styles.cell, styles.phone, styles.cPhone]}>{row.phone ?? 'Sin celular'}</Text>
            {view}
          </View>;
        })}
      </View> : null}
      {props.editor && editorOpen ? <View nativeID="logistics-editor" style={styles.editor}>
        {props.editor}
        <View style={styles.start}><AppButton appearance="stitch-action" label="Cerrar formulario" accessibilityLabel="Cerrar el formulario de logística" tone="secondary" onPress={() => setEditorOpen(false)} /></View>
      </View> : null}
    </AppScreen>
  </View>;
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  screen: { gap: spacing.md },
  start: { alignSelf: 'flex-start' },
  searchRow: { alignItems: 'center', flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  searchBox: { alignItems: 'center', backgroundColor: color.surfaceRaised, borderColor: '#CBD5E1', borderRadius: 8, borderWidth: 1, flex: 1, flexBasis: 240, flexDirection: 'row', gap: 8, maxWidth: 560, minHeight: 48, paddingHorizontal: 16 },
  searchInput: { color: '#0F172A', flex: 1, fontFamily: appFontFamily, fontSize: 15, fontWeight: '500', minHeight: 48 },
  register: { alignItems: 'center', backgroundColor: color.brand, borderRadius: 8, justifyContent: 'center', marginLeft: 'auto', minHeight: 48, paddingHorizontal: 20 },
  registerText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 20 },
  tab: { borderBottomColor: 'transparent', borderBottomWidth: 3, justifyContent: 'center', minHeight: 48, paddingHorizontal: 4 },
  tabOn: { borderBottomColor: color.vividLine },
  tabText: { color: color.textSecondary, fontSize: 15, fontWeight: '600' },
  tabTextOn: { color: color.textPrimary, fontWeight: '700' },
  head: { borderBottomColor: rule.strong, minHeight: 36 },
  th: { color: color.textSecondary, fontSize: 13, fontWeight: '700' },
  row: { alignItems: 'center', borderBottomColor: rule.color, borderBottomWidth: rule.width, flexDirection: 'row', gap: 16, minHeight: 56, paddingHorizontal: 8, paddingVertical: 4 },
  rowBand: { backgroundColor: band },
  stacked: { flex: 1, gap: 2, minWidth: 0 },
  carrierInk: { color: color.textPrimary },
  cPlate: { width: 110 },
  cVehicle: { flex: 1.3, minWidth: 0 },
  cCarrier: { flex: 1.3, minWidth: 0 },
  cPhone: { width: 130 },
  cAction: { alignItems: 'flex-end', width: 72 },
  cell: { color: color.textPrimary, fontSize: 15 },
  strong: { fontWeight: '700' },
  plate: { color: color.textPrimary, fontFamily: 'monospace', fontSize: 15, fontWeight: '700' },
  phone: { color: color.textSecondary, fontVariant: ['tabular-nums'] },
  view: { justifyContent: 'center', minHeight: 48 },
  viewText: { color: color.brand, fontSize: 15, fontWeight: '700' },
  editor: { gap: spacing.lg },
  dimmed: { opacity: 0.5 },
});
