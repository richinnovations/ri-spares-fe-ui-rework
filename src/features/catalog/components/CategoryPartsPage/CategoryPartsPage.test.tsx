import { render, screen, fireEvent } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import CategoryPartsPage from './CategoryPartsPage';
import type { GarageVehicle } from '@/features/garage/types/garage.types';
import type { CategoryPart, CategoryPartsResponse } from '@/features/catalog';

const renderPage = () => render(<CategoryPartsPage />, { wrapper: MantineProvider });

const mockPush = jest.fn();
let mockParamsId = '5';
let mockSearchParams: Record<string, string>;
jest.mock('next/navigation', () => ({
  useParams: () => ({ id: mockParamsId }),
  useSearchParams: () => ({ get: (key: string) => mockSearchParams[key] ?? null }),
  useRouter: () => ({ push: mockPush }),
}));

let mockIsLoggedIn = true;
jest.mock('@/lib/api/auth', () => ({
  getSession: () => ({ loggedIn: mockIsLoggedIn, name: null, email: null, role: null }),
}));

let mockGarageItems: GarageVehicle[] = [];
const mockDispatch = jest.fn();
jest.mock('@/store/hooks', () => ({
  useAppSelector: (selector: (s: unknown) => unknown) =>
    selector({ garage: { items: mockGarageItems, status: 'ready', error: null } }),
  useAppDispatch: () => mockDispatch,
}));

jest.mock('@/features/shared/hooks/usePartImage', () => ({
  usePartImage: () => ({ data: undefined }),
}));

interface MockQueryResult {
  data: CategoryPartsResponse | undefined;
  isLoading: boolean;
  isSuccess: boolean;
  isError: boolean;
  refetch: jest.Mock;
}

let mockQueryResult: MockQueryResult;
const mockRefetch = jest.fn();

jest.mock('@/features/catalog', () => {
  const actual = jest.requireActual('@/features/catalog');
  return {
    ...actual,
    useCategoryParts: () => mockQueryResult,
  };
});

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

const secondVehicle = vehicle({
  id: 'v2',
  makerName: 'Honda',
  modelSeriesName: 'Civic',
  linkageTargetId: 20,
  createdAt: '2026-01-02T00:00:00.000Z',
});

const part = (overrides: Partial<CategoryPart> = {}): CategoryPart => ({
  partNumber: 'P-1',
  partName: 'Brake Pad Set',
  brandName: 'Bosch',
  genericArticleId: 1,
  fitsLinkageTargetIds: [10],
  offers: [
    {
      catalogItemId: 'cat-1',
      supplierId: 'sup-1',
      supplierName: 'Acme',
      isAdminInventory: false,
      condition: 'NEW',
      price: '100.00',
      currency: 'INR',
      quantityAvailable: 5,
    },
  ],
  bestPrice: '100.00',
  totalQuantity: 5,
  inStock: true,
  ...overrides,
});

const response = (overrides: Partial<CategoryPartsResponse> = {}): CategoryPartsResponse => ({
  category: {
    genericArticleId: 5,
    name: 'Brake Pads',
    groupName: 'Brakes',
    groupSlug: 'brakes',
    imageUrl: null,
  },
  fitmentAvailable: true,
  counts: { inStock: 1, total: 1 },
  parts: [part()],
  ...overrides,
});

const success = (data: CategoryPartsResponse): MockQueryResult => ({
  data,
  isLoading: false,
  isSuccess: true,
  isError: false,
  refetch: mockRefetch,
});

describe('CategoryPartsPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockParamsId = '5';
    mockSearchParams = { name: 'Brake Pads' };
    mockIsLoggedIn = true;
    mockGarageItems = [vehicle(), secondVehicle];
    mockQueryResult = success(response());
  });

  it('shows the fitment filter bar and filters parts client-side by which vehicle they fit', () => {
    mockQueryResult = success(
      response({
        parts: [
          part({ partNumber: 'fits-v1', fitsLinkageTargetIds: [10] }),
          part({ partNumber: 'fits-v2', fitsLinkageTargetIds: [20] }),
        ],
      }),
    );

    renderPage();

    expect(screen.getByText('Toyota Corolla (2020)')).toBeInTheDocument();
    expect(screen.getByText('fits-v1')).toBeInTheDocument();
    expect(screen.getByText('fits-v2')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Toyota Corolla (2020)'));

    expect(screen.getByText('fits-v1')).toBeInTheDocument();
    expect(screen.queryByText('fits-v2')).not.toBeInTheDocument();
  });

  it('hides the filter bar when the server reports fitment as unavailable', () => {
    mockQueryResult = success(response({ fitmentAvailable: false }));

    renderPage();

    expect(screen.queryByText('All parts')).not.toBeInTheDocument();
    expect(screen.queryByText('Toyota Corolla (2020)')).not.toBeInTheDocument();
  });

  it('hides the filter bar for a guest (no garage context)', () => {
    mockIsLoggedIn = false;

    renderPage();

    expect(screen.queryByText('All parts')).not.toBeInTheDocument();
  });

  it('retries the query when Retry is clicked', () => {
    mockQueryResult = { data: undefined, isLoading: false, isSuccess: false, isError: true, refetch: mockRefetch };

    renderPage();

    fireEvent.click(screen.getByText('Retry'));

    expect(mockRefetch).toHaveBeenCalledTimes(1);
  });

  it('shows the empty-category message with a link back to /categories', () => {
    mockQueryResult = success(response({ parts: [], counts: { inStock: 0, total: 0 } }));

    renderPage();

    expect(screen.getByText('This category has no parts yet.')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Browse all categories'));

    expect(mockPush).toHaveBeenCalledWith('/categories');
  });

  it('shows parts as estimated fits when the handed-off vehicle has no per-part fitment data', () => {
    // Regression: vehicle-selector handoff (`vc`) pre-presses the vehicle chip, but
    // internal part numbers never match TecDoc fitment refs, so every part arrives
    // with an empty fitsLinkageTargetIds. The page must fall back to the estimated-fit
    // view instead of stranding the user on "No parts match this filter."
    mockSearchParams = {
      name: 'Brake Disc',
      vc: JSON.stringify({
        ktype_id: 129728,
        linkage_target_id: 999,
        maker_name: 'Hyundai',
        model_series_name: 'Sonata',
        variant_display: '2.4',
      }),
    };
    mockQueryResult = success(
      response({
        parts: [part({ partNumber: 'PLQ-1004', fitsLinkageTargetIds: [] })],
      }),
    );

    renderPage();

    expect(screen.queryByText('No parts match this filter.')).not.toBeInTheDocument();
    expect(screen.getByText('PLQ-1004')).toBeInTheDocument();
    expect(screen.getByText(/Estimated fit/)).toBeInTheDocument();
  });

  it('keeps the strict empty state when other parts do carry per-part fitment data', () => {
    // Guard: the estimated-fit fallback must only trigger when fitment data is
    // absent for the whole payload — a category with real fitment links keeps
    // strict chip filtering and its legitimate empty state.
    mockSearchParams = {
      name: 'Brake Disc',
      vc: JSON.stringify({ linkage_target_id: 999 }),
    };
    mockQueryResult = success(
      response({
        parts: [part({ partNumber: 'fits-v2-only', fitsLinkageTargetIds: [20] })],
      }),
    );

    renderPage();

    expect(screen.getByText('No parts match this filter.')).toBeInTheDocument();
    expect(screen.queryByText('fits-v2-only')).not.toBeInTheDocument();
  });

  it('shows the filtered-empty message and clears back to all parts', () => {
    mockQueryResult = success(
      response({ parts: [part({ partNumber: 'only-v2', fitsLinkageTargetIds: [20] })] }),
    );

    renderPage();

    fireEvent.click(screen.getByText('Toyota Corolla (2020)'));

    expect(screen.getByText('No parts match this filter.')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Clear filters'));

    expect(screen.getByText('only-v2')).toBeInTheDocument();
  });
});
