/**
 * Supplier Response Viewer Component
 * 
 * Displays and compares supplier responses to RFQ.
 * Shows grouped responses with pricing and allows comparison.
 */

'use client';

import { Card, Text, Group, Stack, Badge, Button, Divider, Table, Alert } from '@mantine/core';
import { MdCheckCircle, MdCompareArrows } from 'react-icons/md';
import { formatCurrency, formatQuoteDateTime } from '../../helpers/quoteHelpers';
import type { SupplierResponse, QuoteLineItem } from '../../types/admin.types';
import styles from './SupplierResponseViewer.module.scss';

interface SupplierResponseViewerProps {
  responses: SupplierResponse[];
  currency: string;
  onSelectBestPrice?: (lineItemId: string, supplierId: string, price: string) => void;
}

export default function SupplierResponseViewer({
  responses,
  currency,
  onSelectBestPrice,
}: SupplierResponseViewerProps) {
  if (responses.length === 0) {
    return (
      <Alert color="gray" variant="light">
        No supplier responses yet. Suppliers will be notified and their responses will appear here.
      </Alert>
    );
  }

  // Get all unique part numbers across all responses
  const allPartNumbers = Array.from(
    new Set(
      responses.flatMap(r => r.lineItems.map(item => item.partNumber))
    )
  );

  // Find best price for each part
  const getBestPrice = (partNumber: string) => {
    const prices = responses.flatMap(r =>
      r.lineItems
        .filter(item => item.partNumber === partNumber && item.quotedPrice)
        .map(item => ({
          supplierId: r.supplierId,
          supplierName: r.supplierName,
          price: parseFloat(item.quotedPrice!),
          lineItemId: item.id,
        }))
    );

    if (prices.length === 0) return null;

    return prices.reduce((min, current) => (current.price < min.price ? current : min));
  };

  return (
    <div className={styles.responseViewer}>
      {/* Individual Supplier Responses */}
      <div className={styles.section}>
        <h3>Supplier Responses</h3>
        <Stack gap="md">
          {responses.map(response => (
            <Card key={response.id} className={styles.responseCard} withBorder>
              <Group justify="space-between" mb="sm">
                <div>
                  <Text fw={600} size="lg">
                    {response.supplierName}
                  </Text>
                  <Text size="xs" c="dimmed">
                    Responded: {formatQuoteDateTime(response.respondedAt)}
                  </Text>
                </div>
                <div className={styles.totalPrice}>
                  <Text size="xs" c="dimmed">
                    Total Price
                  </Text>
                  <Text fw={700} size="xl" c="blue">
                    {formatCurrency(response.totalPrice, response.currency)}
                  </Text>
                </div>
              </Group>

              <Divider my="sm" />

              {/* Line Items */}
              <div className={styles.tableContainer}>
                <Table className={styles.table}>
                  <Table.Thead>
                    <Table.Tr>
                      <Table.Th>Part Number</Table.Th>
                      <Table.Th>Part Name</Table.Th>
                      <Table.Th>Quantity</Table.Th>
                      <Table.Th>Unit Price</Table.Th>
                      <Table.Th>Subtotal</Table.Th>
                      {onSelectBestPrice && <Table.Th>Action</Table.Th>}
                    </Table.Tr>
                  </Table.Thead>
                  <Table.Tbody>
                    {response.lineItems.map(item => {
                      const bestPrice = getBestPrice(item.partNumber);
                      const isBestPrice =
                        bestPrice &&
                        bestPrice.supplierId === response.supplierId &&
                        item.quotedPrice &&
                        parseFloat(item.quotedPrice) === bestPrice.price;

                      return (
                        <Table.Tr key={item.id} className={isBestPrice ? styles.bestPriceRow : ''}>
                          <Table.Td>
                            <span className={styles.partNumber}>{item.partNumber}</span>
                          </Table.Td>
                          <Table.Td>{item.partName || '-'}</Table.Td>
                          <Table.Td>{item.quantity}</Table.Td>
                          <Table.Td>
                            <Group gap="xs">
                              {item.quotedPrice
                                ? formatCurrency(item.quotedPrice, response.currency)
                                : '-'}
                              {isBestPrice && (
                                <Badge size="xs" color="green" variant="light">
                                  Best
                                </Badge>
                              )}
                            </Group>
                          </Table.Td>
                          <Table.Td>
                            {item.quotedPrice
                              ? formatCurrency(
                                  parseFloat(item.quotedPrice) * item.quantity,
                                  response.currency
                                )
                              : '-'}
                          </Table.Td>
                          {onSelectBestPrice && (
                            <Table.Td>
                              {item.quotedPrice && (
                                <Button
                                  size="xs"
                                  variant="light"
                                  color="green"
                                  leftSection={<MdCheckCircle size={14} />}
                                  onClick={() =>
                                    onSelectBestPrice(item.id, response.supplierId, item.quotedPrice!)
                                  }
                                >
                                  Select
                                </Button>
                              )}
                            </Table.Td>
                          )}
                        </Table.Tr>
                      );
                    })}
                  </Table.Tbody>
                </Table>
              </div>

              {response.notes && (
                <>
                  <Divider my="sm" />
                  <div>
                    <Text size="sm" fw={500} mb="xs">
                      Supplier Notes:
                    </Text>
                    <Text size="sm" c="dimmed">
                      {response.notes}
                    </Text>
                  </div>
                </>
              )}
            </Card>
          ))}
        </Stack>
      </div>

      {/* Comparison Table */}
      {responses.length > 1 && (
        <div className={styles.section}>
          <Group justify="space-between" mb="md">
            <h3>Price Comparison</h3>
            <Badge leftSection={<MdCompareArrows size={14} />} color="purple" variant="light">
              {responses.length} suppliers
            </Badge>
          </Group>
          <div className={styles.tableContainer}>
            <Table className={styles.comparisonTable}>
              <Table.Thead>
                <Table.Tr>
                  <Table.Th>Part Number</Table.Th>
                  {responses.map(r => (
                    <Table.Th key={r.id}>{r.supplierName}</Table.Th>
                  ))}
                  <Table.Th>Best Price</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {allPartNumbers.map(partNumber => {
                  const bestPrice = getBestPrice(partNumber);
                  return (
                    <Table.Tr key={partNumber}>
                      <Table.Td>
                        <span className={styles.partNumber}>{partNumber}</span>
                      </Table.Td>
                      {responses.map(response => {
                        const item = response.lineItems.find(i => i.partNumber === partNumber);
                        const isBest =
                          bestPrice &&
                          item?.quotedPrice &&
                          response.supplierId === bestPrice.supplierId &&
                          parseFloat(item.quotedPrice) === bestPrice.price;

                        return (
                          <Table.Td key={response.id} className={isBest ? styles.bestPriceCell : ''}>
                            {item?.quotedPrice ? (
                              <Group gap="xs">
                                {formatCurrency(item.quotedPrice, currency)}
                                {isBest && (
                                  <Badge size="xs" color="green" variant="filled">
                                    Best
                                  </Badge>
                                )}
                              </Group>
                            ) : (
                              <Text c="dimmed">-</Text>
                            )}
                          </Table.Td>
                        );
                      })}
                      <Table.Td>
                        {bestPrice ? (
                          <Text fw={600} c="green">
                            {formatCurrency(bestPrice.price, currency)}
                          </Text>
                        ) : (
                          <Text c="dimmed">-</Text>
                        )}
                      </Table.Td>
                    </Table.Tr>
                  );
                })}
              </Table.Tbody>
            </Table>
          </div>
        </div>
      )}
    </div>
  );
}
