'use client';

import { useEffect, useState } from 'react';
import { Container, Group, Stack, Title } from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';
import { useDateRange } from './useDateRange';
import { supplierAnalyticsService } from '../../services/supplierAnalyticsService';
import type {
  MissedSalesKpis, TimeSeriesPoint, ProductBreakdownRow, DetailRow,
  QuoteKpis, RfqKpis,
} from '../../types/analytics.types';
import { MissedSalesKpiStrip } from './MissedSalesKpiStrip';
import { MissedSalesChart } from './MissedSalesChart';
import { ProductPriceGapTable } from './ProductPriceGapTable';
import { MissedSalesDetailTable } from './MissedSalesDetailTable';
import { QuoteAnalyticsCard } from './QuoteAnalyticsCard';
import { RfqAnalyticsCard } from './RfqAnalyticsCard';

export function SupplierAnalyticsPage() {
  const { from, to, setFrom, setTo, range } = useDateRange(30);
  const [kpis, setKpis] = useState<MissedSalesKpis | null>(null);
  const [series, setSeries] = useState<TimeSeriesPoint[] | null>(null);
  const [products, setProducts] = useState<ProductBreakdownRow[] | null>(null);
  const [detail, setDetail] = useState<DetailRow[] | null>(null);
  const [quoteKpis, setQuoteKpis] = useState<QuoteKpis | null>(null);
  const [rfqKpis, setRfqKpis] = useState<RfqKpis | null>(null);

  useEffect(() => {
    let cancelled = false;
    setKpis(null); setSeries(null); setProducts(null); setDetail(null);
    setQuoteKpis(null); setRfqKpis(null);

    // allSettled so a single failed call doesn't blank the whole dashboard.
    // Each card independently shows its data or a fall-through "no data" state.
    const apply = <T,>(setter: (v: T | null) => void) => (r: PromiseSettledResult<T>) => {
      if (cancelled) return;
      if (r.status === 'fulfilled') setter(r.value);
      else {
        setter(null);
        // eslint-disable-next-line no-console
        console.error('[supplier analytics]', r.reason);
      }
    };

    Promise.allSettled([
      supplierAnalyticsService.getMissedSalesKpis(range),
      supplierAnalyticsService.getTimeSeries(range),
      supplierAnalyticsService.getProductBreakdown(range),
      supplierAnalyticsService.getDetail({ ...range, page: 1, pageSize: 100 }),
      supplierAnalyticsService.getQuoteKpis(range),
      supplierAnalyticsService.getRfqKpis(range),
    ]).then(([k, s, p, d, qk, rk]) => {
      apply<MissedSalesKpis>(setKpis)(k as PromiseSettledResult<MissedSalesKpis>);
      apply<TimeSeriesPoint[]>(setSeries)(s as PromiseSettledResult<TimeSeriesPoint[]>);
      apply<ProductBreakdownRow[]>(setProducts)(p as PromiseSettledResult<ProductBreakdownRow[]>);
      apply<DetailRow[]>(setDetail)(d as PromiseSettledResult<DetailRow[]>);
      apply<QuoteKpis>(setQuoteKpis)(qk as PromiseSettledResult<QuoteKpis>);
      apply<RfqKpis>(setRfqKpis)(rk as PromiseSettledResult<RfqKpis>);
    });
    return () => { cancelled = true; };
  }, [range.from, range.to]);

  return (
    <Container size="lg" py="md">
      <Stack gap="lg">
        <Group justify="space-between">
          <Title order={2}>Analytics</Title>
          <Group>
            <DatePickerInput label="From" value={from} onChange={(v) => { if (v && typeof v === 'object') setFrom(v as unknown as Date); }} />
            <DatePickerInput label="To"   value={to}   onChange={(v) => { if (v && typeof v === 'object') setTo(v as unknown as Date); }} />
          </Group>
        </Group>

        <MissedSalesKpiStrip kpis={kpis} />
        <MissedSalesChart points={series} />
        <ProductPriceGapTable rows={products} />
        <MissedSalesDetailTable rows={detail} range={range} />
        <QuoteAnalyticsCard kpis={quoteKpis} />
        <RfqAnalyticsCard kpis={rfqKpis} />
      </Stack>
    </Container>
  );
}
