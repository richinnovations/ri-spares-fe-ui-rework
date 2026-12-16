// src/lib/api/auth.test.ts
import {
  getAccessToken,
  setTokens,
  clearTokens,
  getUserType,
  getUserMeta,
  getSessionFromStorage,
} from './auth';

describe('auth helpers', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('getAccessToken', () => {
    it('returns null when no token stored', () => {
      expect(getAccessToken()).toBeNull();
    });

    it('returns stored token', () => {
      localStorage.setItem('auth_token', 'tok123');
      expect(getAccessToken()).toBe('tok123');
    });
  });

  describe('setTokens', () => {
    it('stores access and refresh tokens', () => {
      setTokens('acc', 'ref');
      expect(localStorage.getItem('auth_token')).toBe('acc');
      expect(localStorage.getItem('refresh_token')).toBe('ref');
    });
  });

  describe('clearTokens', () => {
    it('removes all auth keys from localStorage', () => {
      localStorage.setItem('auth_token', 'tok');
      localStorage.setItem('refresh_token', 'ref');
      localStorage.setItem('user_type', 'customer');
      localStorage.setItem('user_name', 'Alice');
      localStorage.setItem('user_email', 'a@b.com');
      clearTokens();
      expect(localStorage.getItem('auth_token')).toBeNull();
      expect(localStorage.getItem('refresh_token')).toBeNull();
      expect(localStorage.getItem('user_type')).toBeNull();
      expect(localStorage.getItem('user_name')).toBeNull();
      expect(localStorage.getItem('user_email')).toBeNull();
    });
  });

  describe('getUserType', () => {
    it('returns null when not set', () => {
      expect(getUserType()).toBeNull();
    });

    it('returns stored user type', () => {
      localStorage.setItem('user_type', 'supplier');
      expect(getUserType()).toBe('supplier');
    });
  });

  describe('getUserMeta', () => {
    it('returns nulls when not set', () => {
      expect(getUserMeta()).toEqual({ name: null, email: null });
    });

    it('returns stored meta', () => {
      localStorage.setItem('user_name', 'Bob');
      localStorage.setItem('user_email', 'bob@x.com');
      expect(getUserMeta()).toEqual({ name: 'Bob', email: 'bob@x.com' });
    });
  });

  describe('getSessionFromStorage', () => {
    it('returns loggedIn false when no token', () => {
      expect(getSessionFromStorage().loggedIn).toBe(false);
    });

    it('returns loggedIn true with name and email when token present', () => {
      localStorage.setItem('auth_token', 'tok');
      localStorage.setItem('user_name', 'Carol');
      localStorage.setItem('user_email', 'carol@x.com');
      const session = getSessionFromStorage();
      expect(session.loggedIn).toBe(true);
      expect(session.name).toBe('Carol');
      expect(session.email).toBe('carol@x.com');
    });

    it('returns userType null when not logged in', () => {
      expect(getSessionFromStorage().userType).toBeNull();
    });

    it('returns userType from localStorage when logged in', () => {
      localStorage.setItem('auth_token', 'tok');
      localStorage.setItem('user_type', 'admin');
      expect(getSessionFromStorage().userType).toBe('admin');
    });
  });

  describe('setUserMeta sets user_role cookie', () => {
    it('sets user_role cookie when setUserMeta is called', () => {
      const { setUserMeta } = require('./auth');
      setUserMeta({ userType: 'supplier', name: 'Acme', email: 'a@b.com' });
      expect(document.cookie).toContain('user_role=supplier');
    });
  });
});
