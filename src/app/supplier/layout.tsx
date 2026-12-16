import SupplierLayout from '@/features/supplier/components/SupplierLayout';
import { ModuleThemeProvider } from '@/providers/theme/ModuleThemeProvider';

export default function SupplierRootLayout({ children }: { children: React.ReactNode }) {
  // Nested provider overrides the root customer theme with the Supplier theme/tokens.
  return (
    <ModuleThemeProvider module="supplier">
      <SupplierLayout>{children}</SupplierLayout>
    </ModuleThemeProvider>
  );
}

