import { useState } from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/components/text';
import Pdf from 'react-native-pdf';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppButton, FeedbackState, LoadingState } from '@/ui/components';
import { color, rule, spacing, typography } from '@/ui/tokens';

// `onShare` adds «Compartir» beside «Cerrar»: the ticket is seen first and
// shared from its preview (spec 031, RQ-31-09).
type Props = { onClose: () => void; title: string; uri: string | null; filename?: string; documentKind?: 'comprobante' | 'reporte'; onShare?: () => void };

export function ReceiptPreview({ onClose, onShare, title, uri, documentKind = 'comprobante' }: Props) {
  return (
    <Modal animationType="slide" onRequestClose={onClose} visible={Boolean(uri)}>
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}><View style={styles.copy}><Text accessibilityRole="header" style={styles.title}>{title}</Text><Text style={styles.help}>Pellizca para ampliar y desplázate por las páginas.</Text></View><View style={styles.actions}>{onShare && uri ? <AppButton label="Compartir" onPress={onShare} /> : null}<AppButton appearance="stitch-action" label="Cerrar" onPress={onClose} tone="secondary" /></View></View>
        {uri ? <PdfDocument key={uri} uri={uri} documentKind={documentKind} /> : <FeedbackState title="Sin documento" message={`Selecciona un ${documentKind} para previsualizarlo.`} tone="neutral" />}
      </SafeAreaView>
    </Modal>
  );
}

function PdfDocument({ uri, documentKind }: { uri: string; documentKind: 'comprobante' | 'reporte' }) {
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  function retry() {
    setFailed(false);
    setAttempt((current) => current + 1);
  }

  if (failed) return <FeedbackState actionLabel="Reintentar" onAction={retry} title={`No se pudo leer el ${documentKind}`} message="Reintenta la lectura. Si el problema continúa, cierra el documento y vuelve a abrir su vista previa para descargarlo nuevamente." tone="error" />;
  return <Pdf key={attempt} enablePaging={false} onError={() => setFailed(true)} renderActivityIndicator={() => <LoadingState label={`Abriendo ${documentKind}`} />} source={{ uri }} style={styles.pdf} trustAllCerts={false} />;
}

const styles = StyleSheet.create({
  screen: { backgroundColor: color.surface, flex: 1, gap: spacing.md, padding: spacing.md },
  header: { alignItems: 'center', borderBottomColor: rule.color, borderBottomWidth: rule.width, flexDirection: 'row', gap: spacing.md, paddingBottom: spacing.md },
  actions: { alignItems: 'center', flexDirection: 'row', gap: spacing.sm },
  copy: { flex: 1 }, title: { color: color.textPrimary, ...typography.body, fontWeight: '700' }, help: { color: color.textSecondary, ...typography.bodySmall }, pdf: { flex: 1, width: '100%' },
});
