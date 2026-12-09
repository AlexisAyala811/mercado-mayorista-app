import ExcelJS from 'exceljs';

import type { ReportExportData } from './report-export-data.js';
import { renderReportExport } from './report-export.js';

// RF17: the four downloadable reports, from the data the database query returns.
const data = (operation: 'purchase' | 'sale', overrides: Partial<ReportExportData> = {}) =>
  ({
    days: [],
    overview: {
      currentBalanceCents: '70000',
      generatedAt: new Date('2026-12-02T15:00:00Z'),
      openAccountCount: '2',
      operation,
      operationCount: '1',
      period: { from: '2026-11-01', operation, to: '2026-11-30' },
      returnAmountCents: '-1250',
      returnCount: '1',
      sacks: '30',
      totalAmountCents: '224900',
      weightKg: '1500.000',
    },
    rows: [
      {
        advances: '0', amount: '9007199254740993', balance: '70000', counterparty: '=cmd', counterpartyId: 'buyer-1',
        date: '2026-11-15', discounts: '100', freight: '0', gross: '225000', id: 'sale-1', sacks: '30', weight: '1500.000',
      },
    ],
    total: '1',
    varieties: [{ id: 'variety-1', name: 'Canchán', operations: '1', sacks: '30', subtotal: null, weight: '1500.000' }],
    ...overrides,
  }) as unknown as ReportExportData;

async function openWorkbook(buffer: Buffer) {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer as unknown as Parameters<typeof workbook.xlsx.load>[0]);
  return workbook;
}
const texts = (sheet: ExcelJS.Worksheet) => {
  const values: string[] = [];
  sheet.eachRow((row) => row.eachCell((cell) => values.push(cell.text)));
  return values;
};
const pages = (pdf: Buffer) => pdf.toString('latin1').match(/\/Type \/Page\b/g)?.length ?? 0;

describe('report export', () => {
  it('writes the detail as a workbook with exact cents and the business in its notes', async () => {
    const file = await renderReportExport(data('sale'), 'Negocio QA', 'detail');

    expect(file.filename).toBe('reporte-ventas-detail-2026-11-01-2026-11-30.xlsx');
    expect(file.contentType).toBe('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    const workbook = await openWorkbook(file.buffer);
    const rows = workbook.getWorksheet('Datos')!;
    expect(rows.rowCount).toBe(2);
    // Money beyond a double keeps every digit, and a name that looks like a
    // formula stays text.
    expect(texts(rows)).toEqual(expect.arrayContaining(['sale-1', '9007199254740993', '=cmd']));
    const notes = texts(workbook.getWorksheet('Información')!).join('\n');
    expect(notes).toContain('Negocio: Negocio QA');
    expect(notes).toContain('importe: -S/ 12.50');
    expect(notes).toContain('Total confirmado: S/ 2249.00');
    expect(notes).toContain('no inventario');
  });

  it('writes the report by variety and says when a subtotal is not distributed', async () => {
    const file = await renderReportExport(data('purchase'), 'Negocio QA', 'variety');

    expect(file.filename).toBe('reporte-compras-variety-2026-11-01-2026-11-30.xlsx');
    const rows = (await openWorkbook(file.buffer)).getWorksheet('Datos')!;
    expect(texts(rows)).toEqual(expect.arrayContaining(['Canchán', '1500.000', 'No distribuido']));
  });

  it.each(['summary', 'counterparty'] as const)('writes the %s report as a PDF', async (kind) => {
    const file = await renderReportExport(data('sale'), 'Negocio QA', kind);

    expect(file.filename).toBe(`reporte-ventas-${kind}-2026-11-01-2026-11-30.pdf`);
    expect(file.contentType).toBe('application/pdf');
    expect(file.buffer.subarray(0, 5).toString()).toBe('%PDF-');
    expect(pages(file.buffer)).toBe(1);
  });

  it('writes a valid PDF for a period without operations', async () => {
    const file = await renderReportExport(data('sale', { rows: [] }), 'Negocio QA', 'counterparty');
    expect(file.buffer.subarray(0, 5).toString()).toBe('%PDF-');
    expect(pages(file.buffer)).toBe(1);
  });

  it('continues on further pages when the references do not fit in one', async () => {
    const [row] = data('sale').rows;
    const rows = Array.from({ length: 200 }, (_, index) => ({ ...row!, id: `sale-${index}` }));
    const file = await renderReportExport(data('sale', { rows }), 'Negocio QA', 'counterparty');
    expect(pages(file.buffer)).toBeGreaterThan(1);
  });
});
