'use client';

// src/features/admin/components/AdminDashboard.tsx
//
// Platform-wide analytics dashboard. Each panel loads independently
// (Promise.allSettled) so one failing endpoint degrades a single card.

import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Badge,
  Box,
  Group,
  Paper,
  Progress,
  SimpleGrid,
  Skeleton,
  Stack,
  Table,
  Text,
  Title,
} from '@mantine/core';
import {
  FaBoxOpen,
  FaDollarSign,
  FaExclamationTriangle,
  FaFileInvoiceDollar,
  FaHandHoldingUsd,
  FaShoppingCart,
} from 'react-icons/fa';
import {
  adminAnalyticsService,
  type PlatformKpis,
  type RevenueRow,
  type OrderFunnelRow,
  type TopPart,
  type QuoteScenarioRow,
  type ScorecardRow,
  type InventoryHealthRow,
} from '../services/adminAnalyticsService';

// ── Formatting ───────────────────────────────────────────────────────────────

const currency = (v: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(v);

const currencyExact = (v: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(v);

const num = (v: number) => new Intl.NumberFormat('en-US').format(v);
const pct = (v: number) => `${v.toFixed(1)}%`;

const humanize = (s: string) =>
  s
    .toLowerCase()
    .split('_')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

const monthLabel = (iso: string) =>
  new Date(iso).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

/** Revenue rows come per-supplier-per-month; collapse to a platform series. */
function aggregateByMonth(rows: RevenueRow[]) {
  const byMonth = new Map<string, { month: string; gross: number; commission: number; orders: number }>();
  for (const r of rows) {
    const key = r.month.slice(0, 7);
    const existing = byMonth.get(key);
    if (existing) {
      existing.gross += r.grossRevenue;
      existing.commission += r.commission;
      existing.orders += r.orderCount;
    } else {
      byMonth.set(key, {
        month: r.month,
        gross: r.grossRevenue,
        commission: r.commission,
        orders: r.orderCount,
      });
    }
  }
  return Array.from(byMonth.values()).sort(
    (a, b) => new Date(a.month).getTime() - new Date(b.month).getTime(),
  );
}

// ── Small pieces ─────────────────────────────────────────────────────────────

function KpiCard({
  label,
  value,
  hint,
  icon,
  color,
  bg,
  loading,
}: {
  label: string;
  value: string;
  hint?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  icon: any;
  color: string;
  bg: string;
  loading: boolean;
}) {
  const Icon = icon;
  return (
    <Paper
      withBorder
      p="lg"
      radius="md"
      style={{
        borderLeft: `4px solid ${color}`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#ffffff',
      }}
    >
      <Stack gap={4}>
        <Text size="xs" c="dimmed" fw={600}>
          {label}
        </Text>
        {loading ? (
          <Skeleton height={28} width={80} radius="sm" />
        ) : (
          <Text size="xl" fw={800} style={{ fontSize: '24px', color: '#1e293b' }}>
            {value}
          </Text>
        )}
        {hint && !loading && (
          <Text size="xs" c="dimmed">
            {hint}
          </Text>
        )}
      </Stack>
      <Box style={{ backgroundColor: bg, padding: 12, borderRadius: 8, display: 'flex' }}>
        <Icon size={22} color={color} />
      </Box>
    </Paper>
  );
}

function Panel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <Paper withBorder p="lg" radius="md" style={{ backgroundColor: '#ffffff' }}>
      <Title order={4} fw={800} mb="md" style={{ color: '#1e293b' }}>
        {title}
      </Title>
      {children}
    </Paper>
  );
}

const headerStyle = { backgroundColor: '#f8fafc' };
const tableStyle = { borderCollapse: 'separate' as const, borderSpacing: '0 8px' };

function EmptyText({ children }: { children: React.ReactNode }) {
  return (
    <Text size="sm" c="dimmed" ta="center" py="xl">
      {children}
    </Text>
  );
}

// ── Component ────────────────────────────────────────────────────────────────

export default function AdminDashboard() {
  const [kpis, setKpis] = useState<PlatformKpis | null>(null);
  const [revenue, setRevenue] = useState<RevenueRow[] | null>(null);
  const [funnel, setFunnel] = useState<OrderFunnelRow[] | null>(null);
  const [topParts, setTopParts] = useState<TopPart[] | null>(null);
  const [scenarios, setScenarios] = useState<QuoteScenarioRow[] | null>(null);
  const [scorecard, setScorecard] = useState<ScorecardRow[] | null>(null);
  const [inventory, setInventory] = useState<InventoryHealthRow[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState<string[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    const results = await Promise.allSettled([
      adminAnalyticsService.getPlatformKpis(),
      adminAnalyticsService.getRevenue(),
      adminAnalyticsService.getOrderFunnel(),
      adminAnalyticsService.getTopParts(10),
      adminAnalyticsService.getQuoteScenarios(),
      adminAnalyticsService.getScorecard(),
      adminAnalyticsService.getInventoryHealth(),
    ]);

    const labels = [
      'platform KPIs',
      'revenue',
      'order funnel',
      'top parts',
      'quote scenarios',
      'supplier scorecard',
      'inventory health',
    ];
    const setters = [setKpis, setRevenue, setFunnel, setTopParts, setScenarios, setScorecard, setInventory];
    const broken: string[] = [];

    results.forEach((r, i) => {
      if (r.status === 'fulfilled') {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (setters[i] as any)(r.value);
      } else {
        broken.push(labels[i]);
        // eslint-disable-next-line no-console
        console.error(`[admin dashboard] ${labels[i]} failed`, r.reason);
      }
    });

    setFailed(broken);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const revenueSeries = useMemo(() => (revenue ? aggregateByMonth(revenue) : []), [revenue]);
  const maxGross = Math.max(0, ...revenueSeries.map((r) => r.gross));
  const maxScenario = Math.max(0, ...(scenarios ?? []).map((s) => s.count));
  const maxPartRevenue = Math.max(0, ...(topParts ?? []).map((p) => p.revenue));

  return (
    <Stack gap="xl">
      <Stack gap={2}>
        <Title order={2} fw={800} style={{ fontSize: '28px', color: '#1e293b' }}>
          Welcome to Admin Portal
        </Title>
        <Text size="sm" c="dimmed">
          Monitor platform performance and manage operations
        </Text>
      </Stack>

      {failed.length > 0 && (
        <Alert color="yellow" variant="light" title="Some data could not be loaded">
          Failed to load: {failed.join(', ')}. Other panels are unaffected.
        </Alert>
      )}

      {/* Revenue KPIs */}
      <SimpleGrid cols={{ base: 1, sm: 2, lg: 4 }} spacing="lg">
        <KpiCard
          label="Total Revenue"
          value={kpis ? currency(kpis.revenue.totalRevenue) : '—'}
          hint="Completed payments"
          icon={FaDollarSign}
          color="#10b981"
          bg="#ecfdf5"
          loading={loading}
        />
        <KpiCard
          label="Platform Commission"
          value={kpis ? currency(kpis.revenue.totalCommission) : '—'}
          icon={FaHandHoldingUsd}
          color="#3b82f6"
          bg="#eff6ff"
          loading={loading}
        />
        <KpiCard
          label="Total Orders"
          value={kpis ? num(kpis.revenue.totalOrders) : '—'}
          icon={FaShoppingCart}
          color="#8b5cf6"
          bg="#f5f3ff"
          loading={loading}
        />
        <KpiCard
          label="Avg Order Value"
          value={kpis ? currency(kpis.revenue.aov) : '—'}
          hint="Revenue ÷ orders"
          icon={FaFileInvoiceDollar}
          color="#f59e0b"
          bg="#fffbeb"
          loading={loading}
        />
      </SimpleGrid>

      {/* Quote KPIs */}
      <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="lg">
        <KpiCard
          label="Total Quotes"
          value={kpis ? num(kpis.quotes.totalQuotes) : '—'}
          icon={FaFileInvoiceDollar}
          color="#6366f1"
          bg="#eef2ff"
          loading={loading}
        />
        <KpiCard
          label="Active Quotes"
          value={kpis ? num(kpis.quotes.activeQuotes) : '—'}
          hint="Status: Generated"
          icon={FaBoxOpen}
          color="#10b981"
          bg="#ecfdf5"
          loading={loading}
        />
        <KpiCard
          label="Expired Quotes"
          value={kpis ? num(kpis.quotes.expiredQuotes) : '—'}
          icon={FaExclamationTriangle}
          color="#ef4444"
          bg="#fef2f2"
          loading={loading}
        />
      </SimpleGrid>

      <SimpleGrid cols={{ base: 1, lg: 2 }} spacing="lg">
        {/* Revenue by month */}
        <Panel title="Revenue by Month">
          {loading ? (
            <Skeleton height={180} radius="md" />
          ) : revenueSeries.length === 0 ? (
            <EmptyText>No completed orders yet.</EmptyText>
          ) : (
            <Stack gap="md">
              {revenueSeries.map((r) => (
                <Box key={r.month}>
                  <Group justify="space-between" mb={4}>
                    <Text size="sm" c="dimmed">
                      {monthLabel(r.month)}
                    </Text>
                    <Text size="sm" fw={600}>
                      {currency(r.gross)}
                    </Text>
                  </Group>
                  <Progress
                    value={maxGross > 0 ? (r.gross / maxGross) * 100 : 0}
                    color="teal"
                    size="md"
                  />
                  <Text size="xs" c="dimmed" mt={2}>
                    {num(r.orders)} order{r.orders === 1 ? '' : 's'} · {currency(r.commission)}{' '}
                    commission
                  </Text>
                </Box>
              ))}
            </Stack>
          )}
        </Panel>

        {/* Orders by status */}
        <Panel title="Orders by Status">
          {loading ? (
            <Skeleton height={180} radius="md" />
          ) : !kpis || Object.keys(kpis.ordersByStatus).length === 0 ? (
            <EmptyText>No orders yet.</EmptyText>
          ) : (
            <Stack gap={0}>
              {Object.entries(kpis.ordersByStatus)
                .sort(([, a], [, b]) => b - a)
                .map(([status, count]) => (
                  <Group
                    key={status}
                    justify="space-between"
                    py="sm"
                    style={{ borderBottom: '1px solid #f1f5f9' }}
                  >
                    <Text size="sm" c="dimmed">
                      {humanize(status)}
                    </Text>
                    <Text size="sm" fw={700}>
                      {num(count)}
                    </Text>
                  </Group>
                ))}
            </Stack>
          )}
        </Panel>

        {/* Quote scenarios */}
        <Panel title="Quote Scenarios">
          {loading ? (
            <Skeleton height={160} radius="md" />
          ) : !scenarios || scenarios.length === 0 ? (
            <EmptyText>No quotes yet.</EmptyText>
          ) : (
            <Stack gap="md">
              {scenarios.map((s) => (
                <Box key={s.scenario}>
                  <Group justify="space-between" mb={4}>
                    <Text size="sm" c="dimmed">
                      {humanize(s.scenario)}
                    </Text>
                    <Text size="sm" fw={600}>
                      {num(s.count)}
                    </Text>
                  </Group>
                  <Progress
                    value={maxScenario > 0 ? (s.count / maxScenario) * 100 : 0}
                    color="indigo"
                    size="md"
                  />
                  <Text size="xs" c="dimmed" mt={2}>
                    {pct(s.conversionPct)} converted · {currency(s.totalValue)} value
                  </Text>
                </Box>
              ))}
            </Stack>
          )}
        </Panel>

        {/* Order funnel */}
        <Panel title="Order Funnel">
          {loading ? (
            <Skeleton height={160} radius="md" />
          ) : !funnel || funnel.length === 0 ? (
            <EmptyText>No orders yet.</EmptyText>
          ) : (
            <Table withRowBorders={false} verticalSpacing="xs">
              <Table.Thead style={headerStyle}>
                <Table.Tr>
                  <Table.Th>Order</Table.Th>
                  <Table.Th>Payment</Table.Th>
                  <Table.Th ta="right">Orders</Table.Th>
                  <Table.Th ta="right">Value</Table.Th>
                </Table.Tr>
              </Table.Thead>
              <Table.Tbody>
                {funnel.map((f) => (
                  <Table.Tr key={`${f.orderStatus}_${f.paymentStatus}`}>
                    <Table.Td>{humanize(f.orderStatus)}</Table.Td>
                    <Table.Td>
                      <Text size="xs" c="dimmed">
                        {humanize(f.paymentStatus)}
                      </Text>
                    </Table.Td>
                    <Table.Td ta="right">{num(f.orders)}</Table.Td>
                    <Table.Td ta="right">{currency(f.totalValue)}</Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          )}
        </Panel>
      </SimpleGrid>

      {/* Top parts */}
      <Panel title="Top Selling Parts">
        {loading ? (
          <Skeleton height={200} radius="md" />
        ) : !topParts || topParts.length === 0 ? (
          <EmptyText>No completed sales yet.</EmptyText>
        ) : (
          <Table highlightOnHover withRowBorders={false} style={tableStyle}>
            <Table.Thead style={headerStyle}>
              <Table.Tr>
                <Table.Th style={{ borderRadius: '8px 0 0 8px', padding: 12 }}>Part</Table.Th>
                <Table.Th>Revenue</Table.Th>
                <Table.Th ta="right">Units</Table.Th>
                <Table.Th ta="right">Avg Price</Table.Th>
                <Table.Th ta="right" style={{ borderRadius: '0 8px 8px 0' }}>
                  vs List
                </Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {topParts.map((p) => (
                <Table.Tr key={p.partNumber}>
                  <Table.Td>
                    <Text fw={600} size="sm">
                      {p.partNumber}
                    </Text>
                    {p.partName && (
                      <Text size="xs" c="dimmed">
                        {p.partName}
                      </Text>
                    )}
                  </Table.Td>
                  <Table.Td style={{ width: '30%' }}>
                    <Text size="sm" mb={4}>
                      {currency(p.revenue)}
                    </Text>
                    <Progress
                      value={maxPartRevenue > 0 ? (p.revenue / maxPartRevenue) * 100 : 0}
                      size="xs"
                      color="teal"
                    />
                  </Table.Td>
                  <Table.Td ta="right">{num(p.unitsSold)}</Table.Td>
                  <Table.Td ta="right">{currencyExact(p.avgUnitPrice)}</Table.Td>
                  <Table.Td ta="right">
                    <Text size="sm" fw={600} c={p.listPriceDelta < 0 ? 'red' : 'teal'}>
                      {p.listPriceDelta >= 0 ? '+' : ''}
                      {currencyExact(p.listPriceDelta)}
                    </Text>
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        )}
      </Panel>

      {/* Supplier scorecard */}
      <Panel title="Supplier Scorecard">
        {loading ? (
          <Skeleton height={200} radius="md" />
        ) : !scorecard || scorecard.length === 0 ? (
          <EmptyText>No suppliers yet.</EmptyText>
        ) : (
          <Table highlightOnHover withRowBorders={false} style={tableStyle}>
            <Table.Thead style={headerStyle}>
              <Table.Tr>
                <Table.Th style={{ borderRadius: '8px 0 0 8px', padding: 12 }}>Supplier</Table.Th>
                <Table.Th>Status</Table.Th>
                <Table.Th ta="right">Rating</Table.Th>
                <Table.Th ta="right">Orders</Table.Th>
                <Table.Th ta="right">Revenue</Table.Th>
                <Table.Th ta="right">AOV</Table.Th>
                <Table.Th ta="right" style={{ borderRadius: '0 8px 8px 0' }}>
                  Commission
                </Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {scorecard.map((s) => (
                <Table.Tr key={s.supplierId}>
                  <Table.Td fw={600}>{s.businessName ?? '—'}</Table.Td>
                  <Table.Td>
                    <Badge variant="light" size="sm" color="gray">
                      {humanize(s.status)}
                    </Badge>
                  </Table.Td>
                  <Table.Td ta="right">{s.rating.toFixed(1)}</Table.Td>
                  <Table.Td ta="right">{num(s.totalOrders)}</Table.Td>
                  <Table.Td ta="right">{currency(s.grossRevenue)}</Table.Td>
                  <Table.Td ta="right">{currency(s.avgOrderValue)}</Table.Td>
                  <Table.Td ta="right">{pct(s.effectiveCommissionPct)}</Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        )}
      </Panel>

      {/* Inventory health */}
      <Panel title="Inventory Health">
        {loading ? (
          <Skeleton height={200} radius="md" />
        ) : !inventory || inventory.length === 0 ? (
          <EmptyText>No inventory data.</EmptyText>
        ) : (
          <Table highlightOnHover withRowBorders={false} style={tableStyle}>
            <Table.Thead style={headerStyle}>
              <Table.Tr>
                <Table.Th style={{ borderRadius: '8px 0 0 8px', padding: 12 }}>Supplier</Table.Th>
                <Table.Th ta="right">Items</Table.Th>
                <Table.Th ta="right">On Hand</Table.Th>
                <Table.Th ta="right">Reserved</Table.Th>
                <Table.Th ta="right">Available</Table.Th>
                <Table.Th style={{ width: '20%', borderRadius: '0 8px 8px 0' }}>
                  Stockout Rate
                </Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {inventory.map((i) => (
                <Table.Tr key={i.supplierId}>
                  <Table.Td fw={600}>{i.businessName ?? '—'}</Table.Td>
                  <Table.Td ta="right">{num(i.catalogItems)}</Table.Td>
                  <Table.Td ta="right">{num(i.totalStock)}</Table.Td>
                  <Table.Td ta="right">{num(i.reserved)}</Table.Td>
                  <Table.Td ta="right">{num(i.available)}</Table.Td>
                  <Table.Td>
                    <Text size="xs" c="dimmed" mb={2}>
                      {pct(i.stockoutRatePct)} · {num(i.stockouts)} stockout
                      {i.stockouts === 1 ? '' : 's'}
                    </Text>
                    <Progress
                      value={i.stockoutRatePct}
                      color={i.stockoutRatePct > 20 ? 'red' : 'teal'}
                      size="xs"
                    />
                  </Table.Td>
                </Table.Tr>
              ))}
            </Table.Tbody>
          </Table>
        )}
      </Panel>
    </Stack>
  );
}