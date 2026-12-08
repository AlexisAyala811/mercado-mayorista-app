import { PurchaseFlowScreen } from '@/features/reception/screens/purchase-flow-screen';
import { PurchaseVisualTheme } from '@/ui/visual-theme';
import { useLocalSearchParams } from 'expo-router';

export default function PurchaseFlowRoute() {
  // ?nueva= starts a new purchase after a confirmed one (spec 011, RQ-ST04).
  // ?editar= opens the saved purchase to correct it (spec 031, CL-31-24).
  const { receptionId, nueva, editar } = useLocalSearchParams<{ receptionId?: string | string[]; nueva?: string | string[]; editar?: string | string[] }>();
  const id = Array.isArray(receptionId) ? receptionId[0] : receptionId;
  const edit = Array.isArray(editar) ? editar[0] : editar;
  const fresh = Array.isArray(nueva) ? nueva[0] : nueva;
  return <PurchaseVisualTheme><PurchaseFlowScreen key={edit ? `edit-${edit}` : id ?? `new-${fresh ?? ''}`} initialReceptionId={edit ? undefined : id} editReceptionId={edit} /></PurchaseVisualTheme>;
}
