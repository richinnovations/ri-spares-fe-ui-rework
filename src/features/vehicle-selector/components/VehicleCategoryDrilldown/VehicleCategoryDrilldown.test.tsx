import { render, screen } from '@testing-library/react';
import { VehicleCategoryDrilldown } from './VehicleCategoryDrilldown';
import type { SelectedVehicle } from '../../types/vehicleSelector.types';
import type { VehicleCategoryGroupVm } from '../../utils/groupVehicleCategories';
import { useVehicleCategoryDrilldown } from '../../hooks/useVehicleCategoryDrilldown';

jest.mock('../../hooks/useVehicleCategoryDrilldown');
const mockUseDrilldown = useVehicleCategoryDrilldown as jest.MockedFunction<
  typeof useVehicleCategoryDrilldown
>;

jest.mock('@/features/shared/hooks/usePartImage', () => ({
  usePartImage: () => ({ data: undefined }),
}));

const vehicle: SelectedVehicle = {
  linkageTargetId: 129728,
  ktypeId: 129728,
  makeId: 183,
  makerName: 'Hyundai',
  modelName: 'Sonata',
  variantName: '2.4',
  yearFrom: 2014,
  yearTo: 2019,
  cc: 2359,
  powerHp: 178,
  constructionType: 'Saloon',
};

const group = (overrides: Partial<VehicleCategoryGroupVm> = {}): VehicleCategoryGroupVm => ({
  key: '100002',
  assemblyGroupNodeId: 100002,
  name: 'Braking System',
  slug: 'braking-system',
  imageUrl: null,
  availability: { inStockParts: 2, totalParts: 14, supplierCount: 1 },
  categories: [
    {
      genericArticleId: 82,
      name: 'Brake Disc',
      articleCount: 7,
      imageUrl: null,
      availability: { inStockParts: 1, totalParts: 7, supplierCount: 1 },
    },
    {
      genericArticleId: 83,
      name: 'Brake Caliper',
      articleCount: 4,
      imageUrl: null,
      availability: { inStockParts: 0, totalParts: 4, supplierCount: 0 },
    },
  ],
  ...overrides,
});

const drilldownVm = (
  overrides: Partial<ReturnType<typeof useVehicleCategoryDrilldown>> = {},
): ReturnType<typeof useVehicleCategoryDrilldown> => ({
  groups: [group(), group({ key: 'other', name: 'Body', availability: { inStockParts: 0, totalParts: 3, supplierCount: 0 } })],
  selectedGroup: null,
  openGroup: jest.fn(),
  backToGroups: jest.fn(),
  openCategory: jest.fn(),
  isLoading: false,
  vehicleUnavailable: false,
  isDerivedFit: false,
  ...overrides,
});

describe('VehicleCategoryDrilldown', () => {
  it('renders group tiles without stock badges or counts', () => {
    mockUseDrilldown.mockReturnValue(drilldownVm());

    render(<VehicleCategoryDrilldown vehicle={vehicle} />);

    expect(screen.getByText('Braking System')).toBeInTheDocument();
    expect(screen.getByText('Body')).toBeInTheDocument();
    expect(screen.queryByText(/in stock/)).not.toBeInTheDocument();
    expect(screen.queryByText('No stock')).not.toBeInTheDocument();
  });

  it('renders category tiles without stock badges or counts', () => {
    mockUseDrilldown.mockReturnValue(drilldownVm({ selectedGroup: group() }));

    render(<VehicleCategoryDrilldown vehicle={vehicle} />);

    expect(screen.getByText('Brake Disc')).toBeInTheDocument();
    expect(screen.getByText('Brake Caliper')).toBeInTheDocument();
    expect(screen.queryByText(/in stock/)).not.toBeInTheDocument();
    expect(screen.queryByText('No stock')).not.toBeInTheDocument();
  });
});
