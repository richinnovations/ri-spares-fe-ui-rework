import { render, screen } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import { MissedSalesKpiStrip } from './MissedSalesKpiStrip';

function renderWith(ui: React.ReactElement) {
  return render(<MantineProvider>{ui}</MantineProvider>);
}

describe('MissedSalesKpiStrip', () => {
  it('renders skeletons when kpis is null', () => {
    renderWith(<MissedSalesKpiStrip kpis={null} />);
    expect(screen.getAllByText('—')).toHaveLength(4);
  });

  it('formats numeric values', () => {
    renderWith(
      <MissedSalesKpiStrip
        kpis={{
          lostOrders: 12, lostRevenue: 1234.5, avgPriceGap: 5.25,
          exposureCount: 678, currency: 'USD',
        }}
      />,
    );
    expect(screen.getByText('12')).toBeInTheDocument();
    expect(screen.getByText(/1,234\.50/)).toBeInTheDocument();
    expect(screen.getByText('678')).toBeInTheDocument();
  });
});
