import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PartThumb, type PartThumbProps } from './PartThumb';
import { imageService } from '@/features/shared/services/imageService';

jest.mock('@/features/shared/services/imageService');
const mockedService = imageService as jest.Mocked<typeof imageService>;

const CATEGORY_LOOKUP = {
  image_url: 'http://localhost:8000/static/images/parts/ga_402_800.webp',
  thumb_url: 'http://localhost:8000/static/images/parts/ga_402_160.webp',
  matched: 'part_category' as const,
};

function renderPartThumb(props?: Partial<PartThumbProps>) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <PartThumb alt="part" {...props} />
    </QueryClientProvider>,
  );
}

describe('PartThumb', () => {
  beforeEach(() => jest.clearAllMocks());

  it('renders the product image without any category lookup when src is set', () => {
    renderPartThumb({ src: 'http://example.com/own.jpg', genericArticleId: 402 });
    expect(screen.getByRole('img', { name: 'part' })).toHaveAttribute(
      'src',
      'http://example.com/own.jpg',
    );
    expect(mockedService.partCategoryImage).not.toHaveBeenCalled();
    expect(mockedService.partImageByName).not.toHaveBeenCalled();
  });

  it('fetches by generic article id when there is no src', async () => {
    mockedService.partCategoryImage.mockResolvedValue(CATEGORY_LOOKUP);
    renderPartThumb({ genericArticleId: 402, partName: 'Brake Pad Set' });
    await waitFor(() =>
      expect(screen.getByRole('img', { name: 'part' })).toHaveAttribute(
        'src',
        CATEGORY_LOOKUP.thumb_url,
      ),
    );
    expect(mockedService.partCategoryImage).toHaveBeenCalledWith(402, expect.anything());
    expect(mockedService.partImageByName).not.toHaveBeenCalled();
  });

  it('fetches by part name when there is no src and no id', async () => {
    mockedService.partImageByName.mockResolvedValue(CATEGORY_LOOKUP);
    renderPartThumb({ partName: 'Brake Pad Set' });
    await waitFor(() =>
      expect(mockedService.partImageByName).toHaveBeenCalledWith('Brake Pad Set', expect.anything()),
    );
    await waitFor(() =>
      expect(screen.getByRole('img', { name: 'part' })).toBeInTheDocument(),
    );
  });

  it('prefers the 800px asset with variant="card"', async () => {
    mockedService.partCategoryImage.mockResolvedValue(CATEGORY_LOOKUP);
    renderPartThumb({ genericArticleId: 402, variant: 'card' });
    await waitFor(() =>
      expect(screen.getByRole('img', { name: 'part' })).toHaveAttribute(
        'src',
        CATEGORY_LOOKUP.image_url,
      ),
    );
  });

  it('renders the box icon when the lookup misses entirely', async () => {
    mockedService.partImageByName.mockResolvedValue({
      image_url: null,
      thumb_url: null,
      matched: null,
    });
    const { container } = renderPartThumb({ partName: 'Flux Capacitor' });
    await waitFor(() => expect(mockedService.partImageByName).toHaveBeenCalled());
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(container.querySelector('svg')).toBeInTheDocument();
  });

  it('falls through to the category image when the own image fails to load', async () => {
    mockedService.partCategoryImage.mockResolvedValue(CATEGORY_LOOKUP);
    renderPartThumb({ src: 'http://example.com/broken.jpg', genericArticleId: 402 });
    fireEvent.error(screen.getByRole('img', { name: 'part' }));
    await waitFor(() =>
      expect(screen.getByRole('img', { name: 'part' })).toHaveAttribute(
        'src',
        CATEGORY_LOOKUP.thumb_url,
      ),
    );
  });
});
