import { act, fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PopularSearchTicker, type PopularSearchTickerProps } from './PopularSearchTicker';
import { searchService } from '@/features/search/services/searchService';
import {
  REDUCED_TICK_MS,
  TICK_MS,
  TYPING_MS,
} from '@/features/search/hooks/usePopularSearchTicker';

jest.mock('@/features/search/services/searchService');
const mockedService = searchService as jest.Mocked<typeof searchService>;

const mockUseReducedMotion = jest.fn((): boolean => false);
jest.mock('@mantine/hooks', () => ({
  ...jest.requireActual('@mantine/hooks'),
  useReducedMotion: () => mockUseReducedMotion(),
}));

function renderTicker(props?: Partial<PopularSearchTickerProps>) {
  const client = new QueryClient();
  return render(
    <QueryClientProvider client={client}>
      <PopularSearchTicker onPick={jest.fn()} {...props} />
    </QueryClientProvider>,
  );
}

describe('PopularSearchTicker', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    mockUseReducedMotion.mockReturnValue(false);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('renders the curated fallback immediately when the API rejects', () => {
    mockedService.getPopularSearches.mockRejectedValue(new Error('down'));

    renderTicker();

    // Prefill happens synchronously on mount — the ticker is never invisible.
    expect(screen.getByRole('button', { name: 'Brake Pad Set' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Oil Filter' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Air Filter' })).toBeInTheDocument();
  });

  it('swaps to API queries on later ticks without clearing the visible feed', async () => {
    mockedService.getPopularSearches.mockResolvedValue([
      'api-one',
      'api-two',
      'api-three',
      'api-four',
    ]);

    renderTicker();

    // Flush the query resolution (microtasks interleaved with timers) so the
    // source list swaps, then run one full tick: typing beat, then the message
    // lands. The prefill consumed indices 0–2, so the first arrival from the
    // 4-item API list is index 3.
    await act(async () => {
      await jest.advanceTimersByTimeAsync(TICK_MS + TYPING_MS + 50);
    });

    expect(screen.getByRole('button', { name: 'api-four' })).toBeInTheDocument();
    // Previously visible fallback rows are still there — the feed never resets.
    expect(screen.getByRole('button', { name: 'Oil Filter' })).toBeInTheDocument();
  });

  it('calls onPick with the pill text on click', () => {
    mockedService.getPopularSearches.mockResolvedValue([]);
    const onPick = jest.fn();

    renderTicker({ onPick });

    fireEvent.click(screen.getByRole('button', { name: 'Brake Pad Set' }));
    expect(onPick).toHaveBeenCalledWith('Brake Pad Set');
  });

  it('cycles the whole window as a crossfade under reduced motion', () => {
    mockedService.getPopularSearches.mockResolvedValue([]);
    mockUseReducedMotion.mockReturnValue(true);

    renderTicker();

    expect(screen.getAllByRole('button')).toHaveLength(3);
    expect(screen.getByRole('button', { name: 'Brake Pad Set' })).toBeInTheDocument();

    act(() => {
      jest.advanceTimersByTime(REDUCED_TICK_MS + 50);
    });

    // The window advanced to the next three queries — always exactly three rows,
    // never a mid-transition fourth row or typing indicator.
    expect(screen.getAllByRole('button')).toHaveLength(3);
    expect(screen.getByRole('button', { name: 'Spark Plug' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Brake Pad Set' })).not.toBeInTheDocument();
  });

  it('renders a single chip in the compact variant', () => {
    mockedService.getPopularSearches.mockResolvedValue([]);

    renderTicker({ variant: 'compact' });

    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Brake Pad Set' })).toBeInTheDocument();
  });
});
