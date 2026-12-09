import { SymbolView } from '@/ui/components/symbol';
import type { AndroidSymbol } from 'expo-symbols';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/ui/components/text';

import type { ConfirmationSummary } from '@/domain/shared/confirmation-summary';
import { useSession } from '@/features/auth/session/session-provider';
import { shareReceipt, type ReceiptKind } from '@/services/receipts/receipt-sharing';
import { FeedbackState } from '@/ui/components';
import { accent, color } from '@/ui/tokens';

type Props = {
  title: string;
  party: string;
  summary: ConfirmationSummary;
  receipt: { kind: ReceiptKind; id: string } | null;
  newLabel: string;
  onNew: () => void;
  // «Nota de venta» or «Liquidación de compra» on the inner box.
  documentLabel?: string;
};

// Spec 011 (RQ-ST04, CL-ST18): the Stitch «Guardado exitosamente» card: the
// confirmed operation with its document, its facts, the charges line and the
// actions. Every send button opens the system share sheet with the PDF, where
// WhatsApp, the mail app or the printer are chosen. Spec 030 (H05, H07): one
// share button instead of four that did the same, the party only once and the
// document number in small grey text after the document name.
export function ConfirmationCard({ documentLabel = 'Comprobante', title, party, summary, receipt, newLabel, onNew }: Props) {
  const { session } = useSession();
  const [sharing, setSharing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  async function share() {
    if (!receipt || !session || sharing) return;
    setSharing(true);
    setError(null);
    try {
      await shareReceipt(receipt.kind, receipt.id, session.accessToken, () => mounted.current);
    } catch (cause) {
      if (mounted.current) setError(cause instanceof Error ? cause.message : 'No se pudo compartir el comprobante.');
    } finally {
      if (mounted.current) setSharing(false);
    }
  }
  const disabled = !receipt || sharing;
  return (
    <View accessibilityLabel={`${title}. ${party}. ${summary.totalLabel}: ${summary.total}`} style={styles.card} testID="confirmation-card">
      <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.check}>
        <SymbolView fallback={null} name={{ android: 'check_circle', ios: 'checkmark.circle.fill', web: 'check_circle' }} size={36} tintColor={accent.emerald.ink} />
      </View>
      <Text accessibilityRole="header" style={styles.title}>Guardado exitosamente</Text>
      <Text style={styles.lead}>{title} para {party} quedó registrada y archivada en el servidor.</Text>

      <View style={styles.box}>
        <View style={styles.boxHead}>
          <View style={styles.boxTitle}>
            <SymbolView fallback={null} name={{ android: 'description', ios: 'doc.text', web: 'description' }} size={16} tintColor="#475569" />
            <Text numberOfLines={1} style={styles.document}>{documentLabel}</Text>
            {receipt ? <Text numberOfLines={1} style={styles.reference}>{`N.° ${receipt.id.slice(0, 8).toUpperCase()}`}</Text> : null}
          </View>
        </View>
        <View style={styles.facts}>
          {summary.facts.map((fact) => (
            <View key={fact.label} style={styles.fact}>
              <Text style={styles.label}>{fact.label}</Text>
              <Text style={styles.value}>{fact.value}</Text>
            </View>
          ))}
          <View style={[styles.fact, styles.total]}>
            <Text style={[styles.label, styles.totalLabel]}>{summary.totalLabel}</Text>
            <Text style={styles.totalValue}>{summary.total}</Text>
          </View>
        </View>
        {summary.notes?.length ? (
          <View style={styles.notes}>
            {summary.notes.map((note) => (
              <Text key={note.label} style={styles.note}><Text style={styles.noteLabel}>{note.label}: </Text>{note.value}</Text>
            ))}
          </View>
        ) : null}
      </View>

      {error ? <FeedbackState title="No se pudo compartir" message={error} tone="error" /> : null}
      <View style={styles.actions}>
        <Action disabled={disabled} icon="share" label={sharing ? 'Preparando comprobante…' : 'Compartir comprobante'} onPress={() => void share()} primary />
        <Action icon="add" label={newLabel} onPress={onNew} />
      </View>
      <Text style={styles.help}>Desde «Compartir comprobante» eliges WhatsApp, correo o la impresora.</Text>
    </View>
  );
}

function Action({ disabled, icon, label, onPress, primary = false }: { disabled?: boolean; icon: AndroidSymbol; label: string; onPress: () => void; primary?: boolean }) {
  return (
    <Pressable accessibilityLabel={label} accessibilityRole="button" disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.action, primary ? styles.actionPrimary : styles.actionSecondary, (pressed || disabled) && styles.dimmed]}>
      <SymbolView fallback={null} name={{ android: icon, ios: 'square.and.arrow.up', web: icon }} size={20} tintColor={primary ? color.textOnBrand : '#334155'} />
      <Text style={[styles.actionText, primary && styles.actionTextPrimary]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', alignSelf: 'center', backgroundColor: color.surfaceRaised, borderColor: '#EEF2FF', borderRadius: 24, borderWidth: 1, boxShadow: '0px 10px 30px rgba(15,23,42,0.08)', gap: 8, maxWidth: 840, paddingHorizontal: 40, paddingVertical: 20, width: '100%' },
  check: { alignItems: 'center', backgroundColor: accent.emerald.tint, borderRadius: 999, height: 56, justifyContent: 'center', width: 56 },
  title: { color: '#0F172A', fontSize: 28, fontWeight: '800', letterSpacing: -0.4, textAlign: 'center' },
  lead: { color: '#475569', fontSize: 15, lineHeight: 22, maxWidth: 460, textAlign: 'center' },
  box: { alignSelf: 'stretch', backgroundColor: 'rgba(248,250,252,0.8)', borderColor: '#E2E8F0', borderRadius: 16, borderWidth: 1, gap: 10, marginTop: 4, padding: 16 },
  boxHead: { alignItems: 'center', borderBottomColor: '#E2E8F0', borderBottomWidth: 1, flexDirection: 'row', gap: 8, justifyContent: 'space-between', paddingBottom: 12 },
  boxTitle: { alignItems: 'center', flexDirection: 'row', flexShrink: 1, gap: 6 },
  document: { color: '#334155', flexShrink: 1, fontSize: 14, fontWeight: '700' },
  reference: { color: '#556275', flexShrink: 1, fontSize: 12 },
  facts: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  fact: { backgroundColor: color.surfaceRaised, borderColor: '#EEF2FF', borderRadius: 12, borderWidth: 1, boxShadow: '0px 1px 2px rgba(15,23,42,0.05)', flexBasis: 150, flexGrow: 1, gap: 6, padding: 12 },
  label: { color: '#556275', fontSize: 12, fontWeight: '500' },
  value: { color: '#0F172A', fontSize: 15, fontWeight: '700', lineHeight: 20 },
  total: { backgroundColor: accent.emerald.tint, borderColor: accent.emerald.line },
  totalLabel: { color: accent.emerald.pillInk, fontWeight: '700' },
  totalValue: { color: accent.emerald.pillInk, fontSize: 18, fontWeight: '800' },
  notes: { borderTopColor: '#E2E8F0', borderTopWidth: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 16, paddingTop: 10 },
  note: { color: '#556275', fontSize: 12 },
  noteLabel: { color: '#475569', fontWeight: '700' },
  actions: { flexShrink: 1, maxWidth: '100%', alignSelf: 'stretch', flexDirection: 'row', flexWrap: 'wrap', gap: 16, justifyContent: 'center', marginTop: 8 },
  action: { alignItems: 'center', borderRadius: 12, flexBasis: 240, flexDirection: 'row', flexGrow: 1, gap: 10, justifyContent: 'center', maxWidth: 270, minHeight: 52, paddingHorizontal: 20 },
  actionPrimary: { backgroundColor: color.brand, boxShadow: '0px 4px 6px rgba(15,23,42,0.18)' },
  actionSecondary: { backgroundColor: color.surfaceRaised, borderColor: '#CBD5E1', borderWidth: 2 },
  actionText: { color: '#1E293B', fontSize: 16, fontWeight: '600' },
  actionTextPrimary: { color: color.textOnBrand, fontWeight: '700' },
  help: { color: '#556275', fontSize: 12, textAlign: 'center' },
  dimmed: { opacity: 0.5 },
});
