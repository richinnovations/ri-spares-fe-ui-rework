/** All account panel tabs — includes dormant entries (saved-cards/wallets/legal)
 *  that render the overview fallback today; kept for behavior parity. */
export type AccountTab =
    | 'overview'
    | 'orders'
    | 'tracking'
    | 'returns'
    | 'quotes'
    | 'profile'
    | 'saved-cards'
    | 'wallets'
    | 'addresses'
    | 'edit-profile'
    | 'reset-password'
    | 'garage'
    | 'legal'
    | 'logout';

/** ?tab= values accepted as deep links. */
export const DEEP_LINK_TABS: readonly AccountTab[] = ['orders', 'profile', 'quotes', 'garage'];

export function isDeepLinkTab(value: string | null): value is AccountTab {
    return value !== null && (DEEP_LINK_TABS as readonly string[]).includes(value);
}
