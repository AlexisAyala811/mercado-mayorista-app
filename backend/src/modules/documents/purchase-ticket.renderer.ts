import PDFDocument from 'pdfkit';
import { formatMoney } from './pdf-receipt.renderer.js';
import { receiptDisplayDate } from './receipt-date.js';

// Spec 031 (CL-31-22): the purchase ticket looks like Anote. A dark green
// header, four data columns, one section per lot with its sacks as on the
// tablet, the totals and the amount to pay. No boxes below the header (CL-31-23).

export interface PurchaseTicketSack {
  number: string;
  weightKg: string;
}

export interface PurchaseTicketLot {
  amount?: string;
  detail?: string;
  price?: string;
  sacks: PurchaseTicketSack[];
  subtotalLabel: string;
  title: string;
}

export interface PurchaseTicket {
  businessName: string;
  date: string;
  identifier: string;
  liquid: { label: string; value: string };
  lots: PurchaseTicketLot[];
  number: string;
  operationId: string;
  payment: string;
  providerName: string;
  sacksSummary: string;
  title: string;
  totals: Array<{ deduction?: boolean; label: string; value: string }>;
  voided: boolean;
}

const palette = {
  brandDeep: '#0F2E22',
  danger: '#B91C1C',
  dangerMuted: '#FEE2E2',
  dangerInk: '#991B1B',
  line: '#E5E7EB',
  live: '#34D399',
  mintInk: '#065F46',
  mintLine: '#6EE7B7',
  noticeInk: '#92400E',
  notice: '#FEF3C7',
  onDeepMuted: '#C7E6D8',
  text: '#111827',
  textSecondary: '#4B5563',
  white: '#FFFFFF',
};

const margin = 36;
const sackColumns = 5;

// «S/ 1580» → «S/ 1,580»: only the separator changes, the figure stays exact.
export function groupedMoney(cents: string) {
  return formatMoney(cents).replace(/\d+/, (whole) =>
    whole.replace(/\B(?=(\d{3})+(?!\d))/g, ','),
  );
}

export function renderPurchaseTicketPdf(ticket: PurchaseTicket): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      info: {
        Author: ticket.businessName,
        Subject: 'Comprobante interno de operación comercial',
        Title: ticket.title,
      },
      margin,
      size: 'A4',
    });
    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const pageWidth = doc.page.width;
    const width = pageWidth - margin * 2;
    const bottom = () => doc.page.height - margin;
    let y = 0;
    const ensure = (height: number) => {
      if (y + height > bottom()) {
        doc.addPage();
        y = margin;
      }
    };
    const label = (
      text: string,
      x: number,
      top: number,
      options: { color: string; font?: string; size: number; width?: number; align?: 'left' | 'center' | 'right' },
    ) => {
      doc
        .font(options.font ?? 'Helvetica')
        .fontSize(options.size)
        .fillColor(options.color)
        // One line only: a long name is cut with «…» instead of wrapping.
        .text(text, x, top, {
          align: options.align ?? 'left',
          ellipsis: true,
          height: options.size * 1.2,
          lineBreak: options.width !== undefined,
          width: options.width,
        });
    };
    // Vertical position that centres one line of the given size in a box.
    const middle = (top: number, height: number, size: number) => top + (height - size * 0.72) / 2 - size * 0.18;

    // Header band.
    const headerHeight = 92;
    doc.rect(0, 0, pageWidth, headerHeight).fill(palette.brandDeep);
    const pill = ticket.voided
      ? { fill: palette.dangerMuted, ink: palette.dangerInk, text: 'ANULADA' }
      : { fill: palette.live, ink: palette.brandDeep, text: 'COMPRA' };
    const pillWidth = 96;
    const pillHeight = 28;
    const pillX = pageWidth - margin - pillWidth;
    const pillY = (headerHeight - pillHeight) / 2;
    label(`MAÑAY · ${ticket.businessName}`, margin, 24, {
      color: palette.white,
      font: 'Helvetica-Bold',
      size: 18,
      width: pillX - margin - 16,
    });
    label(`${ticket.title} · N.° ${ticket.number}`, margin, 52, {
      color: palette.onDeepMuted,
      size: 12,
      width: pillX - margin - 16,
    });
    doc.roundedRect(pillX, pillY, pillWidth, pillHeight, pillHeight / 2).fill(pill.fill);
    label(pill.text, pillX, middle(pillY, pillHeight, 11), {
      align: 'center',
      color: pill.ink,
      font: 'Helvetica-Bold',
      size: 11,
      width: pillWidth,
    });

    // Notice strip.
    const noticeHeight = 22;
    doc.rect(0, headerHeight, pageWidth, noticeHeight).fill(palette.notice);
    label('DOCUMENTO INTERNO — NO ES COMPROBANTE TRIBUTARIO', 0, middle(headerHeight, noticeHeight, 9), {
      align: 'center',
      color: palette.noticeInk,
      font: 'Helvetica-Bold',
      size: 9,
      width: pageWidth,
    });

    // Spec 031 (CL-31-23): no boxes below the header. Data, lots, sacks and
    // the amount to pay sit on white, apart by space and thin lines.
    const rule = (top: number, color = palette.line, thickness = 0.6) => {
      doc
        .moveTo(margin, top)
        .lineTo(margin + width, top)
        .lineWidth(thickness)
        .stroke(color);
    };

    // Four data columns.
    y = headerHeight + noticeHeight + 18;
    const cells = [
      ['Proveedor', ticket.providerName],
      ['Fecha', receiptDisplayDate(ticket.date)],
      ['Sacos', ticket.sacksSummary],
      ['Pago', ticket.payment],
    ] as const;
    const cellGap = 14;
    const cellWidth = (width - cellGap * (cells.length - 1)) / cells.length;
    cells.forEach(([name, value], index) => {
      const x = margin + index * (cellWidth + cellGap);
      label(name, x, y, { color: palette.textSecondary, size: 9.5, width: cellWidth });
      label(value, x, y + 15, { color: palette.text, font: 'Helvetica-Bold', size: 13, width: cellWidth });
    });
    y += 40;
    rule(y);
    y += 18;

    // One section per lot.
    const sackRow = 24;
    const sackWidth = width / sackColumns;
    for (const lot of ticket.lots) {
      ensure(22 + (lot.detail ? 16 : 0) + sackRow + 34);
      label(lot.title, margin, y, {
        color: palette.brandDeep,
        font: 'Helvetica-Bold',
        size: 14,
        width: lot.price ? width * 0.65 : width,
      });
      if (lot.price) {
        label(lot.price, margin, y + 1, {
          align: 'right',
          color: palette.mintInk,
          font: 'Helvetica-Bold',
          size: 12,
          width,
        });
      }
      y += 22;
      if (lot.detail) {
        label(lot.detail, margin, y - 2, { color: palette.textSecondary, size: 9, width });
        y += 16;
      }
      y += 4;

      // Sacks as on Anote: number in green, weight in bold.
      lot.sacks.forEach((sack, index) => {
        const column = index % sackColumns;
        if (column === 0 && index > 0) y += sackRow;
        if (column === 0) ensure(sackRow);
        const x = margin + column * sackWidth;
        label(sack.number, x, y + 2, { color: palette.mintInk, font: 'Helvetica-Bold', size: 10.5 });
        doc.font('Helvetica-Bold').fontSize(10.5);
        const weightX = x + Math.max(24, doc.widthOfString(sack.number) + 8);
        label(sack.weightKg, weightX, y, { color: palette.text, font: 'Helvetica-Bold', size: 13 });
        doc.font('Helvetica-Bold').fontSize(13);
        label(' kg', weightX + doc.widthOfString(sack.weightKg), y + 3, {
          color: palette.textSecondary,
          size: 9.5,
        });
      });
      y += lot.sacks.length ? sackRow : 0;

      // Subtotal of the lot.
      ensure(34);
      y += 4;
      rule(y);
      y += 8;
      label(lot.subtotalLabel, margin, y + 1, {
        color: palette.textSecondary,
        font: 'Helvetica-Bold',
        size: 10,
        width: width * 0.65,
      });
      if (lot.amount) {
        label(lot.amount, margin, y, { align: 'right', color: palette.text, font: 'Helvetica-Bold', size: 13, width });
      }
      y += 34;
    }

    // Totals.
    const totalRow = 24;
    ensure(ticket.totals.length * totalRow + 90);
    rule(y, palette.text, 0.8);
    for (const total of ticket.totals) {
      label(total.label, margin, middle(y, totalRow, 11), {
        color: palette.textSecondary,
        size: 11,
        width: width * 0.6,
      });
      label(total.deduction ? `- ${total.value}` : total.value, margin, middle(y, totalRow, 11), {
        align: 'right',
        color: total.deduction ? palette.danger : palette.text,
        font: 'Helvetica-Bold',
        size: 11,
        width,
      });
      y += totalRow;
    }

    // Amount to pay, large and green, after a line.
    y += 6;
    rule(y, palette.mintLine, 1.5);
    const liquidHeight = 50;
    label(ticket.liquid.label, margin, middle(y, liquidHeight, 15), {
      color: palette.mintInk,
      font: 'Helvetica-Bold',
      size: 15,
      width: width * 0.55,
    });
    label(ticket.liquid.value, margin, middle(y, liquidHeight, 26), {
      align: 'right',
      color: palette.mintInk,
      font: 'Helvetica-Bold',
      size: 26,
      width,
    });
    y += liquidHeight + 18;

    // Traceability footer.
    ensure(34);
    label(`Código: ${ticket.identifier}`, margin, y, {
      align: 'center',
      color: palette.textSecondary,
      size: 7.5,
      width,
    });
    label(`Operación del cliente: ${ticket.operationId}`, margin, y + 11, {
      align: 'center',
      color: palette.textSecondary,
      size: 7.5,
      width,
    });
    label('Generado por MAÑAY. Conserve este documento como constancia operativa interna.', margin, y + 24, {
      align: 'center',
      color: palette.textSecondary,
      size: 7.5,
      width,
    });
    doc.end();
  });
}
