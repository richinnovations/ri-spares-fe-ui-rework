/**
 * Admin Header Component
 * 
 * Top navigation bar with sidebar toggle, page title, and user menu.
 * Handles responsive design and user actions.
 */

'use client';

import { usePathname, useRouter } from 'next/navigation';
import { MdMenu, MdNotifications, MdAccountCircle } from 'react-icons/md';
import { Menu, Badge, Avatar } from '@mantine/core';
import { useAdminLogout } from '../hooks/useAdminAuth';
import { notifications } from '@mantine/notifications';
import { getInitials, getAvatarColor } from '../helpers/adminHelpers';
import type { AdminRole } from '../types/admin.types';
import styles from './AdminHeader.module.scss';

interface AdminHeaderProps {
  onToggleSidebar: () => void;
  sidebarCollapsed: boolean;
  userName: string;
  userRole?: AdminRole;
}

const pageTitles: Record<string, string> = {
  '/admin/dashboard': 'Dashboard',
  '/admin/kyc': 'KYC Applications',
  '/admin/catalog': 'Catalog Management',
  '/admin/inventory': 'Inventory Management',
  '/admin/suppliers': 'Supplier Management',
  '/admin/admins': 'Admin Users',
};

export default function AdminHeader({ 
  onToggleSidebar, 
  sidebarCollapsed, 
  userName, 
  userRole 
}: AdminHeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout, loading: logoutLoading } = useAdminLogout();
  
  // Get page title from pathname
  const pageTitle = (() => {
    // Check exact match first
    if (pageTitles[pathname]) {
      return pageTitles[pathname];
    }
    
    // Check if pathname starts with any known path
    const matchedPath = Object.keys(pageTitles).find(path => 
      pathname.startsWith(path + '/')
    );
    
    if (matchedPath) {
      return pageTitles[matchedPath];
    }
    
    return 'Admin Portal';
  })();

  const roleLabel = userRole === 'SUPER_ADMIN' ? 'Super Admin' : 'Admin';
  const roleColor = userRole === 'SUPER_ADMIN' ? '#6366f1' : '#8b5cf6';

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

  const handleProfileClick = () => {
    // TODO: Navigate to profile page when implemented
    notifications.show({
      title: 'Coming Soon',
      message: 'Profile settings will be available soon',
      color: 'blue',
    });
  };

  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <button 
          onClick={onToggleSidebar} 
          className={styles.toggleButton}
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <MdMenu size={24} />
        </button>
        <h1 className={styles.pageTitle}>{pageTitle}</h1>
      </div>

      <div className={styles.right}>
        {/* Notifications - Placeholder for future implementation */}
        <button 
          className={styles.iconButton} 
          aria-label="Notifications"
          title="Notifications"
          onClick={() => {
            notifications.show({
              title: 'Coming Soon',
              message: 'Notifications will be available soon',
              color: 'blue',
            });
          }}
        >
          <Badge 
            size="xs" 
            color="red" 
            variant="filled"
            className={styles.notificationBadge}
            style={{ display: 'none' }} // Hide until notifications are implemented
          >
            0
          </Badge>
          <MdNotifications size={24} />
        </button>

        {/* User Info */}
        <div className={styles.userInfo}>
          <div className={styles.userDetails}>
            <span className={styles.userName}>{userName}</span>
            <span 
              className={styles.roleBadge} 
              style={{ backgroundColor: roleColor }}
            >
              {roleLabel}
            </span>
          </div>
        </div>

        {/* User Menu */}
        <Menu position="bottom-end" width={200} shadow="md">
          <Menu.Target>
            <button 
              className={styles.avatarButton}
              aria-label="User menu"
              title="User menu"
            >
              <Avatar 
                color={getAvatarColor(userName)}
                radius="xl"
                size="md"
              >
                {getInitials(userName)}
              </Avatar>
            </button>
          </Menu.Target>

          <Menu.Dropdown>
            <Menu.Label>Account</Menu.Label>
            <Menu.Item 
              leftSection={<MdAccountCircle size={16} />}
              onClick={handleProfileClick}
            >
              Profile Settings
            </Menu.Item>
            
            <Menu.Divider />
            
            <Menu.Item 
              color="red"
              onClick={handleLogout}
              disabled={logoutLoading}
            >
              {logoutLoading ? 'Logging out...' : 'Logout'}
            </Menu.Item>
          </Menu.Dropdown>
        </Menu>
      </div>
    </header>
  );
}
