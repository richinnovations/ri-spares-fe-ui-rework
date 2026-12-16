import { render, screen, fireEvent } from '@testing-library/react';
import { MantineProvider } from '@mantine/core';
import CategoriesIndexPage from './CategoriesIndexPage';
import type { CategoryGroupsResponse } from '@/features/catalog';

const renderPage = () => render(<CategoriesIndexPage />, { wrapper: MantineProvider });

const mockPush = jest.fn();
let mockGroupParam: string | null = null;
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
  useSearchParams: () => ({ get: (key: string) => (key === 'group' ? mockGroupParam : null) }),
}));

interface MockQueryResult {
  data: CategoryGroupsResponse | undefined;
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
    useCategoryGroups: () => mockQueryResult,
  };
});

const RESPONSE: CategoryGroupsResponse = {
  groups: [
    {
      assemblyGroupNodeId: 100002,
      name: 'Brakes',
      slug: 'brakes',
      imageUrl: null,
      categoryCount: 2,
      availability: { inStockParts: 17, totalParts: 25, supplierCount: 4 },
      categories: [
        {
          genericArticleId: 1,
          name: 'Brake Pads',
          assemblyGroupNodeId: 100002,
          imageUrl: null,
          availability: { inStockParts: 12, totalParts: 15, supplierCount: 3 },
        },
        {
          genericArticleId: 3,
          name: 'Brake Rotors',
          assemblyGroupNodeId: 100002,
          imageUrl: null,
          availability: { inStockParts: 5, totalParts: 10, supplierCount: 2 },
        },
      ],
    },
    {
      assemblyGroupNodeId: 100005,
      name: 'Filters',
      slug: 'filters',
      imageUrl: null,
      categoryCount: 1,
      availability: { inStockParts: 20, totalParts: 24, supplierCount: 5 },
      categories: [
        {
          genericArticleId: 2,
          name: 'Oil Filters',
          assemblyGroupNodeId: 100005,
          imageUrl: null,
          availability: { inStockParts: 20, totalParts: 24, supplierCount: 5 },
        },
      ],
    },
  ],
};

describe('CategoriesIndexPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGroupParam = null;
    mockQueryResult = { data: RESPONSE, isLoading: false, isSuccess: true, isError: false, refetch: mockRefetch };
    Element.prototype.scrollIntoView = jest.fn();
  });

  it('renders one section per assembly group with its categories', () => {
    renderPage();

    expect(screen.getByText('Brakes')).toBeInTheDocument();
    expect(screen.getByText('Filters')).toBeInTheDocument();
    expect(screen.getByText('Brake Pads')).toBeInTheDocument();
    expect(screen.getByText('Brake Rotors')).toBeInTheDocument();
    expect(screen.getByText('Oil Filters')).toBeInTheDocument();
    expect(screen.queryByText(/in stock/)).not.toBeInTheDocument();
  });

  it('anchors each group section by slug for the ?group= deep link', () => {
    const { container } = renderPage();

    expect(container.querySelector('#group-brakes')).toBeInTheDocument();
    expect(container.querySelector('#group-filters')).toBeInTheDocument();
  });

  it('scrolls the deep-linked group into view', () => {
    mockGroupParam = 'filters';

    renderPage();

    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
  });

  it('navigates to the category parts page on tile click', () => {
    renderPage();

    fireEvent.click(screen.getByText('Brake Pads'));

    expect(mockPush).toHaveBeenCalledWith('/categories/1?name=Brake%20Pads');
  });

  it('shows a retryable error panel on failure', () => {
    mockQueryResult = { data: undefined, isLoading: false, isSuccess: false, isError: true, refetch: mockRefetch };

    renderPage();

    expect(screen.getByText("Couldn't load categories.")).toBeInTheDocument();
    fireEvent.click(screen.getByText('Retry'));
    expect(mockRefetch).toHaveBeenCalledTimes(1);
  });

  it('shows an empty message when there are no groups', () => {
    mockQueryResult = {
      data: { groups: [] },
      isLoading: false,
      isSuccess: true,
      isError: false,
      refetch: mockRefetch,
    };

    renderPage();

    expect(screen.getByText('No categories are available right now.')).toBeInTheDocument();
  });
});
