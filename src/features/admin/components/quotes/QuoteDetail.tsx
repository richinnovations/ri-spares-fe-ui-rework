/**
 * Quote Detail Component
 *
 * Two-panel layout for viewing and managing individual quotes.
 * Left: Quote information and line items, Right: Action panel.
 *
 * After RFQ flow:
 *   - Supplier Responses table (one per RFQ line item)
 *   - Final Pricing card (FINALIZED / DELIVERED only) — top summary +
 *     per-line breakdown, mirrors the aggregated ProductDetail design.
 */

'use client';

import {
  Table,
  Badge,
  Card,
  Text,
  Group,
  Stack,
  Divider,
  Alert,
  Skeleton,
} from '@mantine/core';
import {
  formatQuoteStatus,
  getQuoteStatusColor,
  formatQuoteScenario,
  getScenarioColor,
  formatCurrency,
  formatQuoteDate,
  formatQuoteDateTime,
  getOutOfStockItems,
  getInStockItems,
} from '../../helpers/quoteHelpers';
import { useQuoteRfqResponses } from '../../hooks/useQuoteRfqResponses';
import type { QuoteRecord } from '../../types/admin.types';
import type {
  PerQuoteRfqDetail,
  PerQuoteRfqLineItem,
} from '../../hooks/useQuoteRfqResponses';
import styles from './QuoteDetail.module.scss';

interface QuoteDetailProps {
  quote: QuoteRecord;
}

export default function QuoteDetail({ quote }: QuoteDetailProps) {
  const outOfStockItems = getOutOfStockItems(quote);
  const inStockItems = getInStockItems(quote);

  const { rfq, loading: rfqLoading, error: rfqError } = useQuoteRfqResponses(
    quote.id,
  );

  const showSupplierResponses =
    quote.status !== 'GENERATED' && quote.status !== 'PENDING_RFQ';

  const showFinalPricing =
    quote.status === 'FINALIZED' || quote.status === 'DELIVERED';

  return (
    <div className={styles.quoteDetail}>
      {/* Customer Information */}
      <Card className={styles.section}>
        <h3>Customer Information</h3>
        <div className={styles.infoGrid}>
          <div className={styles.infoItem}>
            <span className={styles.label}>Name:</span>
            <span className={styles.value}>
              {quote.customerName || 'N/A'}
            </span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.label}>Email:</span>
            <span className={styles.value}>{quote.customerEmail}</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.label}>Quote Number:</span>
            <span className={styles.value}>{quote.quoteNumber}</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.label}>Status:</span>
            <Badge color={getQuoteStatusColor(quote.status)} variant="light">
              {formatQuoteStatus(quote.status)}
            </Badge>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.label}>Scenario:</span>
            <Badge color={getScenarioColor(quote.scenario)} variant="light">
              {formatQuoteScenario(quote.scenario)}
            </Badge>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.label}>Created:</span>
            <span className={styles.value}>
              {formatQuoteDateTime(quote.createdAt)}
            </span>
          </div>
        </div>
      </Card>

      {/* In-Stock Items */}
      {inStockItems.length > 0 && (
        <Card className={styles.section}>
          <Group justify="space-between" mb="md">
            <h3>In-Stock Items</h3>
            <Badge color="green" variant="light">
              {inStockItems.length} items
            </Badge>
          </Group>
          <div className={styles.tableContainer}>
            <Table className={styles.table}>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Part Number</Table.Th>
                  <Table.Th>Part Name</Table.Th>
                  <Table.Th>Brand</Table.Th>
                  <Table.Th>Quantity</Table.Th>
                  <Table.Th>Available</Table.Th>
                  <Table.Th>Price</Table.Th>
                  <Table.Th>Subtotal</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {inStockItems.map((item) => (
                  <Table.Tr key={item.id}>
                    <Table.Td>
                      <span className={styles.partNumber}>
                        {item.partNumber}
                      </span>
                    </Table.Td>
                    <Table.Td>{item.partName || '-'}</Table.Td>
                    <Table.Td>{item.brand || '-'}</Table.Td>
                    <Table.Td>{item.quantity}</Table.Td>
                    <Table.Td>
                      <Badge color="green" variant="light" size="sm">
                        {item.availableQty}
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      {item.quotedPrice
                        ? formatCurrency(item.quotedPrice, quote.currency)
                        : '-'}
                    </Table.Td>
                    <Table.Td>
                      {item.quotedPrice
                        ? formatCurrency(
                          parseFloat(item.quotedPrice) * item.quantity,
                          quote.currency,
                        )
                        : '-'}
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </div>
        </Card>
      )}

      {/* Out-of-Stock Items */}
      {outOfStockItems.length > 0 && (
        <Card className={styles.section}>
          <Group justify="space-between" mb="md">
            <h3>Out-of-Stock Items</h3>
            <Badge color="red" variant="light">
              {outOfStockItems.length} items
            </Badge>
          </Group>
          <div className={styles.tableContainer}>
            <Table className={styles.table}>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Part Number</Table.Th>
                  <Table.Th>Part Name</Table.Th>
                  <Table.Th>Brand</Table.Th>
                  <Table.Th>Quantity</Table.Th>
                  <Table.Th>Status</Table.Th>
                  <Table.Th>Price</Table.Th>
                  <Table.Th>Subtotal</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {outOfStockItems.map((item) => (
                  <Table.Tr key={item.id} className={styles.outOfStockRow}>
                    <Table.Td>
                      <span className={styles.partNumber}>
                        {item.partNumber}
                      </span>
                    </Table.Td>
                    <Table.Td>{item.partName || '-'}</Table.Td>
                    <Table.Td>{item.brand || '-'}</Table.Td>
                    <Table.Td>{item.quantity}</Table.Td>
                    <Table.Td>
                      <Badge color="red" variant="light" size="sm">
                        Out of Stock
                      </Badge>
                    </Table.Td>
                    <Table.Td>
                      {item.quotedPrice
                        ? formatCurrency(item.quotedPrice, quote.currency)
                        : '-'}
                    </Table.Td>
                    <Table.Td>
                      {item.quotedPrice
                        ? formatCurrency(
                          parseFloat(item.quotedPrice) * item.quantity,
                          quote.currency,
                        )
                        : '-'}
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </div>
        </Card>
      )}

      {/* Supplier Responses */}
      {showSupplierResponses && (
        <SupplierResponsesSection
          loading={rfqLoading}
          error={rfqError}
          rfq={rfq}
          currency={quote.currency}
        />
      )}

      {/* Final Pricing (FINALIZED / DELIVERED only) */}
      {showFinalPricing && rfq && (
        <FinalPricingSection rfq={rfq} currency={quote.currency} />
      )}

      {/* Quote Summary */}
      <Card className={styles.section}>
        <h3>Quote Summary</h3>
        <div className={styles.summaryGrid}>
          <div className={styles.summaryRow}>
            <span className={styles.label}>Subtotal:</span>
            <span className={styles.value}>
              {formatCurrency(quote.subtotal, quote.currency)}
            </span>
          </div>
          {quote.totalTax && (
            <div className={styles.summaryRow}>
              <span className={styles.label}>Tax:</span>
              <span className={styles.value}>
                {formatCurrency(quote.totalTax, quote.currency)}
              </span>
            </div>
          )}
          {quote.totalShipping && (
            <div className={styles.summaryRow}>
              <span className={styles.label}>Shipping:</span>
              <span className={styles.value}>
                {formatCurrency(quote.totalShipping, quote.currency)}
              </span>
            </div>
          )}
          <Divider my="sm" />
          <div className={styles.summaryRow}>
            <span className={styles.labelBold}>Grand Total:</span>
            <span className={styles.valueBold}>
              {formatCurrency(quote.grandTotal, quote.currency)}
            </span>
          </div>
        </div>
      </Card>

      {/* Admin Notes */}
      {quote.notes && (
        <Card className={styles.section}>
          <h3>Admin Notes</h3>
          <Text size="sm">{quote.notes}</Text>
        </Card>
      )}
    </div>
  );
}

// ── Supplier Responses Section ─────────────────────────────────────────────
function SupplierResponsesSection({
  loading,
  error,
  rfq,
  currency,
}: {
  loading: boolean;
  error: string | null;
  rfq: PerQuoteRfqDetail | null;
  currency: string;
}) {
  if (loading) {
    return (
      <Card className={styles.section}>
        <h3>Supplier Responses</h3>
        <Skeleton height={120} mt="sm" />
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={styles.section}>
        <h3>Supplier Responses</h3>
        <Alert color="red" mt="sm">
          {error}
        </Alert>
      </Card>
    );
  }

  if (!rfq) {
    return null;
  }

  const totalResponses = rfq.lineItems.reduce(
    (sum, li) => sum + li.responses.length,
    0,
  );

  if (totalResponses === 0) {
    return (
      <Card className={styles.section}>
        <Group justify="space-between" mb="md">
          <h3>Supplier Responses</h3>
          <Badge color="gray" variant="light">
            0 responses
          </Badge>
        </Group>
        <Alert color="yellow">
          RFQ {rfq.rfqNumber} has been sent. Waiting for supplier responses.
        </Alert>
      </Card>
    );
  }

  return (
    <Card className={styles.section}>
      <Group justify="space-between" mb="md">
        <h3>Supplier Responses</h3>
        <Badge color="purple" variant="light">
          {totalResponses} response{totalResponses === 1 ? '' : 's'}
        </Badge>
      </Group>
      <Stack gap="lg">
        {rfq.lineItems.map((line) => (
          <LineItemResponses
            key={line.id}
            line={line}
            currency={currency}
            showLineHeader={rfq.lineItems.length > 1}
          />
        ))}
      </Stack>
    </Card>
  );
}

function LineItemResponses({
  line,
  currency,
  showLineHeader,
}: {
  line: PerQuoteRfqLineItem;
  currency: string;
  showLineHeader: boolean;
}) {
  if (line.responses.length === 0 && !showLineHeader) {
    return null;
  }

  const available = line.responses.filter((r) => r.isAvailable && r.unitPrice);
  const cheapest = available.length
    ? available.reduce((min, r) =>
      parseFloat(r.unitPrice ?? '0') < parseFloat(min.unitPrice ?? '0')
        ? r
        : min,
    )
    : null;

  return (
    <div>
      {showLineHeader && (
        <Group gap="xs" mb="xs">
          <Text fw={600} size="sm">
            {line.partName ?? line.partNumber ?? 'Line Item'}
          </Text>
          {line.partNumber && line.partName && (
            <Text size="xs" c="dimmed">
              ({line.partNumber})
            </Text>
          )}
          <Badge variant="outline" size="xs">
            {line.quantity} units
          </Badge>
        </Group>
      )}

      {line.responses.length === 0 ? (
        <Alert color="yellow" variant="light">
          No supplier responses for this line yet.
        </Alert>
      ) : (
        <div className={styles.tableContainer}>
          <Table className={styles.table} highlightOnHover>
            <Table.Thead>
              <Table.Tr>
                <Table.Th>Supplier</Table.Th>
                <Table.Th>Unit Price</Table.Th>
                <Table.Th>Lead Time</Table.Th>
                <Table.Th>Available</Table.Th>
                <Table.Th>Notes</Table.Th>
                <Table.Th>Responded</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {line.responses.map((r) => {
                const isCheapest = cheapest?.id === r.id;
                const isWinner =
                  line.selectedSupplierId === r.supplierId;
                return (
                  <Table.Tr key={r.id}>
                    <Table.Td>
                      <Group gap="xs">
                        <Text fw={500}>
                          {r.supplier.businessName ?? '—'}
                        </Text>
                        {isWinner && (
                          <Badge color="green" size="xs">
                            Selected
                          </Badge>
                        )}
                        {isCheapest && !isWinner && (
                          <Badge color="blue" size="xs">
                            Cheapest
                          </Badge>
                        )}
                      </Group>
                    </Table.Td>
                    <Table.Td>
                      {r.unitPrice
                        ? formatCurrency(r.unitPrice, currency)
                        : '—'}
                    </Table.Td>
                    <Table.Td>
                      {r.leadTimeDays != null
                        ? `${r.leadTimeDays} days`
                        : '—'}
                    </Table.Td>
                    <Table.Td>
                      {r.isAvailable ? (
                        <Badge color="green" variant="light" size="sm">
                          Yes
                        </Badge>
                      ) : (
                        <Badge color="red" variant="light" size="sm">
                          No
                        </Badge>
                      )}
                    </Table.Td>
                    <Table.Td>
                      <Text size="xs" c="dimmed" lineClamp={2}>
                        {r.notes ?? '—'}
                      </Text>
                    </Table.Td>
                    <Table.Td>
                      <Text size="xs" c="dimmed">
                        {formatQuoteDate(r.respondedAt)}
                      </Text>
                    </Table.Td>
                  </Table.Tr>
                );
              })}
            </Table.Tbody>
          </Table>
        </div>
      )}
    </div>
  );
}

// ── Final Pricing Section (FINALIZED / DELIVERED) ─────────────────────────
function FinalPricingSection({
  rfq,
  currency,
}: {
  rfq: PerQuoteRfqDetail;
  currency: string;
}) {
  // Only consider lines that actually have a final price set
  const pricedLines = rfq.lineItems.filter(
    (li) => li.adminFinalPrice != null && li.selectedSupplierId != null,
  );

  if (pricedLines.length === 0) {
    return null;
  }

  // Total value across all lines = sum of (price × qty) per line
  const totalValue = pricedLines.reduce((sum, li) => {
    const price = parseFloat(li.adminFinalPrice ?? '0');
    return sum + price * li.quantity;
  }, 0);

  const totalQuantity = pricedLines.reduce((sum, li) => sum + li.quantity, 0);

  // Build supplier lookup from the responses we already have
  const supplierLookup = new Map<string, string>();
  rfq.lineItems.forEach((li) => {
    li.responses.forEach((r) => {
      if (!supplierLookup.has(r.supplierId)) {
        supplierLookup.set(
          r.supplierId,
          r.supplier.businessName ?? '—',
        );
      }
    });
  });

  // Distinct selected suppliers (could be one or several)
  const selectedSuppliers = Array.from(
    new Set(
      pricedLines.map((li) => li.selectedSupplierId).filter(Boolean) as string[],
    ),
  ).map((id) => supplierLookup.get(id) ?? id);

  // For single-line case, show "Final Price per Unit" too (mirrors aggregated)
  const isSingleLine = pricedLines.length === 1;
  const singlePrice = isSingleLine ? pricedLines[0].adminFinalPrice : null;

  return (
    <Card className={styles.section}>
      <h3>Final Pricing</h3>
      <div className={styles.infoGrid}>
        <div className={styles.infoItem}>
          <span className={styles.label}>
            {selectedSuppliers.length === 1
              ? 'Selected Supplier:'
              : 'Selected Suppliers:'}
          </span>
          <span className={styles.value}>
            {selectedSuppliers.join(', ') || '—'}
          </span>
        </div>

        {isSingleLine && singlePrice && (
          <div className={styles.infoItem}>
            <span className={styles.label}>Final Price per Unit:</span>
            <span className={styles.value}>
              {formatCurrency(singlePrice, currency)}
            </span>
          </div>
        )}

        <div className={styles.infoItem}>
          <span className={styles.label}>Total Quantity:</span>
          <span className={styles.value}>{totalQuantity} units</span>
        </div>

        <div className={styles.infoItem}>
          <span className={styles.label}>Total Value:</span>
          <span className={styles.value}>
            {formatCurrency(totalValue, currency)}
          </span>
        </div>
      </div>

      <Group justify="space-between" mt="md" mb="xs">
        <Text fw={600}>Per-line breakdown</Text>
      </Group>

      <div className={styles.tableContainer}>
        <Table className={styles.table}>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Part</Table.Th>
              <Table.Th>Selected Supplier</Table.Th>
              <Table.Th>Final Price</Table.Th>
              <Table.Th>Quantity</Table.Th>
              <Table.Th>Subtotal</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {pricedLines.map((li) => {
              const price = parseFloat(li.adminFinalPrice ?? '0');
              const supplierName = li.selectedSupplierId
                ? (supplierLookup.get(li.selectedSupplierId) ?? '—')
                : '—';
              return (
                <Table.Tr key={li.id}>
                  <Table.Td>
                    <Text fw={500}>{li.partName ?? '—'}</Text>
                    {li.partNumber && (
                      <Text size="xs" c="dimmed">
                        {li.partNumber}
                      </Text>
                    )}
                  </Table.Td>
                  <Table.Td>{supplierName}</Table.Td>
                  <Table.Td>{formatCurrency(price, currency)}</Table.Td>
                  <Table.Td>
                    <Badge variant="outline">
                      {li.quantity} units
                    </Badge>
                  </Table.Td>
                  <Table.Td>
                    {formatCurrency(price * li.quantity, currency)}
                  </Table.Td>
                </Table.Tr>
              );
            })}
          </Table.Tbody>
        </Table>
      </div>
    </Card>
  );
}
