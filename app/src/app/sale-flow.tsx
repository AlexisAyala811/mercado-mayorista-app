import { useLocalSearchParams } from 'expo-router';

import { SaleFlowScreen } from '@/features/sales/screens/sale-flow-screen';

// ?nueva= starts a new sale after a confirmed one (spec 011, RQ-ST04).
// ?editar= opens a saved sale in Anote to correct it (spec 031, CL-31-24).
export default function SaleFlowRoute() {
  const { editar, nueva } = useLocalSearchParams<{ editar?: string | string[]; nueva?: string | string[] }>();
  const fresh = Array.isArray(nueva) ? nueva[0] : nueva;
  const editSaleId = Array.isArray(editar) ? editar[0] : editar;
  return <SaleFlowScreen editSaleId={editSaleId} key={fresh ?? editSaleId ?? 'new'} />;
}
