/**
 * Quote Action Panel Component
 * 
 * Right panel for quote detail page showing quote status,
 * quick stats, and action buttons based on current status.
 */

'use client';

import { Button, Badge, Paper, Text, Timeline, Stack, Group } from '@mantine/core';
import {
  MdCheckCircle,
  MdSend,
  MdAttachMoney,
  MdPeople,
  MdEmail,
  MdShoppingCart,
} from 'react-icons/md';
import type { QuoteRecord } from '../../types/admin.types';
import {
  formatQuoteStatus,
  getQuoteStatusColor,
  formatQuoteScenario,
  getScenarioColor,
  formatCurrency,
  canDistributeRfq,
  canFinalizePricing,
  canSendToCustomer,
  getQuoteStatusDescription,
  getNextAction,
  getOutOfStockItems,
} from '../../helpers/quoteHelpers';
import styles from './QuoteActionPanel.module.scss';

interface QuoteActionPanelProps {
  quote: QuoteRecord;
  onDistributeRfq: () => void;
  onFinalizePricing: () => void;
  onSendToCustomer: () => void;
  distributing: boolean;
  finalizing: boolean;
  sending: boolean;
}

export default function QuoteActionPanel({
  quote,
  onDistributeRfq,
  onFinalizePricing,
  onSendToCustomer,
  distributing,
  finalizing,
  sending,
}: QuoteActionPanelProps) {
  const outOfStockItems = getOutOfStockItems(quote);

  return (
    <div className={styles.actionPanel}>
      {/* Status Card */}
      <Paper className={styles.section}>
        <div className={styles.header}>
          <h3>Quote Status</h3>
          <Badge color={getQuoteStatusColor(quote.status)} size="lg">
            {formatQuoteStatus(quote.status)}
          </Badge>
        </div>
        <Text size="sm" c="dimmed" mt="xs">
          {getQuoteStatusDescription(quote.status)}
        </Text>
      </Paper>

      {/* Quick Stats */}
      <Paper className={styles.section}>
        <h3>Quick Stats</h3>
        <Stack gap="md" mt="md">
          <Group justify="space-between">
            <Group gap="xs">
              <MdShoppingCart size={18} className={styles.icon} />
              <Text size="sm">Total Items</Text>
            </Group>
            <Text size="sm" fw={600}>
              {quote.lineItems.length}
            </Text>
          </Group>

          {outOfStockItems.length > 0 && (
            <Group justify="space-between">
              <Group gap="xs">
                <MdShoppingCart size={18} className={styles.iconRed} />
                <Text size="sm">Out of Stock</Text>
              </Group>
              <Badge color="red" variant="light">
                {outOfStockItems.length}
              </Badge>
            </Group>
          )}

          <Group justify="space-between">
            <Group gap="xs">
              <MdAttachMoney size={18} className={styles.icon} />
              <Text size="sm">Grand Total</Text>
            </Group>
            <Text size="sm" fw={700} c="blue">
              {formatCurrency(quote.grandTotal, quote.currency)}
            </Text>
          </Group>

          <Group justify="space-between">
            <Group gap="xs">
              <MdEmail size={18} className={styles.icon} />
              <Text size="sm">Scenario</Text>
            </Group>
            <Badge color={getScenarioColor(quote.scenario)} variant="light">
              {formatQuoteScenario(quote.scenario)}
            </Badge>
          </Group>

          {quote.supplierResponses && quote.supplierResponses.length > 0 && (
            <Group justify="space-between">
              <Group gap="xs">
                <MdPeople size={18} className={styles.icon} />
                <Text size="sm">Supplier Responses</Text>
              </Group>
              <Badge color="purple" variant="light">
                {quote.supplierResponses.length}
              </Badge>
            </Group>
          )}
        </Stack>
      </Paper>

      {/* Status Timeline */}
      <Paper className={styles.section}>
        <h3>Status Timeline</h3>
        <Timeline active={-1} bulletSize={24} lineWidth={2} mt="md">
          <Timeline.Item
            bullet={<MdCheckCircle size={14} />}
            title="Quote Generated"
            color="blue"
          >
            <Text size="xs" c="dimmed">
              Quote created and ready for processing
            </Text>
          </Timeline.Item>

          {quote.status !== 'GENERATED' && (
            <Timeline.Item
              bullet={<MdCheckCircle size={14} />}
              title="Processing"
              color={
                quote.status === 'PENDING_RFQ' ||
                  quote.status === 'RFQ_SENT' ||
                  quote.status === 'SUPPLIER_RESPONDED' ||
                  quote.status === 'ADMIN_REVIEWING'
                  ? 'blue'
                  : 'gray'
              }
            >
              <Text size="xs" c="dimmed">
                {quote.status === 'PENDING_RFQ' && 'Waiting for RFQ distribution'}
                {quote.status === 'RFQ_SENT' && 'RFQ sent to suppliers'}
                {quote.status === 'SUPPLIER_RESPONDED' && 'Suppliers have responded'}
                {quote.status === 'ADMIN_REVIEWING' && 'Admin reviewing responses'}
                {!['PENDING_RFQ', 'RFQ_SENT', 'SUPPLIER_RESPONDED', 'ADMIN_REVIEWING'].includes(
                  quote.status
                ) && 'Processing completed'}
              </Text>
            </Timeline.Item>
          )}

          {(quote.status === 'FINALIZED' ||
            quote.status === 'DELIVERED' ||
            quote.status === 'AWAITING_CUSTOMER' ||
            quote.status === 'ACCEPTED' ||
            quote.status === 'REJECTED') && (
              <Timeline.Item
                bullet={<MdCheckCircle size={14} />}
                title="Finalized"
                color="green"
              >
                <Text size="xs" c="dimmed">
                  Pricing finalized and ready to send
                </Text>
              </Timeline.Item>
            )}

          {(quote.status === 'DELIVERED' ||
            quote.status === 'AWAITING_CUSTOMER' ||
            quote.status === 'ACCEPTED' ||
            quote.status === 'REJECTED') && (
              <Timeline.Item
                bullet={<MdCheckCircle size={14} />}
                title="Sent to Customer"
                color="teal"
              >
                <Text size="xs" c="dimmed">
                  Quote delivered to customer
                </Text>
              </Timeline.Item>
            )}

          {quote.status === 'ACCEPTED' && (
            <Timeline.Item bullet={<MdCheckCircle size={14} />} title="Accepted" color="green">
              <Text size="xs" c="dimmed">
                Customer accepted the quote
              </Text>
            </Timeline.Item>
          )}

          {quote.status === 'REJECTED' && (
            <Timeline.Item bullet={<MdCheckCircle size={14} />} title="Rejected" color="red">
              <Text size="xs" c="dimmed">
                Customer rejected the quote
              </Text>
            </Timeline.Item>
          )}
        </Timeline>
      </Paper>

      {/* Action Buttons */}
      <Paper className={styles.section}>
        <h3>Actions</h3>
        <Text size="sm" c="dimmed" mb="md">
          {getNextAction(quote.status)}
        </Text>

        <Stack gap="sm">
          {canDistributeRfq(quote.status) && (
            <Button
              fullWidth
              leftSection={<MdPeople size={18} />}
              onClick={onDistributeRfq}
              loading={distributing}
              color="blue"
            >
              Distribute RFQ
            </Button>
          )}

          {canFinalizePricing(quote.status) && (
            <Button
              fullWidth
              leftSection={<MdAttachMoney size={18} />}
              onClick={onFinalizePricing}
              loading={finalizing}
              color="green"
            >
              Finalize Pricing
            </Button>
          )}

          {canSendToCustomer(quote.status) && (
            <Button
              fullWidth
              leftSection={<MdSend size={18} />}
              onClick={onSendToCustomer}
              loading={sending}
              color="teal"
            >
              Send to Customer
            </Button>
          )}

          {!canDistributeRfq(quote.status) &&
            !canFinalizePricing(quote.status) &&
            !canSendToCustomer(quote.status) && (
              <Text size="sm" c="dimmed" ta="center" py="md">
                No actions available for current status
              </Text>
            )}
        </Stack>
      </Paper>
    </div>
  );
}
