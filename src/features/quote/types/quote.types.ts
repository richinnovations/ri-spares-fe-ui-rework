// Quote domain types shared by the account Quotes tab and quote utilities.
// Shapes lifted VERBATIM from the legacy QuotesList component.

export interface QuoteLineItem {
    id: string;
    quantity: number;
    quotedPrice?: string | number | null;
    adminFinalPrice?: string | number | null;
    effectiveFinalPrice?: number | null;
    effectiveSupplier?: { id: string; businessName: string | null } | null;
    rfqStatus?: string | null;
    catalogItem?: {
        id?: string | null;
        partNumber?: string | null;
        partName?: string | null;
        listPrice?: string | number | null;
    } | null;
    quotedPart?: {
        partNumber?: string | null;
        partName?: string | null;
        brand?: string | null;
        imageUrl?: string | null;
    } | null;
}

export interface QuoteSupplier {
    id: string;
    businessName?: string | null;
}

export interface QuoteItem {
    id: string;
    quoteNumber: string;
    status: string;
    scenario?: string | null;
    createdAt: string;
    expiresAt?: string | null;
    deliveredAt?: string | null;
    notificationChannel?: string | null;
    totalAmount?: number | string | null;
    finalTotal?: number | null;
    currency?: string | null;
    adminNotes?: string | null;
    emailSentTo?: string | null;
    supplier?: QuoteSupplier | null;
    lineItems?: QuoteLineItem[];
}
