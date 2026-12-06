import {ApiError} from '@/services/api/api-client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { Text } from '@/ui/components/text';

import { formatMoney, type Page } from '@/domain/reception/reception';
import type {ReceiptHistoryRow,ReceiptHistoryKind} from '@/domain/receipts/receipt';
import { useSession } from '@/features/auth/session/session-provider';
import { ReceiptPreview } from '@/features/receipts/components/receipt-preview';
import {listReceiptHistory} from '@/services/api/receipts-api';
import { downloadReceipt, shareReceipt,releaseReceiptUri } from '@/services/receipts/receipt-sharing';
import { AppButton, AppCard, AppScreen, EmptyState, FeedbackState, LoadingState, ScreenHeader } from '@/ui/components';
import { band, color, figureFontFamily, rule, spacing, typography } from '@/ui/tokens';
import { formatCivilDate } from '@/domain/shared/date';


type ReceiptKind=ReceiptHistoryKind;

export function ReceiptsScreen(){
  const {session}=useSession();return session?<ReceiptsWorkspace key={session.accessToken}/>:null;
}
function ReceiptsWorkspace() {
  const { session,invalidateSession } = useSession();
  const active=useRef(true);const request=useRef(0);const processing=useRef(false);const previewUri=useRef<string|null>(null);
  const {width}=useWindowDimensions();
  const token = session?.accessToken ?? '';
  const [sales, setSales] = useState<Page<ReceiptHistoryRow>|null>(null);
  const [purchases, setPurchases] = useState<Page<ReceiptHistoryRow>|null>(null);
  const [saleOffset,setSaleOffset]=useState(0);const [purchaseOffset,setPurchaseOffset]=useState(0);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ title: string; uri: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [historyError,setHistoryError]=useState<string|null>(null);
  const [failedAction,setFailedAction]=useState<{kind:ReceiptKind;id:string;title:string;mode:'preview'|'share'}|null>(null);

  const fetchHistory=useCallback(async()=>{
    const [sales,purchases]=await Promise.all([listReceiptHistory(token,'sales',saleOffset),listReceiptHistory(token,'purchases',purchaseOffset)]);
    return {sales,purchases};
  },[token,saleOffset,purchaseOffset]);

  useEffect(()=>{active.current=true;return()=>{active.current=false;if(previewUri.current)releaseReceiptUri(previewUri.current);};},[]);
  const read=useCallback(async()=>{
    const generation=++request.current;
    try{const value=await fetchHistory();if(active.current&&generation===request.current){setSales(value.sales);setPurchases(value.purchases);setHistoryError(null);}}
    catch(cause){if(active.current&&generation===request.current){if(cause instanceof ApiError&&cause.status===401){setHistoryError('La sesión venció. Inicia sesión nuevamente.');void invalidateSession();}else setHistoryError(cause instanceof Error?cause.message:'No se pudo cargar el historial.');}}
    finally{if(active.current&&generation===request.current)setLoading(false);}
  },[fetchHistory,invalidateSession]);
  useEffect(()=>{void Promise.resolve().then(()=>{if(active.current)void read();});},[read]);
  function load(){setLoading(true);setHistoryError(null);void read();}
  function changePage(kind:ReceiptKind,next:number){
    if(processing.current||next===(kind==='sales'?saleOffset:purchaseOffset))return;
    request.current++;setLoading(true);setHistoryError(null);setError(null);setFailedAction(null);setSales(null);setPurchases(null);
    if(kind==='sales')setSaleOffset(next);else setPurchaseOffset(next);
  }
  function closePreview(){if(previewUri.current)releaseReceiptUri(previewUri.current);previewUri.current=null;setPreview(null);}
  async function documentAction(kind:ReceiptKind,id:string,title:string,mode:'preview'|'share'){
    if(processing.current)return;processing.current=true;setWorking(`${mode}-${id}`);setError(null);setFailedAction(null);
    try{
      if(mode==='share')await shareReceipt(kind,id,token,()=>active.current);
      else{
        const file=await downloadReceipt(kind,id,token);
        if(!active.current){releaseReceiptUri(file.uri);return;}
        if(previewUri.current)releaseReceiptUri(previewUri.current);
        previewUri.current=file.uri;setPreview({title,uri:file.uri});
      }
    }catch(cause){if(active.current){if(cause instanceof ApiError&&cause.status===401)void invalidateSession();else{setError(cause instanceof Error?cause.message:'No se pudo abrir el comprobante.');setFailedAction({kind,id,title,mode});}}}
    finally{processing.current=false;if(active.current)setWorking(null);}
  }
  const openPreview=(kind:ReceiptKind,id:string,title:string)=>documentAction(kind,id,title,'preview');
  const share=(kind:ReceiptKind,id:string)=>documentAction(kind,id,'Comprobante','share');

  function historyCard(kind:ReceiptKind,page:Page<ReceiptHistoryRow>|null,offset:number){
    if(!page)return null;
    const heading=kind==='purchases'?'Compras':'Ventas';
    // Spec 031 (RQ-31-01, RQ-31-03, RQ-31-08): one row per receipt with the
    // amount in its column, the actions as text and no internal reference.
    return <AppCard title={heading} description={`${page.total} ${page.total===1?'operación':'operaciones'} · página ${Math.floor(offset/20)+1}`}>
      {page.items.length?<View>{page.items.map((item,index)=>{
        const title=`${kind==='purchases'?'Compra':'Venta'} ${formatCivilDate(item.occurredOn)}`;const available=item.state==='confirmed';
        return <View key={item.id} style={[styles.row,index%2===1&&styles.rowBand,width<760&&styles.rowPhone]}>
          <Text style={[styles.date,width>=760&&styles.cDate]}>{formatCivilDate(item.occurredOn)}</Text>
          <View style={[styles.copy,width<760&&styles.copyPhone]}><Text style={styles.title}>{item.counterpartyName??(kind==='purchases'?'Proveedor sin nombre':'Comprador sin nombre')}</Text>{available?null:<Text style={styles.voided}>Comprobante anulado</Text>}</View>
          <Text style={[styles.amount,width>=760&&styles.cAmount]}>{formatMoney(item.amountCents)}</Text>
          <View style={styles.actions}><AppButton appearance="stitch-action" accessibilityLabel={`Ver comprobante: ${title}`} disabled={Boolean(working)||!available} displayLabel={working===`preview-${item.id}`?'Abriendo…':'Ver ›'} label="Vista previa" onPress={()=>void openPreview(kind,item.id,title)} tone="secondary"/><AppButton appearance="stitch-action" disabled={Boolean(working)||!available} label={working===`share-${item.id}`?'Preparando…':'Compartir'} onPress={()=>void share(kind,item.id)} tone="secondary"/></View>
        </View>;
      })}</View>:<EmptyState title={offset?`Sin ${heading.toLocaleLowerCase()} en esta página`:`Sin ${heading.toLocaleLowerCase()}`} message="No hay operaciones para mostrar en esta página."/>}
      <View style={styles.pager}>
        <AppButton appearance="stitch-action" displayLabel="‹ Anteriores" label={`${heading} anteriores`} tone="secondary" disabled={Boolean(working)||offset===0} onPress={()=>changePage(kind,Math.max(0,offset-20))}/>
        <AppButton appearance="stitch-action" displayLabel="Siguientes ›" label={`${heading} siguientes`} tone="secondary" disabled={Boolean(working)||offset+page.items.length>=page.total} onPress={()=>changePage(kind,offset+20)}/>
      </View>
    </AppCard>;
  }

  if (!session) return null;
  if (loading) return <AppScreen contentContainerStyle={styles.center} scrollable={false}><LoadingState label="Cargando comprobantes" /></AppScreen>;

  return (
    <>
      <AppScreen contentContainerStyle={styles.screen}>
        <ScreenHeader eyebrow="Comprobantes" title="Historial y documentos" description="Abre o comparte el comprobante de cada compra y venta." />
        <View style={styles.top}><AppButton appearance="stitch-action" label="Actualizar" disabled={Boolean(working)} onPress={load} tone="secondary" /></View>
        {historyError?<FeedbackState actionLabel="Reintentar historial" onAction={load} title="Historial no disponible" message={historyError} tone="error"/>:null}
        {error?<FeedbackState actionLabel={failedAction?'Reintentar documento':undefined} onAction={failedAction?()=>void documentAction(failedAction.kind,failedAction.id,failedAction.title,failedAction.mode):undefined} title="Documento no disponible" message={error} tone="error"/>:null}
        {!historyError?<>{historyCard('purchases',purchases,purchaseOffset)}{historyCard('sales',sales,saleOffset)}</>:null}
      </AppScreen>
      <ReceiptPreview onClose={closePreview} title={preview?.title ?? 'Comprobante'} uri={preview?.uri ?? null} />
    </>
  );
}

const styles = StyleSheet.create({
  screen: { gap: spacing.xl }, center: { justifyContent: 'center' }, top: { alignItems: 'flex-start' },
  rowPhone: { alignItems: 'stretch', flexDirection: 'column' }, copyPhone: { flex: 0, flexBasis: 'auto', flexShrink: 0, minWidth: 0, width: '100%' },
  row: { alignItems: 'center', borderBottomColor: rule.color, borderBottomWidth: rule.width, flexDirection: 'row', gap: spacing.md, minHeight: 56, paddingHorizontal: 8, paddingVertical: 4 },
  rowBand: { backgroundColor: band },
  cDate: { width: 100 }, cAmount: { textAlign: 'right', width: 130 },
  copy: { flex: 1, gap: 2, minWidth: 0 },
  date: { color: color.textSecondary, ...typography.bodySmall, fontVariant: ['tabular-nums'] },
  title: { color: color.textPrimary, fontSize: 16, fontWeight: '700' },
  voided: { color: color.danger, ...typography.bodySmall },
  amount: { color: color.textPrimary, fontFamily: figureFontFamily, fontSize: 17, fontVariant: ['tabular-nums'], fontWeight: '700' },
  actions: { flexDirection: 'row', gap: spacing.sm },
  pager: { flexDirection: 'row', gap: spacing.lg, justifyContent: 'flex-end' },
});
