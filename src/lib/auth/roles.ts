// Thin helpers over the module config (see modules.ts). Kept for the existing
// call sites that import getRoleHome / getRoleLoginPath.
import { MODULES, resolveModule, type ModuleKey } from './modules';

export type UserRole = ModuleKey;

export function getRoleHome(role: UserRole | string | undefined): string {
  if (role === 'supplier') return MODULES.supplier.home;
  if (role === 'admin') return MODULES.admin.home;
  return MODULES.customer.home;
}

export function getRoleLoginPath(pathname: string): string {
  return MODULES[resolveModule(pathname)].loginPath;
}
