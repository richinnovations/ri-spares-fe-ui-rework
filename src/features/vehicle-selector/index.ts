// Vehicle-selector feature barrel — the cascading Make → Model → Year → Variant
// selector, resolved-vehicle card, and per-vehicle category drilldown.

export { VehicleCascade } from './components/VehicleCascade/VehicleCascade';
export type { VehicleCascadeProps } from './components/VehicleCascade/VehicleCascade';

export { ResolvedVehicleCard } from './components/ResolvedVehicleCard/ResolvedVehicleCard';
export type { ResolvedVehicleCardProps } from './components/ResolvedVehicleCard/ResolvedVehicleCard';

export { VehicleCategoryDrilldown } from './components/VehicleCategoryDrilldown/VehicleCategoryDrilldown';
export type { VehicleCategoryDrilldownProps } from './components/VehicleCategoryDrilldown/VehicleCategoryDrilldown';

export { vehicleSelectorService } from './services/vehicleSelectorService';
export type {
  SelectedVehicle,
  SelectorMake,
  SelectorModel,
  SelectorVariant,
  VehicleCategoriesResponse,
  VehicleCategoryEntry,
} from './types/vehicleSelector.types';
