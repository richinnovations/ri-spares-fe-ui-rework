import {
  createTheme,
  Loader,
  type MantineColorsTuple,
  type MantineThemeOverride,
} from '@mantine/core';
import { MantineGearLoader } from '@/components/ui/Loader';

export type ModuleName = 'customer' | 'supplier' | 'admin';

// Brand palettes — index 6 is the primary, kept in sync with each module's
// --pl-color-primary token in styles/tokens/modules/*.
const customerBrand: MantineColorsTuple = [
  '#eef0fb', '#dce1ff', '#bcc4ee', '#9aa5dd', '#7e8bce',
  '#6172bb', '#4d5c92', '#414f80', '#354479', '#28335e',
];

// PLACEHOLDER (teal) — replace when the Supplier design is final.
const supplierBrand: MantineColorsTuple = [
  '#f0fdfa', '#ccfbf1', '#99f6e4', '#5eead4', '#2dd4bf',
  '#14b8a6', '#0d9488', '#0f766e', '#115e59', '#134e4a',
];

// PLACEHOLDER (slate) — replace when the Admin design is final.
const adminBrand: MantineColorsTuple = [
  '#f8fafc', '#f1f5f9', '#e2e8f0', '#cbd5e1', '#94a3b8',
  '#64748b', '#475569', '#334155', '#1e293b', '#0f172a',
];

function buildTheme(brand: MantineColorsTuple): MantineThemeOverride {
  return createTheme({
    primaryColor: 'brand',
    colors: { brand },
    fontFamily: 'var(--fontInter)',
    defaultRadius: 'md',
    radius: { sm: '4px', md: '8px', lg: '12px', xl: '16px' },
    components: {
      Button: { defaultProps: { color: 'brand' } },
      // Layering ladder — every value here must stay in this order:
      //   sticky navbar 1000 → navbar dropdown panel 1100 → Modal 1200 → Popover 1300
      //
      // The sticky navbar sits at z-index 1000 (dropdown panel 1100); Mantine's
      // default modal z-index (200) would render underneath it. Layer modals above
      // the whole chrome and start the panel below the ~57px bar so the header is
      // never covered by it.
      Modal: { defaultProps: { zIndex: 1200, yOffset: 72 } },
      // Popover backs every floating dropdown (Select, MultiSelect, Autocomplete,
      // Menu, DatePicker …) and portals to document.body, so its z-index is compared
      // against the modal's at the root stacking context — not nested inside it.
      // Mantine's default is 300, which put dropdowns *behind* the 1200 modal above:
      // the list opened but was invisible and unclickable (the "can't pick a catalog
      // item" bug on Add Inventory). Anything raising Modal must raise this too.
      Popover: { defaultProps: { zIndex: 1300 } },
      Tooltip: { defaultProps: { zIndex: 1300 } },
      // Every Mantine <Loader /> (and <Button loading>) app-wide spins the
      // brand gear mesh instead of the stock oval.
      Loader: Loader.extend({
        defaultProps: {
          loaders: { ...Loader.defaultLoaders, gears: MantineGearLoader },
          type: 'gears',
        },
      }),
    },
  });
}

export const moduleThemes: Record<ModuleName, MantineThemeOverride> = {
  customer: buildTheme(customerBrand),
  supplier: buildTheme(supplierBrand),
  admin: buildTheme(adminBrand),
};
