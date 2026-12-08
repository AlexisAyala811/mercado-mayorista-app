import {useState} from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from '@/ui/components/text';
import type {AnalyticsPoint} from '@/domain/analytics/analytics';
import {AppButton} from '@/ui/components';
import {color,spacing,typography} from '@/ui/tokens';
import { formatCivilDate } from '@/domain/shared/date';

export function PointSources({point}:{point:AnalyticsPoint}) {
  const [expanded,setExpanded]=useState(false);
  const context=`${point.operationType==='purchase'?'compras':'ventas'} de ${point.varietyName}, semana ${formatCivilDate(point.weekStart)}`;
  return <View style={styles.section}>
    <AppButton appearance="stitch-action" label={expanded?'Ocultar referencias':'Ver referencias del análisis'}
      accessibilityLabel={`${expanded?'Ocultar':'Ver'} referencias de ${context}`}
      accessibilityState={{expanded}} tone="secondary" onPress={()=>setExpanded(value=>!value)}/>
    {expanded?<>
      {/* Spec 011 (CL-FM14): returns are not shown in the app; historical compensations stay in the server. */}
      <Text style={styles.meta}>Operaciones que se sumaron para este resultado.</Text>
      <ReferencePage title="Operaciones incluidas" ids={point.operationIds} context={context}/>
    </>:null}
  </View>;
}

function ReferencePage({title,ids,context}:{title:string;ids:readonly string[];context:string}) {
  const [offset,setOffset]=useState(0);
  const pageSize=20;
  const currentOffset=Math.min(offset,Math.max(0,Math.ceil(ids.length/pageSize)-1)*pageSize);
  const end=Math.min(currentOffset+pageSize,ids.length);
  return <View style={styles.section}>
    <Text accessibilityRole="header" style={styles.title}>{title} ({ids.length})</Text>
    {!ids.length?<Text style={styles.meta}>Sin referencias de este tipo en la respuesta.</Text>:<>
      <Text accessibilityLiveRegion="polite" style={styles.meta}>{currentOffset+1}–{end} de {ids.length}</Text>
      {/* Spec 031 (RQ-31-08): a short reference, never the full internal id. */}
      <View style={styles.refs}>{ids.slice(currentOffset,end).map(id=><Text key={id} selectable style={styles.ref}>{`Ref. #${id.slice(0,8).toUpperCase()}`}</Text>)}</View>
      {ids.length>pageSize?<View style={styles.actions}>
        <AppButton appearance="stitch-action" label="Referencias anteriores" accessibilityLabel={`${title}: referencias anteriores de ${context}`} disabled={currentOffset===0} tone="secondary" onPress={()=>setOffset(Math.max(0,currentOffset-pageSize))}/>
        <AppButton appearance="stitch-action" label="Referencias siguientes" accessibilityLabel={`${title}: referencias siguientes de ${context}`} disabled={end===ids.length} tone="secondary" onPress={()=>setOffset(currentOffset+pageSize)}/>
      </View>:null}
    </>}
  </View>;
}

const styles=StyleSheet.create({
  section:{gap:spacing.sm},
  title:{color:color.textPrimary,...typography.body,fontWeight:'700'},
  meta:{color:color.textSecondary,...typography.bodySmall},
  actions:{flexDirection:'row',flexWrap:'wrap',gap:spacing.sm},
  refs:{flexDirection:'row',flexWrap:'wrap',columnGap:spacing.lg,rowGap:4},
  ref:{color:color.textSecondary,...typography.bodySmall,fontVariant:['tabular-nums']},
});
