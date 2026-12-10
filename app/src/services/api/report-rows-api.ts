import { apiRequest } from './api-client';
import type { ReportSelection } from '@/services/reports/report-sharing';

export interface OperationReportRow {
  id: string; date: string; counterpartyId: string; counterparty: string;
  gross: string; freight: string; discounts: string; advances: string;
  amount: string; balance: string; sacks: string; weight: string;
}
export interface VarietyReportRow {
  id: string; name: string; operations: string; sacks: string; weight: string; subtotal: string | null;
}
type PageMetadata = { operation: 'purchase' | 'sale'; period: { from: string; to: string }; generatedAt: string; limit: number; offset: number; total: string };
// Spec 011 (CL-ST10): one row per day in Lima, for the bars of Reportes.
export interface DailyReportRow {
  id: string; date: string; operations: string; sacks: string; weight: string; amount: string;
}
// Spec 036: one provider or buyer with the sum of its operations of the period.
export interface PartyReportRow {
  id: string; name: string; operations: string; sacks: string; weight: string; balance: string;
}
// Spec 036: one page of «Ventas por cliente», filtered and summed by the server.
export type ClientSalesFilter = 'all' | 'collected' | 'credit';
export interface ClientSalesPage {
  items: OperationReportRow[]; total: string;
  summary: { all: string; credit: string; sacks: string; amount: string };
}
export async function listClientSales(token: string, selection: ReportSelection, options: { state: ClientSalesFilter; search: string; offset: number }) {
  const query = new URLSearchParams({ ...selection, report: 'client-list', state: options.state, limit: '20', offset: String(options.offset) });
  if (options.search.trim()) query.set('search', options.search.trim());
  return apiRequest<ClientSalesPage>(`/reports/rows?${query}`, { token });
}
export type ReportRowsPage = PageMetadata & (
  { report: 'detail'; items: OperationReportRow[] } | { report: 'variety'; items: VarietyReportRow[] }
);
export function listReportRows(token: string, selection: ReportSelection, report: 'detail' | 'variety', offset: number) {
  const query = new URLSearchParams({ ...selection, report, limit: '20', offset: String(offset) });
  return apiRequest<ReportRowsPage>(`/reports/rows?${query}`, { token });
}

// The first providers or buyers of the period by kilograms, summed by the server
// (spec 036): the ranking no longer needs every operation of the period.
export async function listTopParties(token: string, selection: ReportSelection, limit = 4) {
  const query = new URLSearchParams({ ...selection, report: 'party', limit: String(limit), offset: '0' });
  return (await apiRequest<PageMetadata & { items: PartyReportRow[] }>(`/reports/rows?${query}`, { token })).items;
}

// Every row of a report, page after page, 100 at a time (spec 036): the charts
// add them up, and 20 at a time spent the request limit on a busy month.
export async function listAllReportRows<Report extends 'variety' | 'daily' | 'detail'>(token: string, selection: ReportSelection, report: Report) {
  type Row = Report extends 'daily' ? DailyReportRow : Report extends 'detail' ? OperationReportRow : VarietyReportRow;
  const items: Row[] = [];
  for (let offset = 0; ; offset += 100) {
    const query = new URLSearchParams({ ...selection, report, limit: '100', offset: String(offset) });
    const page = await apiRequest<PageMetadata & { items: Row[] }>(`/reports/rows?${query}`, { token });
    items.push(...page.items);
    if (!page.items.length || items.length >= Number(page.total)) return items;
  }
}
