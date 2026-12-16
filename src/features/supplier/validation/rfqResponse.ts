export interface LineFormState {
    isAvailable: boolean;
    unitPrice: string;
    availableQuantity: string;
    leadTimeDays: string;
    notes: string;
}

export type LineErrors = Record<string, Partial<Record<keyof LineFormState, string>>>;

interface LineItemLike {
    id: string;
    quantity: number;
}

const MAX_LEAD_TIME_DAYS = 365;

/** Parse helpers that treat blank/NaN as "not provided". */
function toNumber(v: string): number | null {
    const t = v.trim();
    if (t === '') return null;
    const n = Number(t);
    return Number.isFinite(n) ? n : NaN as unknown as number; // NaN signals "typed but invalid"
}

/**
 * Validate every available line. Unavailable lines skip price/qty/lead checks —
 * a supplier marking an item "not available" needn't price it.
 */
export function validateRfqResponse(
    lineItems: LineItemLike[],
    state: Record<string, LineFormState>,
): { errors: LineErrors; valid: boolean } {
    const errors: LineErrors = {};

    for (const li of lineItems) {
        const s = state[li.id];
        if (!s) continue;
        const lineErr: Partial<Record<keyof LineFormState, string>> = {};

        if (s.isAvailable) {
            // Unit price — required, must be a positive number.
            const price = toNumber(s.unitPrice);
            if (price === null) {
                lineErr.unitPrice = 'Enter a unit price';
            } else if (Number.isNaN(price)) {
                lineErr.unitPrice = 'Price must be a number';
            } else if (price <= 0) {
                lineErr.unitPrice = 'Price must be greater than 0';
            }

            const qty = toNumber(s.availableQuantity);
            if (qty === null) {
                lineErr.availableQuantity = 'Enter available quantity';
            } else if (Number.isNaN(qty) || !Number.isInteger(qty)) {
                lineErr.availableQuantity = 'Quantity must be a whole number';
            } else if (qty <= 0) {
                lineErr.availableQuantity = 'Quantity must be at least 1';
            } else if (qty > li.quantity) {
                lineErr.availableQuantity = `Cannot exceed requested (${li.quantity})`;
            }

            if (s.leadTimeDays.trim() !== '') {
                const lead = toNumber(s.leadTimeDays);
                if (lead === null || Number.isNaN(lead) || !Number.isInteger(lead)) {
                    lineErr.leadTimeDays = 'Lead time must be a whole number of days';
                } else if (lead < 0) {
                    lineErr.leadTimeDays = 'Lead time cannot be negative';
                } else if (lead > MAX_LEAD_TIME_DAYS) {
                    lineErr.leadTimeDays = `Lead time seems too long (max ${MAX_LEAD_TIME_DAYS} days)`;
                }
            }
        }

        if (Object.keys(lineErr).length > 0) {
            errors[li.id] = lineErr;
        }
    }

    return { errors, valid: Object.keys(errors).length === 0 };
}

/** At least one line must be available — an all-"not available" response is empty. */
export function hasAtLeastOneAvailable(state: Record<string, LineFormState>): boolean {
    return Object.values(state).some((s) => s.isAvailable);
}