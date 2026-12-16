/**
 * Catalog Helper Functions
 * 
 * Utility functions for catalog item formatting, validation, and display.
 */

/**
 * Format price for display
 */
export function formatPrice(price: string | number, currency: string = 'USD'): string {
  const numPrice = typeof price === 'string' ? parseFloat(price) : price;
  
  if (isNaN(numPrice)) return '-';
  
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(numPrice);
  } catch {
    // Fallback if currency is invalid
    return `${currency} ${numPrice.toFixed(2)}`;
  }
}

/**
 * Parse price string to number
 */
export function parsePrice(priceString: string): number | null {
  const cleaned = priceString.replace(/[^0-9.-]/g, '');
  const parsed = parseFloat(cleaned);
  
  return isNaN(parsed) ? null : parsed;
}

/**
 * Validate part number
 */
export function validatePartNumber(partNumber: string): {
  valid: boolean;
  error?: string;
} {
  if (!partNumber || partNumber.trim().length === 0) {
    return { valid: false, error: 'Part number is required' };
  }
  
  if (partNumber.length > 100) {
    return { valid: false, error: 'Part number must be 100 characters or less' };
  }
  
  // Check for invalid characters (only alphanumeric, dash, underscore allowed)
  const validPattern = /^[a-zA-Z0-9\-_]+$/;
  if (!validPattern.test(partNumber)) {
    return { valid: false, error: 'Part number can only contain letters, numbers, dashes, and underscores' };
  }
  
  return { valid: true };
}

/**
 * Validate list price
 */
export function validateListPrice(price: number | string): {
  valid: boolean;
  error?: string;
} {
  const numPrice = typeof price === 'string' ? parseFloat(price) : price;
  
  if (isNaN(numPrice)) {
    return { valid: false, error: 'Price must be a valid number' };
  }
  
  if (numPrice < 0) {
    return { valid: false, error: 'Price cannot be negative' };
  }
  
  if (numPrice === 0) {
    return { valid: false, error: 'Price must be greater than zero' };
  }
  
  // Check for more than 2 decimal places
  const decimalPlaces = (numPrice.toString().split('.')[1] || '').length;
  if (decimalPlaces > 2) {
    return { valid: false, error: 'Price can have at most 2 decimal places' };
  }
  
  // Check for unreasonably high prices (> 1 million)
  if (numPrice > 1000000) {
    return { valid: false, error: 'Price seems unreasonably high. Please verify.' };
  }
  
  return { valid: true };
}

/**
 * Validate catalog item data
 */
export function validateCatalogItem(data: {
  partNumber: string;
  partName?: string;
  supplierSku?: string;
  listPrice: number | string;
  currency?: string;
}): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};
  
  // Validate part number
  const partNumberValidation = validatePartNumber(data.partNumber);
  if (!partNumberValidation.valid) {
    errors.partNumber = partNumberValidation.error!;
  }
  
  // Validate part name (optional but if provided, check length)
  if (data.partName && data.partName.length > 255) {
    errors.partName = 'Part name must be 255 characters or less';
  }
  
  // Validate supplier SKU (optional but if provided, check length)
  if (data.supplierSku && data.supplierSku.length > 100) {
    errors.supplierSku = 'Supplier SKU must be 100 characters or less';
  }
  
  // Validate list price
  const priceValidation = validateListPrice(data.listPrice);
  if (!priceValidation.valid) {
    errors.listPrice = priceValidation.error!;
  }
  
  // Validate currency (optional but if provided, check format)
  if (data.currency) {
    const validCurrencyPattern = /^[A-Z]{3}$/;
    if (!validCurrencyPattern.test(data.currency)) {
      errors.currency = 'Currency must be a 3-letter ISO code (e.g., USD, EUR)';
    }
  }
  
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Format catalog item status for display
 */
export function formatCatalogStatus(isActive: boolean): string {
  return isActive ? 'Active' : 'Inactive';
}

/**
 * Get color for catalog status badge
 */
export function getCatalogStatusColor(isActive: boolean): string {
  return isActive ? 'green' : 'gray';
}

/**
 * Format date for catalog display
 */
export function formatCatalogDate(dateString: string): string {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return '-';
  }
}

/**
 * Generate SKU from part number (if SKU not provided)
 */
export function generateSku(partNumber: string, prefix: string = 'ORG'): string {
  const cleaned = partNumber.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  return `${prefix}-${cleaned}`;
}

/**
 * Check if catalog item can be deleted
 * (soft delete is always allowed, hard delete has restrictions)
 */
export function canDeleteCatalogItem(
  item: { isActive: boolean },
  hardDelete: boolean
): {
  canDelete: boolean;
  reason?: string;
} {
  // Soft delete is always allowed
  if (!hardDelete) {
    return { canDelete: true };
  }
  
  // Hard delete: check if item is already inactive
  if (item.isActive) {
    return {
      canDelete: false,
      reason: 'Item must be deactivated before permanent deletion',
    };
  }
  
  return { canDelete: true };
}

/**
 * Parse CSV upload errors into user-friendly messages
 */
export function parseCatalogUploadErrors(errors: string[]): string[] {
  return errors.map(error => {
    // Extract row number if present
    const rowMatch = error.match(/row (\d+)/i);
    const rowNum = rowMatch ? `Row ${rowMatch[1]}: ` : '';
    
    // Simplify common error messages
    if (error.includes('duplicate')) {
      return `${rowNum}Duplicate part number`;
    }
    if (error.includes('invalid price')) {
      return `${rowNum}Invalid price format`;
    }
    if (error.includes('required')) {
      return `${rowNum}Missing required field`;
    }
    
    return error;
  });
}

/**
 * Validate bulk upload file
 */
export function validateUploadFile(file: File): {
  valid: boolean;
  error?: string;
} {
  // Check file size (max 50MB)
  const maxSize = 50 * 1024 * 1024;
  if (file.size > maxSize) {
    return {
      valid: false,
      error: 'File size must be less than 50MB',
    };
  }
  
  // Check file type
  const validTypes = [
    'text/csv',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  ];
  
  const validExtensions = ['.csv', '.xls', '.xlsx'];
  const hasValidExtension = validExtensions.some(ext => 
    file.name.toLowerCase().endsWith(ext)
  );
  
  if (!validTypes.includes(file.type) && !hasValidExtension) {
    return {
      valid: false,
      error: 'File must be CSV or Excel format (.csv, .xls, .xlsx)',
    };
  }
  
  return { valid: true };
}

/**
 * Format upload result summary
 */
export function formatUploadSummary(result: {
  total: number;
  processed: number;
  failed: number;
}): string {
  const { total, processed, failed } = result;
  
  if (failed === 0) {
    return `Successfully processed all ${total} items`;
  }
  
  if (processed === 0) {
    return `Failed to process all ${total} items`;
  }
  
  return `Processed ${processed} of ${total} items (${failed} failed)`;
}

/**
 * Get upload result color
 */
export function getUploadResultColor(result: {
  total: number;
  processed: number;
  failed: number;
}): 'green' | 'yellow' | 'red' {
  const { total, processed, failed } = result;
  
  if (failed === 0) return 'green';
  if (processed === 0) return 'red';
  
  const failureRate = failed / total;
  return failureRate > 0.5 ? 'red' : 'yellow';
}

/**
 * Sanitize part number for search
 */
export function sanitizePartNumber(partNumber: string): string {
  return partNumber.trim().toUpperCase().replace(/\s+/g, '-');
}

/**
 * Compare part numbers (case-insensitive, ignoring special chars)
 */
export function comparePartNumbers(a: string, b: string): boolean {
  const cleanA = a.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
  const cleanB = b.replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
  return cleanA === cleanB;
}
