// src/lib/api/queryKeys.ts
//
// Typed query-key factory for TanStack Query. One place to define keys so invalidation
// stays consistent (e.g. `queryClient.invalidateQueries({ queryKey: qk.supplier.rfqs() })`).
// Keys are `as const` tuples: [domain, entity, ...params].

export const qk = {
  search: {
    suggestions: (text: string) => ['search', 'suggestions', text] as const,
    popular: (limit: number) => ['search', 'popular', limit] as const,
  },
  resolver: {
    parse: (query: string) => ['resolver', 'parse', query] as const,
    vin: (vin: string) => ['resolver', 'vin', vin] as const,
    part: (partNumber: string) => ['resolver', 'part', partNumber] as const,
    gate: (query: string) => ['resolver', 'gate', query] as const,
    vehicleImage: (make: string, model: string) =>
      ['resolver', 'vehicleImage', make, model] as const,
    groupImages: (slugs: string) => ['resolver', 'groupImages', slugs] as const,
    partImage: (genericArticleId: number | null, partName: string) =>
      ['resolver', 'partImage', genericArticleId, partName] as const,
    imageAttributions: () => ['resolver', 'imageAttributions'] as const,
    selectorMakes: () => ['resolver', 'selectorMakes'] as const,
    selectorModels: (makeId: number) => ['resolver', 'selectorModels', makeId] as const,
    selectorVariants: (makeId: number, bucketKey: string) =>
      ['resolver', 'selectorVariants', makeId, bucketKey] as const,
    vehicleCategories: (linkageTargetId: number) =>
      ['resolver', 'vehicleCategories', linkageTargetId] as const,
    vehicleDetail: (linkageTargetId: number) => ['resolver', 'vehicleDetail', linkageTargetId] as const,
  },
  product: {
    detail: (id: string) => ['product', 'detail', id] as const,
    related: (partNumber: string, brand: string) =>
      ['product', 'related', partNumber, brand] as const,
  },
  orders: {
    list: () => ['orders', 'list'] as const,
    detail: (id: string) => ['orders', 'detail', id] as const,
  },
  supplier: {
    rfqs: () => ['supplier', 'rfqs'] as const,
    rfq: (id: string) => ['supplier', 'rfq', id] as const,
    catalog: () => ['supplier', 'catalog'] as const,
    inventory: () => ['supplier', 'inventory'] as const,
  },
  admin: {
    kyc: () => ['admin', 'kyc'] as const,
    quotes: () => ['admin', 'quotes'] as const,
  },
  catalog: {
    groups: () => ['catalog', 'groups'] as const,
    market: (limit?: number) => ['catalog', 'market', limit ?? null] as const,
    garage: (limit?: number) => ['catalog', 'garage', limit ?? null] as const,
    parts: (gaId: number | string, ltids: string, filters: string) =>
      ['catalog', 'parts', gaId, ltids, filters] as const,
    compatibility: (partNumber: string, ltid: number | null, ltt: string) =>
      ['catalog', 'compatibility', partNumber, ltid, ltt] as const,
  },
} as const;
