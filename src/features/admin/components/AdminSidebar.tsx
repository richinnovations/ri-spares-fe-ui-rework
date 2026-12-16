/**
 * Admin Sidebar Component
 * 
 * Navigation sidebar with collapsible state and role-based menu items.
 * Handles active route highlighting and logout functionality.
 */

'use client';

import { usePathname, useRouter } from 'next/navigation';
import { 
  MdDashboard, 
  MdVerifiedUser, 
  MdBusiness, 
  MdInventory, 
  MdCategory, 
  MdPeople, 
  MdRequestQuote,
  MdLogout 
} from 'react-icons/md';
import { useAdminLogout } from '../hooks/useAdminAuth';
import { notifications } from '@mantine/notifications';
import styles from './AdminSidebar.module.scss';

interface NavItem {
  label: string;
  path: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  superAdminOnly?: boolean;
}

const navItems: NavItem[] = [
  { label: 'Dashboard', path: '/admin/dashboard', icon: MdDashboard },
  { label: 'KYC Applications', path: '/admin/kyc', icon: MdVerifiedUser },
  { label: 'Quotes', path: '/admin/quotes', icon: MdRequestQuote },
  { label: 'Suppliers', path: '/admin/suppliers', icon: MdBusiness },
  { label: 'Catalog', path: '/admin/catalog', icon: MdCategory },
  { label: 'Inventory', path: '/admin/inventory', icon: MdInventory },
  { label: 'Admin Users', path: '/admin/admins', icon: MdPeople, superAdminOnly: true },
];

interface AdminSidebarProps {
  collapsed: boolean;
  isSuperAdmin: boolean;
}

export default function AdminSidebar({ collapsed, isSuperAdmin }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout, loading: logoutLoading } = useAdminLogout();

  const handleLogout = async () => {
    try {
      await logout();
      notifications.show({
        title: 'Logged Out',
        message: 'You have been successfully logged out',
        color: 'blue',
      });
    } catch (error) {
      notifications.show({
        title: 'Logout Failed',
        message: 'Failed to logout. Please try again.',
        color: 'red',
      });
    }
  };

  // Filter nav items based on role
  const filteredNavItems = navItems.filter(item => 
    !item.superAdminOnly || isSuperAdmin
  );

  // Check if route is active
  const isActive = (path: string): boolean => {
    if (pathname === path) return true;
    if (pathname.startsWith(path + '/')) return true;
    return false;
  };

  return (
    <aside className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''}`}>
      {/* Logo */}
      <div className={styles.logo}>
        {collapsed ? (
          <span className={styles.logoShort}>PL</span>
        ) : (
          <span className={styles.logoFull}>PartLogiq Admin</span>
        )}
      </div>

      {/* Navigation */}
      <nav className={styles.nav}>
        {filteredNavItems.map(item => {
          const Icon = item.icon;
          const active = isActive(item.path);

          return (
            <button
              key={item.path}
              onClick={() => router.push(item.path)}
              className={`${styles.navItem} ${active ? styles.active : ''}`}
              title={collapsed ? item.label : undefined}
              aria-label={item.label}
              aria-current={active ? 'page' : undefined}
            >
              <Icon size={24} className={styles.navIcon} />
              {!collapsed && <span className={styles.navLabel}>{item.label}</span>}
            </button>
          );
        })}
      </nav>

      {/* Logout Button */}
      <button 
        onClick={handleLogout} 
        className={styles.logoutButton}
        disabled={logoutLoading}
        title={collapsed ? 'Logout' : undefined}
        aria-label="Logout"
      >
        <MdLogout size={24} className={styles.logoutIcon} />
        {!collapsed && (
          <span className={styles.logoutLabel}>
            {logoutLoading ? 'Logging out...' : 'Logout'}
          </span>
        )}
      </button>
    </aside>
  );
}
