import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import CategorySection from './CategorySection';
import type { GarageVehicle } from '@/features/garage/types/garage.types';
import type {
  CategoryGroupsResponse,
  GarageCategoriesResponse,
} from '@/features/catalog';

const mockPush = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
}));

let mockIsLoggedIn = false;
jest.mock('@/lib/api/auth', () => ({
  getSession: () => ({ loggedIn: mockIsLoggedIn, name: null, email: null, role: null }),
}));

let mockGarageItems: GarageVehicle[] = [];
let mockGarageStatus: 'idle' | 'loading' | 'ready' | 'error' = 'idle';
jest.mock('@/store/hooks', () => ({
  useAppSelector: (selector: (s: unknown) => unknown) =>
    selector({ garage: { items: mockGarageItems, status: mockGarageStatus, error: null } }),
  useAppDispatch: () => jest.fn(),
}));

jest.mock('@/features/shared/hooks/useVehicleImage', () => ({
  useCategoryGroupImages: () => ({ data: undefined }),
}));

let mockGroupsResult: {
  data: CategoryGroupsResponse | undefined;
  isLoading: boolean;
  isSuccess: boolean;
  isError: boolean;
};
let mockGarageResult: {
  data: GarageCategoriesResponse | undefined;
  isLoading: boolean;
  isSuccess: boolean;
  isError: boolean;
};
jest.mock('@/features/catalog', () => ({
  useCategoryGroups: () => mockGroupsResult,
  useGarageCategories: () => mockGarageResult,
}));

const LOADING = { data: undefined, isLoading: true, isSuccess: false, isError: false };
const ERRORED = { data: undefined, isLoading: false, isSuccess: false, isError: true };
const EMPTY_DISABLED = { data: undefined, isLoading: false, isSuccess: false, isError: false };

const GROUPS: CategoryGroupsResponse = {
  groups: [
    {
      assemblyGroupNodeId: 100005,
      name: 'Filters',
      slug: 'filters',
      imageUrl: null,
      categoryCount: 3,
      availability: { inStockParts: 20, totalParts: 30, supplierCount: 4 },
      categories: [],
    },
  ],
};

const vehicle = (overrides: Partial<GarageVehicle> = {}): GarageVehicle => ({
  id: 'v1',
  makerName: 'Toyota',
  modelSeriesName: 'Corolla',
  variantDisplay: null,
  year: 2020,
  vinNumber: null,
  fuelType: null,
  ktypeId: null,
  linkageTargetId: 10,
  linkageTargetType: 'P',
  imageUrl: null,
  verificationStatus: 'UNVERIFIED',
  verifiedAt: null,
  createdAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
});

const garageResponse = (): GarageCategoriesResponse => ({
  scope: 'garage',
  computedAt: null,
  vehicles: [{ id: 'v1', label: 'Toyota Corolla', linkageTargetId: 10 }],
  categories: [
    {
      genericArticleId: 2,
      name: 'Brake Pads',
      groupName: 'Brakes',
      groupSlug: 'brakes',
      assemblyGroupNodeId: 100002,
      imageUrl: null,
      groupImageUrl: null,
      inStockItems: 8,
      distinctParts: 2,
      minPrice: '199.00',
      currency: 'INR',
      vehicleIds: ['v1'],
    },
  ],
});

const renderComponent = () =>
  render(
    <MantineProvider>
      <CategorySection />
    </MantineProvider>,
  );

describe('CategorySection', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockIsLoggedIn = false;
    mockGarageItems = [];
    mockGarageStatus = 'idle';
    mockGroupsResult = { ...LOADING };
    mockGarageResult = { ...EMPTY_DISABLED };
  });

  it('shows skeleton tiles while the active query is loading', () => {
    mockGroupsResult = { ...LOADING };

    const { container } = renderComponent();

    expect(container.querySelectorAll('[aria-hidden="true"]').length).toBeGreaterThanOrEqual(10);
    expect(screen.queryByText('Filters')).not.toBeInTheDocument();
  });

  it('renders assembly-group tiles in market mode and deep-links to the group section', async () => {
    mockGroupsResult = { data: GROUPS, isLoading: false, isSuccess: true, isError: false };

    renderComponent();

    const tile = await screen.findByText('Filters');
    expect(screen.getByText('3 categories')).toBeInTheDocument();
    expect(screen.queryByText(/in stock/)).not.toBeInTheDocument();

    fireEvent.click(tile);
    expect(mockPush).toHaveBeenCalledWith('/categories?group=filters');
  });

  it('defaults to garage view when garage-personalized data arrives, and the toggle switches to market', async () => {
    mockIsLoggedIn = true;
    mockGarageStatus = 'ready';
    mockGarageItems = [vehicle()];

    mockGroupsResult = { data: GROUPS, isLoading: false, isSuccess: true, isError: false };
    mockGarageResult = { data: garageResponse(), isLoading: false, isSuccess: true, isError: false };

    renderComponent();

    await screen.findByText('Brake Pads');
    expect(screen.getByText('Fits 1 of your vehicles')).toBeInTheDocument();
    expect(screen.queryByText('3 categories')).not.toBeInTheDocument();

    fireEvent.click(screen.getByText('All categories'));

    expect(await screen.findByText('Filters')).toBeInTheDocument();
    expect(screen.queryByText('Brake Pads')).not.toBeInTheDocument();
  });

  it('defaults to market tiles when the garage response is scope garage but has zero categories', async () => {
    mockIsLoggedIn = true;
    mockGarageStatus = 'ready';
    mockGarageItems = [vehicle()];

    mockGroupsResult = { data: GROUPS, isLoading: false, isSuccess: true, isError: false };
    mockGarageResult = {
      data: { ...garageResponse(), categories: [] },
      isLoading: false,
      isSuccess: true,
      isError: false,
    };

    renderComponent();

    expect(await screen.findByText('Filters')).toBeInTheDocument();
    expect(screen.getByText('For my vehicles')).toBeInTheDocument();
  });

  it('shows a friendly empty state (not a blank grid) when manually toggled to an empty garage view', async () => {
    mockIsLoggedIn = true;
    mockGarageStatus = 'ready';
    mockGarageItems = [vehicle()];

    mockGroupsResult = { data: GROUPS, isLoading: false, isSuccess: true, isError: false };
    mockGarageResult = {
      data: { ...garageResponse(), categories: [] },
      isLoading: false,
      isSuccess: true,
      isError: false,
    };

    renderComponent();
    await screen.findByText('Filters');

    fireEvent.click(screen.getByText('For my vehicles'));

    expect(
      await screen.findByText('No categories match your garage vehicles yet'),
    ).toBeInTheDocument();
    expect(screen.queryByText('Filters')).not.toBeInTheDocument();
  });

  it('shows the static legacy fallback when both queries error', async () => {
    mockGroupsResult = { ...ERRORED };
    mockGarageResult = { ...EMPTY_DISABLED };

    renderComponent();

    const filters = await screen.findByText('Filters');
    fireEvent.click(filters);
    expect(mockPush).toHaveBeenCalledWith('/search?q=Filters&mode=vin_parts');
  });

  it('hides the toggle when there is no garage context', async () => {
    mockGroupsResult = {
      data: { groups: [] },
      isLoading: false,
      isSuccess: true,
      isError: false,
    };

    renderComponent();

    await waitFor(() => expect(screen.queryByText('For my vehicles')).not.toBeInTheDocument());
  });
});
