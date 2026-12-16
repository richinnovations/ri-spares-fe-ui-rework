import { groupVehicleCategories } from '../groupVehicleCategories';
import type { CategoryGroup } from '@/features/catalog/types/catalog.types';
import type { VehicleCategoryEntry } from '../../types/vehicleSelector.types';

const entry = (over: Partial<VehicleCategoryEntry>): VehicleCategoryEntry => ({
  genericArticleId: 1,
  name: 'Brake Disc',
  assemblyGroupNodeId: 100002,
  groupName: 'Braking System',
  groupSlug: 'braking-system',
  articleCount: 5,
  imageUrl: null,
  ...over,
});

const serverGroups: CategoryGroup[] = [
  {
    assemblyGroupNodeId: 100002,
    name: 'Braking System',
    slug: 'braking-system',
    imageUrl: 'http://img/brakes.jpg',
    categoryCount: 2,
    availability: { inStockParts: 50, totalParts: 80, supplierCount: 6 },
    categories: [
      {
        genericArticleId: 1,
        name: 'Brake Disc',
        assemblyGroupNodeId: 100002,
        imageUrl: null,
        availability: { inStockParts: 30, totalParts: 40, supplierCount: 4 },
      },
      {
        genericArticleId: 2,
        name: 'Brake Pad Set',
        assemblyGroupNodeId: 100002,
        imageUrl: null,
        availability: { inStockParts: 20, totalParts: 40, supplierCount: 5 },
      },
    ],
  },
];

describe('groupVehicleCategories', () => {
  it('groups entries by assembly node and attaches server image + per-GA availability', () => {
    const result = groupVehicleCategories(
      [entry({}), entry({ genericArticleId: 2, name: 'Brake Pad Set' })],
      serverGroups,
    );
    expect(result).toHaveLength(1);
    expect(result[0].imageUrl).toBe('http://img/brakes.jpg');
    expect(result[0].categories.map((c) => c.name)).toEqual(['Brake Disc', 'Brake Pad Set']);
    expect(result[0].categories[0].availability.inStockParts).toBe(30);
  });

  it('rolls up group availability over only the vehicle-applicable categories', () => {
    const result = groupVehicleCategories([entry({})], serverGroups);
    // Only GA 1 applies to this vehicle → rollup excludes GA 2's stock.
    expect(result[0].availability).toEqual({ inStockParts: 30, totalParts: 40, supplierCount: 4 });
  });

  it('zeroes availability for categories missing from the server payload', () => {
    const result = groupVehicleCategories([entry({ genericArticleId: 99, name: 'Unknown' })], serverGroups);
    expect(result[0].categories[0].availability).toEqual({
      inStockParts: 0,
      totalParts: 0,
      supplierCount: 0,
    });
  });

  it('puts the null-node "Other" bucket last and sorts real groups by name', () => {
    const result = groupVehicleCategories(
      [
        entry({ assemblyGroupNodeId: null, groupName: null, groupSlug: null, genericArticleId: 7 }),
        entry({ assemblyGroupNodeId: 200, groupName: 'Zteering', genericArticleId: 8 }),
        entry({ assemblyGroupNodeId: 100002, genericArticleId: 1 }),
      ],
      serverGroups,
    );
    expect(result.map((g) => g.name)).toEqual(['Braking System', 'Zteering', 'Other']);
    expect(result[2].assemblyGroupNodeId).toBeNull();
    expect(result[2].key).toBe('other');
  });

  it('works with an empty server payload (degraded availability)', () => {
    const result = groupVehicleCategories([entry({})], []);
    expect(result[0].imageUrl).toBeNull();
    expect(result[0].availability.totalParts).toBe(0);
  });
});
