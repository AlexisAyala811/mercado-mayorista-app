import {WebPdfDocument} from './web-pdf-document';
import { Modal, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/components/text';

import { AppButton } from '@/ui/components';
import { color, radius, rule, spacing, typography } from '@/ui/tokens';

// `onShare` adds «Compartir» beside «Cerrar»: the ticket is seen first and
// shared from its preview (spec 031, RQ-31-09).
type Props = { onClose: () => void; title: string; uri: string | null; filename?: string; documentKind?: 'comprobante' | 'reporte'; onShare?: () => void };

export function ReceiptPreview({ onClose, onShare, title, uri, filename = 'comprobante.pdf', documentKind = 'comprobante' }: Props) {
  return <Modal animationType="fade" onRequestClose={onClose} visible={Boolean(uri)}><View style={styles.screen}><View style={styles.header}><Text accessibilityRole="header" style={styles.title}>{title}</Text><View style={styles.actions}>{onShare && uri ? <AppButton label="Compartir" onPress={onShare} /> : null}<AppButton appearance="stitch-action" label="Cerrar" onPress={onClose} tone="secondary" /></View></View>{uri ? <><a href={uri} download={filename} style={{color:color.textOnBrand,backgroundColor:color.brand,borderRadius:radius.md,padding:spacing.md,minHeight:52,boxSizing:'border-box',display:'flex',alignItems:'center',justifyContent:'center',fontFamily:'system-ui, sans-serif',textAlign:'center',fontSize:typography.bodySmall.fontSize,fontWeight:'700',textDecoration:'none'}}>Descargar PDF</a><WebPdfDocument key={uri} uri={uri} documentKind={documentKind}/></> : null}</View></Modal>;
}

const styles = StyleSheet.create({ screen: { backgroundColor: color.surface, flex: 1, gap: spacing.md, padding: spacing.md }, header: { alignItems: 'center', borderBottomColor: rule.color, borderBottomWidth: rule.width, flexDirection: 'row', gap: spacing.md, justifyContent: 'space-between', paddingBottom: spacing.md }, actions: { alignItems: 'center', flexDirection: 'row', gap: spacing.sm }, title: { color: color.textPrimary, ...typography.body, fontWeight: '700',flex:1,minWidth:0 } });
