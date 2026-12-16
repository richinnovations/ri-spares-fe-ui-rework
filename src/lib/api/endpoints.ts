// src/lib/api/endpoints.ts
//
// Central registry of backend endpoint paths (relative to each service's baseURL). Keeps
// path strings in one place instead of scattered literals, so a route rename is one edit.
// Functions build parameterized paths. Group by domain.

export const ENDPOINTS = {
  // ── partlogiq-search (searchApi) ────────────────────────────────────────────
  search: {
    search: '/search/search',
    popular: '/search/popular',
    suggest: '/search/suggest',
    syncGuest: '/search/sync-guest',
  },
  storage: {
    signedUrl: '/storage/signed-url',
  },

  // ── apresolver (resolverApi) ────────────────────────────────────────────────
  resolver: {
    parseQuery: '/parse-query',
    resolveByVin: '/pipeline/v1/ui/vehicles/resolve-by-vin',
    partNumberSearch: '/pipeline/v1/ui/partnumber-search',
    chat: '/chat/v1/ask',
    // Vehicle-selector cascade (Make → Model → Variant) + per-vehicle catalog.
    selectorMakes: '/catalog/v1/vehicle-selector/makes',
    selectorModels: (makeId: number | string) => `/catalog/v1/vehicle-selector/makes/${makeId}/models`,
    selectorVariants: (makeId: number | string, bucketKey: string) =>
      `/catalog/v1/vehicle-selector/makes/${makeId}/models/${encodeURIComponent(bucketKey)}/variants`,
    vehicleCategories: (linkageTargetId: number | string) =>
      `/catalog/v1/vehicles/${linkageTargetId}/categories`,
    vehicleDetail: (linkageTargetId: number | string) => `/vehicles/${linkageTargetId}`,
    // Self-hosted free-licensed images (Wikimedia Commons; see /attributions).
    vehicleImage: '/images/v1/vehicle',
    partCategoryImage: (id: number | string) => `/images/v1/part-category/${id}`,
    partCategoryImageByName: '/images/v1/part-category/by-name',
    categoryGroupImage: (slug: string) => `/images/v1/category-group/${slug}`,
    imageAttributions: '/images/v1/attributions',
  },

  // ── partlogiq-server (serverApi) ────────────────────────────────────────────
  auth: {
    customerLogin: '/auth/customer/login',
    customerRegister: '/auth/customer/register',
    supplierLogin: '/auth/supplier/login',
    supplierRegister: '/auth/supplier/register',
    adminLogin: '/auth/admin/login',
    logout: '/auth/logout',
  },
  cart: {
    root: '/cart',
    count: '/cart/count',
    items: '/cart/items',
    item: (id: string) => `/cart/items/${id}`,
  },
  orders: {
    list: '/orders',
    detail: (id: string) => `/orders/${id}`,
  },
  customer: {
    profile: '/customer/profile',
    addresses: '/customer/addresses',
    address: (id: string) => `/customer/addresses/${id}`,
    vehicles: '/customer/vehicles',
    vehicle: (id: string) => `/customer/vehicles/${id}`,
  },
  supplier: {
    catalog: '/supplier/catalog',
    inventory: '/supplier/inventory',
    upload: (type: string) => `/supplier/upload/${type}`,
  },
  rfq: {
    myRfqs: '/rfq/my-rfqs',
    myRfq: (id: string) => `/rfq/my-rfqs/${id}`,
    respond: '/rfq/respond',
  },
  quotes: {
    list: '/quotes',
    process: '/quotes/process',
  },
  admin: {
    catalog: '/admin/catalog',
    catalogItem: (id: string) => `/admin/catalog/${id}`,
    kyc: '/admin/kyc',
    kycDetail: (supplierId: string) => `/admin/kyc/${supplierId}`,
    quotes: '/admin/quotes',
    quote: (id: string) => `/admin/quotes/${id}`,
  },
  catalog: {
    categoryGroups: '/catalog/category-groups',
    categories: '/catalog/categories',
    garageCategories: '/catalog/categories/garage',
    categoryParts: (id: number | string) => `/catalog/categories/${id}/parts`,
    checkCompatibility: '/catalog/check-compatibility',
  },
} as const;
