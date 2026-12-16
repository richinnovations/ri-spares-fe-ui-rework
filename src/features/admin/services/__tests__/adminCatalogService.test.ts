/**
 * Unit Tests for adminCatalogService
 * 
 * Tests all 7 API methods with success and error scenarios.
 */

import axios from 'axios';
import { adminCatalogService } from '../adminCatalogService';
import type {
  CatalogItem,
  PaginatedCatalog,
  CreateCatalogItemBody,
  UpdateCatalogItemBody,
  CatalogUploadResult,
} from '../../types/admin.types';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('adminCatalogService', () => {
  const API_BASE = 'http://localhost:3001';

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('listCatalog', () => {
    it('should fetch paginated catalog successfully', async () => {
      const mockResponse: PaginatedCatalog = {
        items: [
          {
            id: '1',
            partNumber: 'PART-001',
            partName: 'Test Part',
            supplierSku: 'SKU-001',
            listPrice: '100.00',
            currency: 'USD',
            isActive: true,
            createdAt: '2024-01-01',
            updatedAt: '2024-01-01',
          },
        ],
        pagination: {
          page: 1,
          limit: 20,
          total: 1,
          totalPages: 1,
        },
      };

      mockedAxios.get.mockResolvedValueOnce({
        data: { success: true, data: mockResponse },
      });

      const result = await adminCatalogService.listCatalog(1, 20);

      expect(mockedAxios.get).toHaveBeenCalledWith(
        `${API_BASE}/api/admin/catalog`,
        { params: { page: 1, limit: 20 }, withCredentials: true }
      );
      expect(result).toEqual(mockResponse);
    });

    it('should use default pagination values', async () => {
      const mockResponse: PaginatedCatalog = {
        items: [],
        pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
      };

      mockedAxios.get.mockResolvedValueOnce({
        data: { success: true, data: mockResponse },
      });

      await adminCatalogService.listCatalog();

      expect(mockedAxios.get).toHaveBeenCalledWith(
        `${API_BASE}/api/admin/catalog`,
        { params: { page: 1, limit: 20 }, withCredentials: true }
      );
    });

    it('should handle errors', async () => {
      const error = new Error('Network error');
      mockedAxios.get.mockRejectedValueOnce(error);

      await expect(adminCatalogService.listCatalog()).rejects.toThrow('Network error');
    });
  });

  describe('getAllCatalogItems', () => {
    it('should fetch all catalog items successfully', async () => {
      const mockItems: CatalogItem[] = [
        {
          id: '1',
          partNumber: 'PART-001',
          partName: 'Test Part 1',
          supplierSku: 'SKU-001',
          listPrice: '100.00',
          currency: 'USD',
          isActive: true,
          createdAt: '2024-01-01',
          updatedAt: '2024-01-01',
        },
        {
          id: '2',
          partNumber: 'PART-002',
          partName: 'Test Part 2',
          supplierSku: 'SKU-002',
          listPrice: '200.00',
          currency: 'USD',
          isActive: true,
          createdAt: '2024-01-01',
          updatedAt: '2024-01-01',
        },
      ];

      mockedAxios.get.mockResolvedValueOnce({ data: mockItems });

      const result = await adminCatalogService.getAllCatalogItems();

      expect(mockedAxios.get).toHaveBeenCalledWith(
        `${API_BASE}/api/admin/catalog/items`,
        { withCredentials: true }
      );
      expect(result).toEqual(mockItems);
    });

    it('should handle errors', async () => {
      mockedAxios.get.mockRejectedValueOnce(new Error('Failed to fetch'));

      await expect(adminCatalogService.getAllCatalogItems()).rejects.toThrow();
    });
  });

  describe('getCatalogItem', () => {
    it('should fetch single catalog item successfully', async () => {
      const mockItem: CatalogItem = {
        id: '1',
        partNumber: 'PART-001',
        partName: 'Test Part',
        supplierSku: 'SKU-001',
        listPrice: '100.00',
        currency: 'USD',
        isActive: true,
        createdAt: '2024-01-01',
        updatedAt: '2024-01-01',
      };

      mockedAxios.get.mockResolvedValueOnce({
        data: { success: true, data: mockItem },
      });

      const result = await adminCatalogService.getCatalogItem('1');

      expect(mockedAxios.get).toHaveBeenCalledWith(
        `${API_BASE}/api/admin/catalog/1`,
        { withCredentials: true }
      );
      expect(result).toEqual(mockItem);
    });

    it('should handle not found error', async () => {
      mockedAxios.get.mockRejectedValueOnce({
        response: { status: 404, data: { message: 'Item not found' } },
      });

      await expect(adminCatalogService.getCatalogItem('999')).rejects.toMatchObject({
        response: { status: 404 },
      });
    });
  });

  describe('createCatalogItem', () => {
    it('should create catalog item successfully', async () => {
      const createBody: CreateCatalogItemBody = {
        partNumber: 'PART-NEW',
        partName: 'New Part',
        supplierSku: 'SKU-NEW',
        listPrice: 150.00,
        currency: 'USD',
      };

      const mockCreatedItem: CatalogItem = {
        id: 'new-id',
        ...createBody,
        listPrice: '150.00',
        isActive: true,
        createdAt: '2024-01-01',
        updatedAt: '2024-01-01',
      };

      mockedAxios.post.mockResolvedValueOnce({
        data: { success: true, data: mockCreatedItem },
      });

      const result = await adminCatalogService.createCatalogItem(createBody);

      expect(mockedAxios.post).toHaveBeenCalledWith(
        `${API_BASE}/api/admin/catalog/item`,
        createBody,
        { withCredentials: true }
      );
      expect(result).toEqual(mockCreatedItem);
    });

    it('should handle duplicate part number error', async () => {
      const createBody: CreateCatalogItemBody = {
        partNumber: 'PART-DUP',
        partName: 'Duplicate Part',
        listPrice: 100.00,
      };

      mockedAxios.post.mockRejectedValueOnce({
        response: { status: 409, data: { message: 'Part number already exists' } },
      });

      await expect(adminCatalogService.createCatalogItem(createBody)).rejects.toMatchObject({
        response: { status: 409 },
      });
    });

    it('should handle validation errors', async () => {
      const invalidBody: CreateCatalogItemBody = {
        partNumber: '',
        partName: 'Invalid',
        listPrice: -10,
      };

      mockedAxios.post.mockRejectedValueOnce({
        response: { status: 400, data: { message: 'Validation failed' } },
      });

      await expect(adminCatalogService.createCatalogItem(invalidBody)).rejects.toMatchObject({
        response: { status: 400 },
      });
    });
  });

  describe('updateCatalogItem', () => {
    it('should update catalog item successfully', async () => {
      const updateBody: UpdateCatalogItemBody = {
        partName: 'Updated Part Name',
        listPrice: 200.00,
      };

      const mockUpdatedItem: CatalogItem = {
        id: '1',
        partNumber: 'PART-001',
        partName: 'Updated Part Name',
        supplierSku: 'SKU-001',
        listPrice: '200.00',
        currency: 'USD',
        isActive: true,
        createdAt: '2024-01-01',
        updatedAt: '2024-01-02',
      };

      mockedAxios.patch.mockResolvedValueOnce({
        data: { success: true, data: mockUpdatedItem },
      });

      const result = await adminCatalogService.updateCatalogItem('1', updateBody);

      expect(mockedAxios.patch).toHaveBeenCalledWith(
        `${API_BASE}/api/admin/catalog/item/1`,
        updateBody,
        { withCredentials: true }
      );
      expect(result).toEqual(mockUpdatedItem);
    });

    it('should handle not found error', async () => {
      mockedAxios.patch.mockRejectedValueOnce({
        response: { status: 404, data: { message: 'Item not found' } },
      });

      await expect(
        adminCatalogService.updateCatalogItem('999', { partName: 'Test' })
      ).rejects.toMatchObject({
        response: { status: 404 },
      });
    });
  });

  describe('deleteCatalogItem', () => {
    it('should soft delete catalog item successfully', async () => {
      mockedAxios.delete.mockResolvedValueOnce({ data: { success: true } });

      await adminCatalogService.deleteCatalogItem('1', false);

      expect(mockedAxios.delete).toHaveBeenCalledWith(
        `${API_BASE}/api/admin/catalog/item/1`,
        { params: { hard: false }, withCredentials: true }
      );
    });

    it('should hard delete catalog item successfully', async () => {
      mockedAxios.delete.mockResolvedValueOnce({ data: { success: true } });

      await adminCatalogService.deleteCatalogItem('1', true);

      expect(mockedAxios.delete).toHaveBeenCalledWith(
        `${API_BASE}/api/admin/catalog/item/1`,
        { params: { hard: true }, withCredentials: true }
      );
    });

    it('should use soft delete by default', async () => {
      mockedAxios.delete.mockResolvedValueOnce({ data: { success: true } });

      await adminCatalogService.deleteCatalogItem('1');

      expect(mockedAxios.delete).toHaveBeenCalledWith(
        `${API_BASE}/api/admin/catalog/item/1`,
        { params: { hard: false }, withCredentials: true }
      );
    });

    it('should handle not found error', async () => {
      mockedAxios.delete.mockRejectedValueOnce({
        response: { status: 404, data: { message: 'Item not found' } },
      });

      await expect(adminCatalogService.deleteCatalogItem('999')).rejects.toMatchObject({
        response: { status: 404 },
      });
    });
  });

  describe('uploadCatalog', () => {
    it('should upload catalog file successfully', async () => {
      const mockFile = new File(['test'], 'catalog.csv', { type: 'text/csv' });
      const mockResult: CatalogUploadResult = {
        total: 10,
        processed: 10,
        failed: 0,
        errors: [],
      };

      mockedAxios.post.mockResolvedValueOnce({ data: mockResult });

      const result = await adminCatalogService.uploadCatalog(mockFile);

      expect(mockedAxios.post).toHaveBeenCalledWith(
        `${API_BASE}/api/admin/catalog/upload`,
        expect.any(FormData),
        {
          headers: { 'Content-Type': 'multipart/form-data' },
          withCredentials: true,
        }
      );
      expect(result).toEqual(mockResult);
    });

    it('should handle partial upload success', async () => {
      const mockFile = new File(['test'], 'catalog.csv', { type: 'text/csv' });
      const mockResult: CatalogUploadResult = {
        total: 10,
        processed: 7,
        failed: 3,
        errors: ['Row 2: Invalid price', 'Row 5: Duplicate part number', 'Row 8: Missing field'],
      };

      mockedAxios.post.mockResolvedValueOnce({ data: mockResult });

      const result = await adminCatalogService.uploadCatalog(mockFile);

      expect(result.failed).toBe(3);
      expect(result.errors).toHaveLength(3);
    });

    it('should handle upload errors', async () => {
      const mockFile = new File(['test'], 'catalog.csv', { type: 'text/csv' });

      mockedAxios.post.mockRejectedValueOnce({
        response: { status: 400, data: { message: 'Invalid file format' } },
      });

      await expect(adminCatalogService.uploadCatalog(mockFile)).rejects.toMatchObject({
        response: { status: 400 },
      });
    });
  });
});
