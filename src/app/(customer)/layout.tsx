/**
 * Customer Portal Layout
 *
 * Route-group layout for customer-facing pages (home, search, cart, account).
 * Navbar and Footer are already provided by the root layout — this layout
 * exists purely for route organisation and future customer-specific context.
 */

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
