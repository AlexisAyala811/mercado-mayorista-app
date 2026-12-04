import { useLocalSearchParams, useRouter, type Href } from 'expo-router';

import { BuyerStatementScreen } from '@/features/accounts/screens/buyer-statement-screen';
import { WholesalerRoute } from '@/features/auth/authorization/wholesaler-route';
import { AppScreen, EmptyState, ScreenHeader } from '@/ui/components';

// Spec 009 (T942): only the Wholesaler opens a buyer's statement. «Atrás» of
// the bottom bar (spec 011, RQ-ST02) returns to Cobranzas.
export default function BuyerStatementRoute() {
  const router = useRouter();
  const { buyerId } = useLocalSearchParams<{ buyerId?: string | string[] }>();
  const id = Array.isArray(buyerId) ? buyerId[0] : buyerId;
  // Spec 031 (RQ-31-09): without a buyer the screen said nothing; now it
  // explains why and goes back to Cobranzas.
  return <WholesalerRoute>{id ? <BuyerStatementScreen key={id} buyerId={id} /> : (
    <AppScreen>
      <ScreenHeader eyebrow="Venta · cobranzas" title="Estado de cuenta" />
      <EmptyState actionLabel="Ir a Cobranzas" message="Elige un comprador en Cobranzas y abre su estado de cuenta desde su detalle." onAction={() => router.replace('/collections' as Href)} title="Sin comprador elegido" />
    </AppScreen>
  )}</WholesalerRoute>;
}
