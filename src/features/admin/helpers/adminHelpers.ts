/**
 * Admin Helper Functions
 * 
 * Utility functions for admin user management, status formatting, and general admin operations.
 */

import type { AdminStatus, AdminRole, Condition } from '../types/admin.types';

/**
 * Format admin status for display
 */
export function formatAdminStatus(status: AdminStatus): string {
  const labels: Record<AdminStatus, string> = {
    ACTIVE: 'Active',
    INACTIVE: 'Inactive',
    PENDING_PASSWORD: 'Pending Password',
  };
  return labels[status];
}

/**
 * Get color for admin status badge
 */
export function getAdminStatusColor(status: AdminStatus): string {
  const colors: Record<AdminStatus, string> = {
    ACTIVE: 'green',
    INACTIVE: 'gray',
    PENDING_PASSWORD: 'yellow',
  };
  return colors[status];
}

/**
 * Format admin role for display
 */
export function formatAdminRole(role: AdminRole): string {
  return role === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin';
}

/**
 * Get color for admin role badge
 */
export function getAdminRoleColor(role: AdminRole): string {
  return role === 'SUPER_ADMIN' ? 'indigo' : 'violet';
}

/**
 * Validate email format
 */
export function validateEmail(email: string): {
  valid: boolean;
  error?: string;
} {
  if (!email || email.trim().length === 0) {
    return { valid: false, error: 'Email is required' };
  }
  
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    return { valid: false, error: 'Invalid email format' };
  }
  
  if (email.length > 255) {
    return { valid: false, error: 'Email must be 255 characters or less' };
  }
  
  return { valid: true };
}

/**
 * Validate phone number (E.164 format)
 */
export function validatePhone(phone: string): {
  valid: boolean;
  error?: string;
} {
  if (!phone || phone.trim().length === 0) {
    return { valid: true }; // Phone is optional
  }
  
  // E.164 format: +[country code][number]
  const phonePattern = /^\+[1-9]\d{1,14}$/;
  if (!phonePattern.test(phone)) {
    return {
      valid: false,
      error: 'Phone must be in E.164 format (e.g., +919876543210)',
    };
  }
  
  return { valid: true };
}

/**
 * Validate full name
 */
export function validateFullName(name: string): {
  valid: boolean;
  error?: string;
} {
  if (!name || name.trim().length === 0) {
    return { valid: false, error: 'Full name is required' };
  }
  
  if (name.length < 2) {
    return { valid: false, error: 'Full name must be at least 2 characters' };
  }
  
  if (name.length > 255) {
    return { valid: false, error: 'Full name must be 255 characters or less' };
  }
  
  return { valid: true };
}

/**
 * Validate admin invite data
 */
export function validateAdminInvite(data: {
  email: string;
  fullName: string;
  phone?: string;
}): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};
  
  const emailValidation = validateEmail(data.email);
  if (!emailValidation.valid) {
    errors.email = emailValidation.error!;
  }
  
  const nameValidation = validateFullName(data.fullName);
  if (!nameValidation.valid) {
    errors.fullName = nameValidation.error!;
  }
  
  if (data.phone) {
    const phoneValidation = validatePhone(data.phone);
    if (!phoneValidation.valid) {
      errors.phone = phoneValidation.error!;
    }
  }
  
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Format condition for display
 */
export function formatCondition(condition: Condition): string {
  const labels: Record<Condition, string> = {
    NEW: 'New',
    OPEN_BOX: 'Open Box',
    REFURBISHED: 'Refurbished',
    USED: 'Used',
  };
  return labels[condition];
}

/**
 * Get color for condition badge
 */
export function getConditionColor(condition: Condition): string {
  const colors: Record<Condition, string> = {
    NEW: 'green',
    OPEN_BOX: 'blue',
    REFURBISHED: 'yellow',
    USED: 'orange',
  };
  return colors[condition];
}

/**
 * Format date for admin display
 */
export function formatAdminDate(dateString: string): string {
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
 * Format date with time for admin display
 */
export function formatAdminDateTime(dateString: string): string {
  try {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '-';
  }
}

/**
 * Format relative time (e.g., "2 hours ago")
 */
export function formatRelativeTime(dateString: string): string {
  try {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffSecs / 60);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffSecs < 60) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
    
    return formatAdminDate(dateString);
  } catch {
    return '-';
  }
}

/**
 * Truncate text with ellipsis
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + '...';
}

/**
 * Format number with commas
 */
export function formatNumber(num: number): string {
  return new Intl.NumberFormat('en-US').format(num);
}

/**
 * Format percentage
 */
export function formatPercentage(value: number, decimals: number = 1): string {
  return `${value.toFixed(decimals)}%`;
}

/**
 * Calculate percentage
 */
export function calculatePercentage(part: number, total: number): number {
  if (total === 0) return 0;
  return (part / total) * 100;
}

/**
 * Get initials from name
 */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

/**
 * Generate random color for avatar
 */
export function getAvatarColor(name: string): string {
  const colors = [
    '#6366f1', // indigo
    '#8b5cf6', // violet
    '#ec4899', // pink
    '#f59e0b', // amber
    '#10b981', // emerald
    '#3b82f6', // blue
    '#ef4444', // red
    '#14b8a6', // teal
  ];
  
  const hash = name.split('').reduce((acc, char) => {
    return char.charCodeAt(0) + ((acc << 5) - acc);
  }, 0);
  
  return colors[Math.abs(hash) % colors.length];
}

/**
 * Check if user has super admin role
 */
export function isSuperAdmin(role?: AdminRole): boolean {
  return role === 'SUPER_ADMIN';
}

/**
 * Check if admin can perform action based on role
 */
export function canPerformAction(
  userRole: AdminRole,
  requiredRole: AdminRole
): boolean {
  if (requiredRole === 'ADMIN') {
    return true; // Both ADMIN and SUPER_ADMIN can perform ADMIN actions
  }
  
  return userRole === 'SUPER_ADMIN'; // Only SUPER_ADMIN can perform SUPER_ADMIN actions
}

/**
 * Sanitize search query
 */
export function sanitizeSearchQuery(query: string): string {
  return query.trim().replace(/[<>]/g, '');
}

/**
 * Debounce function
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  
  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null;
      func(...args);
    };
    
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Copy text to clipboard
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Fallback for older browsers
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    document.body.appendChild(textArea);
    textArea.select();
    
    try {
      document.execCommand('copy');
      document.body.removeChild(textArea);
      return true;
    } catch {
      document.body.removeChild(textArea);
      return false;
    }
  }
}

/**
 * Download data as file
 */
export function downloadFile(data: string, filename: string, mimeType: string): void {
  const blob = new Blob([data], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Parse error message from API response
 */
export function parseApiError(error: any): string {
  if (typeof error === 'string') return error;
  
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  
  if (error.message) {
    return error.message;
  }
  
  return 'An unexpected error occurred';
}

/**
 * Check if error is network error
 */
export function isNetworkError(error: any): boolean {
  return (
    error.message === 'Network Error' ||
    error.code === 'ECONNABORTED' ||
    !error.response
  );
}

/**
 * Check if error is authentication error
 */
export function isAuthError(error: any): boolean {
  return error.response?.status === 401;
}

/**
 * Check if error is permission error
 */
export function isPermissionError(error: any): boolean {
  return error.response?.status === 403;
}
