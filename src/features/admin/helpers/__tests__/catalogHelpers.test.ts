/**
 * Unit Tests for catalogHelpers
 * 
 * Tests all helper functions with various edge cases.
 */

import {
  formatPrice,
  parsePrice,
  validatePartNumber,
  validateListPrice,
  validateCatalogItem,
  formatCatalogStatus,
  getCatalogStatusColor,
  formatCatalogDate,
  generateSku,
  canDeleteCatalogItem,
  parseCatalogUploadErrors,
  validateUploadFile,
  formatUploadSummary,
  getUploadResultColor,
  sanitizePartNumber,
  comparePartNumbers,
} from '../catalogHelpers';

describe('catalogHelpers', () => {
  describe('formatPrice', () => {
    it('should format number price correctly', () => {
      expect(formatPrice(100)).toBe('$100.00');
      expect(formatPrice(1234.56)).toBe('$1,234.56');
      expect(formatPrice(0.99)).toBe('$0.99');
    });

    it('should format string price correctly', () => {
      expect(formatPrice('100')).toBe('$100.00');
      expect(formatPrice('1234.56')).toBe('$1,234.56');
    });

    it('should handle different currencies', () => {
      expect(formatPrice(100, 'EUR')).toBe('€100.00');
      expect(formatPrice(100, 'GBP')).toBe('£100.00');
    });

    it('should handle invalid prices', () => {
      expect(formatPrice('invalid')).toBe('-');
      expect(formatPrice(NaN)).toBe('-');
    });

    it('should fallback for invalid currency', () => {
      expect(formatPrice(100, 'XXX')).toBe('XXX 100.00');
    });
  });

  describe('parsePrice', () => {
    it('should parse valid price strings', () => {
      expect(parsePrice('$100.00')).toBe(100);
      expect(parsePrice('1,234.56')).toBe(1234.56);
      expect(parsePrice('€50.99')).toBe(50.99);
    });

    it('should handle negative prices', () => {
      expect(parsePrice('-100.00')).toBe(-100);
    });

    it('should return null for invalid strings', () => {
      expect(parsePrice('invalid')).toBeNull();
      expect(parsePrice('')).toBeNull();
    });
  });

  describe('validatePartNumber', () => {
    it('should validate correct part numbers', () => {
      expect(validatePartNumber('PART-001')).toEqual({ valid: true });
      expect(validatePartNumber('ABC123')).toEqual({ valid: true });
      expect(validatePartNumber('TEST_PART')).toEqual({ valid: true });
    });

    it('should reject empty part numbers', () => {
      expect(validatePartNumber('')).toEqual({
        valid: false,
        error: 'Part number is required',
      });
      expect(validatePartNumber('   ')).toEqual({
        valid: false,
        error: 'Part number is required',
      });
    });

    it('should reject part numbers that are too long', () => {
      const longPartNumber = 'A'.repeat(101);
      expect(validatePartNumber(longPartNumber)).toEqual({
        valid: false,
        error: 'Part number must be 100 characters or less',
      });
    });

    it('should reject part numbers with invalid characters', () => {
      expect(validatePartNumber('PART@001')).toEqual({
        valid: false,
        error: 'Part number can only contain letters, numbers, dashes, and underscores',
      });
      expect(validatePartNumber('PART 001')).toEqual({
        valid: false,
        error: 'Part number can only contain letters, numbers, dashes, and underscores',
      });
    });
  });

  describe('validateListPrice', () => {
    it('should validate correct prices', () => {
      expect(validateListPrice(100)).toEqual({ valid: true });
      expect(validateListPrice(0.01)).toEqual({ valid: true });
      expect(validateListPrice('99.99')).toEqual({ valid: true });
    });

    it('should reject invalid prices', () => {
      expect(validateListPrice('invalid')).toEqual({
        valid: false,
        error: 'Price must be a valid number',
      });
    });

    it('should reject negative prices', () => {
      expect(validateListPrice(-10)).toEqual({
        valid: false,
        error: 'Price cannot be negative',
      });
    });

    it('should reject zero prices', () => {
      expect(validateListPrice(0)).toEqual({
        valid: false,
        error: 'Price must be greater than zero',
      });
    });

    it('should reject prices with too many decimal places', () => {
      expect(validateListPrice(99.999)).toEqual({
        valid: false,
        error: 'Price can have at most 2 decimal places',
      });
    });

    it('should reject unreasonably high prices', () => {
      expect(validateListPrice(1000001)).toEqual({
        valid: false,
        error: 'Price seems unreasonably high. Please verify.',
      });
    });
  });

  describe('validateCatalogItem', () => {
    it('should validate correct catalog item', () => {
      const result = validateCatalogItem({
        partNumber: 'PART-001',
        partName: 'Test Part',
        supplierSku: 'SKU-001',
        listPrice: 100,
        currency: 'USD',
      });

      expect(result.valid).toBe(true);
      expect(result.errors).toEqual({});
    });

    it('should collect multiple validation errors', () => {
      const result = validateCatalogItem({
        partNumber: '',
        partName: 'A'.repeat(256),
        supplierSku: 'B'.repeat(101),
        listPrice: -10,
        currency: 'US',
      });

      expect(result.valid).toBe(false);
      expect(result.errors.partNumber).toBeDefined();
      expect(result.errors.partName).toBeDefined();
      expect(result.errors.supplierSku).toBeDefined();
      expect(result.errors.listPrice).toBeDefined();
      expect(result.errors.currency).toBeDefined();
    });

    it('should allow optional fields', () => {
      const result = validateCatalogItem({
        partNumber: 'PART-001',
        listPrice: 100,
      });

      expect(result.valid).toBe(true);
    });
  });

  describe('formatCatalogStatus', () => {
    it('should format active status', () => {
      expect(formatCatalogStatus(true)).toBe('Active');
    });

    it('should format inactive status', () => {
      expect(formatCatalogStatus(false)).toBe('Inactive');
    });
  });

  describe('getCatalogStatusColor', () => {
    it('should return green for active', () => {
      expect(getCatalogStatusColor(true)).toBe('green');
    });

    it('should return gray for inactive', () => {
      expect(getCatalogStatusColor(false)).toBe('gray');
    });
  });

  describe('formatCatalogDate', () => {
    it('should format valid dates', () => {
      expect(formatCatalogDate('2024-01-15')).toBe('Jan 15, 2024');
      expect(formatCatalogDate('2024-12-31')).toBe('Dec 31, 2024');
    });

    it('should handle invalid dates', () => {
      expect(formatCatalogDate('invalid')).toBe('-');
      expect(formatCatalogDate('')).toBe('-');
    });
  });

  describe('generateSku', () => {
    it('should generate SKU with default prefix', () => {
      expect(generateSku('PART-001')).toBe('ORG-PART001');
    });

    it('should generate SKU with custom prefix', () => {
      expect(generateSku('PART-001', 'CUSTOM')).toBe('CUSTOM-PART001');
    });

    it('should clean special characters', () => {
      expect(generateSku('PART@#$001')).toBe('ORG-PART001');
    });

    it('should convert to uppercase', () => {
      expect(generateSku('part-001')).toBe('ORG-PART001');
    });
  });

  describe('canDeleteCatalogItem', () => {
    it('should allow soft delete for active items', () => {
      const result = canDeleteCatalogItem({ isActive: true }, false);
      expect(result.canDelete).toBe(true);
    });

    it('should allow soft delete for inactive items', () => {
      const result = canDeleteCatalogItem({ isActive: false }, false);
      expect(result.canDelete).toBe(true);
    });

    it('should reject hard delete for active items', () => {
      const result = canDeleteCatalogItem({ isActive: true }, true);
      expect(result.canDelete).toBe(false);
      expect(result.reason).toBe('Item must be deactivated before permanent deletion');
    });

    it('should allow hard delete for inactive items', () => {
      const result = canDeleteCatalogItem({ isActive: false }, true);
      expect(result.canDelete).toBe(true);
    });
  });

  describe('parseCatalogUploadErrors', () => {
    it('should parse errors with row numbers', () => {
      const errors = [
        'Error at row 5: duplicate part number',
        'Error at row 10: invalid price',
      ];

      const result = parseCatalogUploadErrors(errors);

      expect(result[0]).toContain('Row 5');
      expect(result[1]).toContain('Row 10');
    });

    it('should simplify common error messages', () => {
      const errors = [
        'row 5: duplicate part number found',
        'row 10: invalid price format',
        'row 15: required field missing',
      ];

      const result = parseCatalogUploadErrors(errors);

      expect(result[0]).toContain('Duplicate part number');
      expect(result[1]).toContain('Invalid price format');
      expect(result[2]).toContain('Missing required field');
    });

    it('should handle errors without row numbers', () => {
      const errors = ['General upload error'];
      const result = parseCatalogUploadErrors(errors);
      expect(result[0]).toBe('General upload error');
    });
  });

  describe('validateUploadFile', () => {
    it('should validate CSV files', () => {
      const file = new File(['test'], 'catalog.csv', { type: 'text/csv' });
      const result = validateUploadFile(file);
      expect(result.valid).toBe(true);
    });

    it('should validate Excel files', () => {
      const xlsFile = new File(['test'], 'catalog.xls', {
        type: 'application/vnd.ms-excel',
      });
      const xlsxFile = new File(['test'], 'catalog.xlsx', {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });

      expect(validateUploadFile(xlsFile).valid).toBe(true);
      expect(validateUploadFile(xlsxFile).valid).toBe(true);
    });

    it('should reject files that are too large', () => {
      const largeFile = new File(['x'.repeat(51 * 1024 * 1024)], 'large.csv', {
        type: 'text/csv',
      });

      const result = validateUploadFile(largeFile);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('50MB');
    });

    it('should reject invalid file types', () => {
      const invalidFile = new File(['test'], 'document.pdf', {
        type: 'application/pdf',
      });

      const result = validateUploadFile(invalidFile);
      expect(result.valid).toBe(false);
      expect(result.error).toContain('CSV or Excel');
    });

    it('should validate by extension if MIME type is missing', () => {
      const file = new File(['test'], 'catalog.csv', { type: '' });
      const result = validateUploadFile(file);
      expect(result.valid).toBe(true);
    });
  });

  describe('formatUploadSummary', () => {
    it('should format complete success', () => {
      const result = formatUploadSummary({ total: 10, processed: 10, failed: 0 });
      expect(result).toBe('Successfully processed all 10 items');
    });

    it('should format complete failure', () => {
      const result = formatUploadSummary({ total: 10, processed: 0, failed: 10 });
      expect(result).toBe('Failed to process all 10 items');
    });

    it('should format partial success', () => {
      const result = formatUploadSummary({ total: 10, processed: 7, failed: 3 });
      expect(result).toBe('Processed 7 of 10 items (3 failed)');
    });
  });

  describe('getUploadResultColor', () => {
    it('should return green for complete success', () => {
      const color = getUploadResultColor({ total: 10, processed: 10, failed: 0 });
      expect(color).toBe('green');
    });

    it('should return red for complete failure', () => {
      const color = getUploadResultColor({ total: 10, processed: 0, failed: 10 });
      expect(color).toBe('red');
    });

    it('should return red for high failure rate', () => {
      const color = getUploadResultColor({ total: 10, processed: 4, failed: 6 });
      expect(color).toBe('red');
    });

    it('should return yellow for low failure rate', () => {
      const color = getUploadResultColor({ total: 10, processed: 8, failed: 2 });
      expect(color).toBe('yellow');
    });
  });

  describe('sanitizePartNumber', () => {
    it('should trim and uppercase', () => {
      expect(sanitizePartNumber('  part-001  ')).toBe('PART-001');
    });

    it('should replace spaces with dashes', () => {
      expect(sanitizePartNumber('PART 001')).toBe('PART-001');
      expect(sanitizePartNumber('PART   001')).toBe('PART-001');
    });
  });

  describe('comparePartNumbers', () => {
    it('should match identical part numbers', () => {
      expect(comparePartNumbers('PART-001', 'PART-001')).toBe(true);
    });

    it('should match case-insensitive', () => {
      expect(comparePartNumbers('PART-001', 'part-001')).toBe(true);
    });

    it('should match ignoring special characters', () => {
      expect(comparePartNumbers('PART-001', 'PART001')).toBe(true);
      expect(comparePartNumbers('PART_001', 'PART-001')).toBe(true);
    });

    it('should not match different part numbers', () => {
      expect(comparePartNumbers('PART-001', 'PART-002')).toBe(false);
    });
  });
});
