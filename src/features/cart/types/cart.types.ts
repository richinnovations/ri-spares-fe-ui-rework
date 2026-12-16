/** State for the "requested quantity exceeds stock" confirmation modal. */
export interface StockConfirmState {
    open: boolean;
    itemId: string | null;
    requestedQty: number;
    availableQty: number;
    previousQty: number;
}

export const CLOSED_STOCK_CONFIRM: StockConfirmState = {
    open: false,
    itemId: null,
    requestedQty: 0,
    availableQty: 0,
    previousQty: 0,
};
