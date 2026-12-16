import { fitmentService } from '../fitmentService';
import mainApi from '@/lib/api/mainApi';

jest.mock('@/lib/api/mainApi', () => ({
    __esModule: true,
    default: { post: jest.fn() },
}));

const mockedPost = (mainApi as unknown as { post: jest.Mock }).post;

describe('fitmentService.checkCompatibility', () => {
    beforeEach(() => jest.clearAllMocks());

    it('posts the part number and canonical vehicle ref, unwrapping data', async () => {
        const data = { fitmentAvailable: true, verdict: null };
        mockedPost.mockResolvedValue({ data: { success: true, data } });

        const out = await fitmentService.checkCompatibility('1004430', {
            linkageTargetId: 129728,
            kTypeId: 129728,
            linkageTargetType: 'P',
        });

        expect(out).toEqual(data);
        expect(mockedPost).toHaveBeenCalledWith(
            '/catalog/check-compatibility',
            {
                partNumber: '1004430',
                vehicle: { linkageTargetId: 129728, kTypeId: 129728, linkageTargetType: 'P' },
            },
            expect.objectContaining({}),
        );
    });
});
