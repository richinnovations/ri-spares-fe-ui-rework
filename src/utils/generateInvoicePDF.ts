/**
 * generateInvoicePDF
 *
 * Client-side PDF generation using jsPDF.
 * Install: npm install jspdf
 *
 * Produces a clean receipt-style invoice with:
 *  - PARTLOGIQ text header (teal)
 *  - Order metadata block
 *  - Shipping address
 *  - Line-items table with qty / unit price / total
 *  - Subtotal / delivery fee / grand total
 *  - Footer with thank-you note
 */

import { CartItem } from '@/store/modules/cart/slice';
import { DeliveryInfo, OrderSummary } from '@/store/modules/checkout/checkoutSlice';

const TEAL       = [15, 118, 110]  as [number, number, number]; // #0f766e
const TEAL_LIGHT = [204, 241, 237] as [number, number, number]; // #cdf1ed
const GRAY       = [100, 116, 139] as [number, number, number]; // #64748b
const DARK       = [17,  24,  39]  as [number, number, number]; // #111827
const BORDER     = [226, 232, 240] as [number, number, number]; // #e2e8f0

// Dynamic delivery fee calculation: 5% of subtotal, minimum $5
export const calculateDeliveryFee = (subtotal: number) => {
    if (subtotal === 0) return 0;
    return parseFloat(Math.max(5.00, subtotal * 0.05).toFixed(2));
};

function parsePrice(price: string | number): number {
    if (typeof price === 'number') return price;
    return parseFloat(price.replace(/[^0-9.]/g, '')) || 0;
}

export async function generateInvoicePDF(
    items: CartItem[],
    deliveryInfo: DeliveryInfo,
    orderSummary: OrderSummary
): Promise<void> {
    // Dynamic import — jsPDF is only needed client-side
    const { jsPDF } = await import('jspdf');

    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const PW = doc.internal.pageSize.getWidth();   // 595
    const PH = doc.internal.pageSize.getHeight();  // 842
    const ML = 48;   // margin left
    const MR = PW - 48; // margin right
    const CW = MR - ML; // content width

    let y = 0;

    // ── Helper functions ──────────────────────────────────────────────────────

    const setFont = (style: 'normal' | 'bold', size: number, color = DARK) => {
        doc.setFont('helvetica', style);
        doc.setFontSize(size);
        doc.setTextColor(...color);
    };

    const line = (x1: number, y1: number, x2: number, y2: number, color = BORDER, width = 0.5) => {
        doc.setDrawColor(...color);
        doc.setLineWidth(width);
        doc.line(x1, y1, x2, y2);
    };

    const rect = (x: number, ry: number, w: number, h: number, fill: [number, number, number]) => {
        doc.setFillColor(...fill);
        doc.rect(x, ry, w, h, 'F');
    };

    const text = (str: string, x: number, ty: number, align: 'left' | 'right' | 'center' = 'left') => {
        doc.text(str, x, ty, { align });
    };

    // ── Header bar ───────────────────────────────────────────────────────────
    rect(0, 0, PW, 72, TEAL);

    // PARTLOGIQ wordmark
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(22);
    doc.setTextColor(255, 255, 255);
    text('PARTLOGIQ', ML, 44);

    // RECEIPT label on right
    doc.setFontSize(11);
    doc.setTextColor(204, 241, 237);
    text('RECEIPT / INVOICE', MR, 44, 'right');

    y = 100;

    const summary = orderSummary as any;
    const metaCols = [
        { label: 'ORDER NUMBER',      value: summary.orderNumber || summary.orderId },
        { label: 'DATE',              value: summary.placedAt || '—' },
        { label: 'EST. DELIVERY',     value: summary.estimatedDelivery || '—' },
        { label: 'STATUS',            value: 'PAID' },
    ];

    const colW = CW / metaCols.length;
    metaCols.forEach((m, i) => {
        const cx = ML + i * colW;
        setFont('normal', 8, GRAY);
        text(m.label, cx, y);
        setFont('bold', 10, DARK);
        
        // Truncate long strings to prevent overlap (especially Guids)
        const valStr = (m.value && m.value.length > 20) ? m.value.slice(0, 17) + '…' : (m.value || '—');
        text(valStr, cx, y + 16);
    });

    y += 44;
    line(ML, y, MR, y);
    y += 24;

    // ── Two-column: Ship To / Bill To ─────────────────────────────────────────
    const halfW = CW / 2 - 16;

    // Ship To
    setFont('bold', 8, TEAL);
    text('SHIP TO', ML, y);
    y += 14;
    setFont('bold', 11, DARK);
    text(`${deliveryInfo.firstName} ${deliveryInfo.lastName}`, ML, y);
    y += 14;
    setFont('normal', 10, GRAY);
    text(deliveryInfo.addressLine1 + (deliveryInfo.addressLine2 ? `, ${deliveryInfo.addressLine2}` : ''), ML, y);
    y += 13;
    text(`${deliveryInfo.city}, ${deliveryInfo.state} ${deliveryInfo.zipCode}`, ML, y);
    y += 13;
    text(deliveryInfo.country, ML, y);
    y += 13;
    setFont('normal', 9, GRAY);
    text(deliveryInfo.email, ML, y);
    y += 13;
    text(deliveryInfo.phone, ML, y);

    // Reset y back to section start for right column
    const sectionStart = y - 13 * 5 - 14 - 14;

    // Bill To (same as shipping)
    const rx = ML + halfW + 32;
    setFont('bold', 8, TEAL);
    text('BILL TO', rx, sectionStart);
    setFont('bold', 11, DARK);
    text(`${deliveryInfo.firstName} ${deliveryInfo.lastName}`, rx, sectionStart + 14);
    setFont('normal', 10, GRAY);
    text('Same as shipping address', rx, sectionStart + 28);

    y += 32;
    line(ML, y, MR, y);
    y += 28;

    // ── Items table header ────────────────────────────────────────────────────
    rect(ML, y - 14, CW, 24, TEAL_LIGHT);

    setFont('bold', 9, TEAL);
    const COL = {
        desc:  ML + 8,
        brand: ML + CW * 0.45,
        qty:   ML + CW * 0.62,
        unit:  ML + CW * 0.75,
        total: MR - 8,
    };
    text('DESCRIPTION',  COL.desc,  y);
    text('BRAND',        COL.brand, y);
    text('QTY',          COL.qty,   y);
    text('UNIT PRICE',   COL.unit,  y);
    text('TOTAL',        COL.total, y, 'right');

    y += 18;
    line(ML, y, MR, y, TEAL, 0.5);
    y += 16;

    // ── Line items ────────────────────────────────────────────────────────────
    let subtotal = 0;

    items.forEach((item, idx) => {
        const priceNum  = parsePrice(item.price);
        const itemTotal = priceNum * item.quantity;
        subtotal += itemTotal;

        // Zebra stripe
        if (idx % 2 === 0) {
            rect(ML, y - 12, CW, 22, [249, 250, 251]);
        }

        setFont('bold', 10, DARK);
        // Truncate long titles
        const titleStr = item.title.length > 34 ? item.title.slice(0, 31) + '…' : item.title;
        text(titleStr, COL.desc, y);

        setFont('normal', 10, GRAY);
        text(item.brand || 'OEM',           COL.brand, y);
        text(String(item.quantity),          COL.qty,   y);
        text(`$${priceNum.toFixed(2)}`,      COL.unit,  y);

        setFont('bold', 10, DARK);
        text(`$${itemTotal.toFixed(2)}`,     COL.total, y, 'right');

        // Part number sub-line
        if (item.partNumber) {
            y += 13;
            setFont('normal', 8, GRAY);
            text(`Part #${item.partNumber}`, COL.desc, y);
        }

        y += 22;
        line(ML, y - 6, MR, y - 6, BORDER, 0.3);
    });

    y += 8;

    // ── Totals block ──────────────────────────────────────────────────────────
    const totalsX  = MR - 200;
    const valX     = MR;

    const totalRow = (label: string, value: string, bold = false, highlight = false) => {
        if (highlight) {
            rect(totalsX - 12, y - 14, 200 + 12, 24, TEAL_LIGHT);
        }
        setFont(bold ? 'bold' : 'normal', bold ? 11 : 10, bold ? DARK : GRAY);
        text(label, totalsX, y);
        setFont(bold ? 'bold' : 'normal', bold ? 12 : 10, bold ? TEAL : GRAY);
        text(value, valX, y, 'right');
        y += 22;
    };

    const deliveryFee  = calculateDeliveryFee(subtotal);
    const tax          = 0; // adjust if you add tax later
    const grandTotal   = subtotal + deliveryFee + tax;

    totalRow('Subtotal',     `$${subtotal.toFixed(2)}`);
    totalRow('Delivery Fee', `$${deliveryFee.toFixed(2)}`);

    y += 4;
    totalRow('TOTAL PAID',   `$${grandTotal.toFixed(2)}`, true, true);

    y += 24;

    // ── Notes / delivery note ─────────────────────────────────────────────────
    if (deliveryInfo.notes) {
        rect(ML, y - 14, CW, 36, [248, 250, 252]);
        setFont('bold', 8, GRAY);
        text('DELIVERY NOTES', ML + 8, y);
        y += 14;
        setFont('normal', 9, GRAY);
        text(deliveryInfo.notes, ML + 8, y);
        y += 28;
    }

    // ── Footer ─────────────────────────────────────────────────────────────────
    const footerY = PH - 48;
    line(ML, footerY - 12, MR, footerY - 12, BORDER);
    setFont('normal', 9, GRAY);
    text('Thank you for your order! Questions? Contact support@partlogiq.com', PW / 2, footerY, 'center');

    setFont('normal', 8, [200, 210, 220]);
    text(`Generated on ${new Date().toLocaleString()}`, PW / 2, footerY + 14, 'center');

    // ── Save ──────────────────────────────────────────────────────────────────
    doc.save(`PartLogiq_Invoice_${orderSummary.orderId}.pdf`);
}

