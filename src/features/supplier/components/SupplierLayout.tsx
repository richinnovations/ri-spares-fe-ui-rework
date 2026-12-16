'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import {
    Box, Group, Stack, Text, UnstyledButton, Menu, Avatar, ActionIcon, Title, ScrollArea, Collapse,
    Badge, Loader,
} from '@mantine/core';
import {
    FaChartPie, FaChartBar, FaShippingFast, FaBox, FaUpload, FaEnvelope,
    FaWallet, FaCog, FaDollarSign, FaUserEdit, FaWarehouse, FaSignOutAlt, FaBell, FaBars, FaChevronDown, FaChevronUp,
    FaFileInvoiceDollar, FaIdCard, FaLock, FaClock, FaCheckCircle, FaTimesCircle,
} from 'react-icons/fa';
import { getSession, clearSession } from '@/lib/api/auth';
import { supplierKycApi, type KycStatus } from '@/lib/api/supplierKycApi';

interface SidebarChild {
    label: string;
    href: string;
}

interface SidebarItem {
    label: string;
    icon: React.ComponentType<{ size?: number }>;
    href: string;
    children?: SidebarChild[];
}

const sidebarItems: SidebarItem[] = [
    { label: 'Dashboard', icon: FaChartPie, href: '/supplier/dashboard' },
    { label: 'KYC Verification', icon: FaIdCard, href: '/supplier/kyc' },
    { label: 'Analytics', icon: FaChartBar, href: '/supplier/analytics' },
    // { label: 'Delivery', icon: FaShippingFast, href: '/supplier/delivery' },
    { label: 'Orders', icon: FaBox, href: '/supplier/orders' },
    { label: 'Quotes', icon: FaFileInvoiceDollar, href: '/supplier/quotes' },
    {
        label: 'Products',
        icon: FaBox,
        href: '/supplier/products',
        children: [
            { label: 'Inventory', href: '/supplier/products/inventory' },
            { label: 'Catalog', href: '/supplier/products/catalogs' },
        ],
    },
    { label: 'Bulk Item Upload', icon: FaUpload, href: '/supplier/upload' },
    // { label: 'Messages', icon: FaEnvelope, href: '/supplier/messages' },
    // { label: 'Withdraw', icon: FaWallet, href: '/supplier/withdraw' },
    // { label: 'Total Earnings', icon: FaDollarSign, href: '/supplier/earnings' },
    { label: 'warehouse', icon: FaWarehouse, href: '/supplier/warehouse' },
    { label: 'Edit Profile', icon: FaUserEdit, href: '/supplier/profile' },
    {
        label: 'Settings',
        icon: FaCog,
        href: '/supplier/settings',
        children: [
            { label: 'Store Settings', href: '/supplier/settings/store' },
            { label: 'Payment Details', href: '/supplier/settings/payment' },
        ],
    },
];

// Routes that remain accessible even when KYC isn't approved
const KYC_EXEMPT_PATHS = ['/supplier/kyc', '/supplier/profile', '/supplier/settings'];

interface StatusMeta {
    color: string;
    icon: React.ReactNode;
    label: string;
}

const STATUS_BADGE: Record<KycStatus, StatusMeta> = {
    NOT_SUBMITTED: { color: 'gray', icon: <FaLock size={10} />, label: 'Activation Pending' },
    PENDING: { color: 'yellow', icon: <FaClock size={10} />, label: 'Under Review' },
    APPROVED: { color: 'green', icon: <FaCheckCircle size={10} />, label: 'Verified' },
    REJECTED: { color: 'red', icon: <FaTimesCircle size={10} />, label: 'Rejected' },
};

// Safely resolve any incoming status string to a known badge config.
// Maps common backend variants and falls back to NOT_SUBMITTED for anything unknown.
function getStatusMeta(status: KycStatus | string | null | undefined): StatusMeta {
    if (!status) return STATUS_BADGE.NOT_SUBMITTED;
    const upper = String(status).toUpperCase();
    const aliasMap: Record<string, KycStatus> = {
        NOT_SUBMITTED: 'NOT_SUBMITTED',
        PENDING: 'PENDING',
        SUBMITTED: 'PENDING',
        UNDER_REVIEW: 'PENDING',
        IN_REVIEW: 'PENDING',
        APPROVED: 'APPROVED',
        VERIFIED: 'APPROVED',
        REJECTED: 'REJECTED',
        DECLINED: 'REJECTED',
    };
    const mapped = aliasMap[upper] ?? 'NOT_SUBMITTED';
    return STATUS_BADGE[mapped];
}

interface SupplierLayoutProps {
    children: React.ReactNode;
}

export default function SupplierLayout({ children }: SupplierLayoutProps) {
    const [userName, setUserName] = useState('Supplier Name');
    const [collapsed, setCollapsed] = useState(false);
    const [kycStatus, setKycStatus] = useState<KycStatus | null>(null);
    const [kycLoading, setKycLoading] = useState(true);
    // Tracks which parent menus the user has explicitly toggled open/closed.
    // Undefined for a given href = fall back to "open if on that route".
    const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({});
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
        const session = getSession('supplier');
        if (session.name) setUserName(session.name);
    }, []);

    useEffect(() => {
        let cancelled = false;
        supplierKycApi.getStatus()
            .then(app => { if (!cancelled) setKycStatus(app.status); })
            .catch(() => { if (!cancelled) setKycStatus('NOT_SUBMITTED'); })
            .finally(() => { if (!cancelled) setKycLoading(false); });
        return () => { cancelled = true; };
    }, [pathname]); // re-check after navigation (e.g. after submitting KYC)

    const handleLogout = () => {
        clearSession('supplier');
        router.push('/auth/supplier/login');
    };

    const isItemActive = (href: string) => pathname === href || pathname.startsWith(href + '/');
    const isKycExempt = KYC_EXEMPT_PATHS.some(p => pathname?.startsWith(p));
    const isApproved = kycStatus === 'APPROVED';
    const showActivationGate = !kycLoading && !isApproved && !isKycExempt;
    const headerBadgeMeta = getStatusMeta(kycStatus);

    const toggleMenu = (href: string, currentlyOpen: boolean) => {
        setOpenMenus(prev => ({ ...prev, [href]: !currentlyOpen }));
    };

    const renderItem = (item: SidebarItem) => {
        const hasChildren = !!item.children;
        // Open if the user toggled it open, otherwise default to open when on that route.
        const isOpen = hasChildren && (openMenus[item.href] ?? pathname.startsWith(item.href));
        const isActive = !hasChildren && isItemActive(item.href);
        const isKycItem = item.href === '/supplier/kyc';
        const itemLocked = !isApproved && !KYC_EXEMPT_PATHS.some(p => item.href.startsWith(p));
        const kycItemMeta = getStatusMeta(kycStatus);

        return (
            <Box key={item.href}>
                <UnstyledButton
                    onClick={() => {
                        if (itemLocked) {
                            router.push('/supplier/kyc');
                            return;
                        }
                        if (hasChildren) {
                            toggleMenu(item.href, isOpen);
                            return;
                        }
                        router.push(item.href);
                    }}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        padding: '12px 16px',
                        borderRadius: '8px',
                        backgroundColor: isActive || isOpen ? '#5383e8' : 'transparent',
                        color: isActive || isOpen ? '#ffffff' : itemLocked ? '#94a3b8' : '#475569',
                        fontWeight: isActive || isOpen ? 600 : 500,
                        fontSize: '14px',
                        justifyContent: collapsed ? 'center' : 'flex-start',
                        width: '100%',
                        transition: 'all 0.2s',
                        cursor: 'pointer',
                    }}
                >
                    <item.icon size={16} />
                    {!collapsed && (
                        <Text size="sm" fw="inherit" style={{ flex: 1 }}>
                            {item.label}
                        </Text>
                    )}
                    {!collapsed && isKycItem && kycStatus && kycStatus !== 'APPROVED' && (
                        <Badge size="xs" color={kycItemMeta.color} variant="filled">!</Badge>
                    )}
                    {!collapsed && itemLocked && !isKycItem && (
                        <FaLock size={10} style={{ opacity: 0.6 }} />
                    )}
                    {!collapsed && hasChildren && !itemLocked && (
                        isOpen ? <FaChevronUp size={12} /> : <FaChevronDown size={12} />
                    )}
                </UnstyledButton>

                {!collapsed && hasChildren && !itemLocked && (
                    <Collapse in={isOpen}>
                        <Box style={{ position: 'relative', marginLeft: '24px', paddingLeft: '0' }}>
                            <Box style={{
                                position: 'absolute',
                                left: '16px',
                                top: 0,
                                bottom: 0,
                                width: '1px',
                                backgroundColor: '#e2e8f0'
                            }} />
                            <Stack gap={0} mt={4}>
                                {item.children!.map((sub) => {
                                    const isSubActive = pathname === sub.href;
                                    return (
                                        <UnstyledButton
                                            key={sub.href}
                                            onClick={() => router.push(sub.href)}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                padding: '10px 16px',
                                                paddingLeft: '32px',
                                                color: isSubActive ? '#2b7fff' : '#4b5563',
                                                fontWeight: isSubActive ? 600 : 400,
                                                fontSize: '14px',
                                                position: 'relative',
                                                backgroundColor: 'transparent'
                                            }}
                                        >
                                            {isSubActive && (
                                                <Box style={{
                                                    position: 'absolute',
                                                    left: '16px',
                                                    top: 0,
                                                    bottom: 0,
                                                    width: '2px',
                                                    backgroundColor: '#2b7fff'
                                                }} />
                                            )}
                                            <Text size="sm" fw="inherit">{sub.label}</Text>
                                        </UnstyledButton>
                                    );
                                })}
                            </Stack>
                        </Box>
                    </Collapse>
                )}
            </Box>
        );
    };

    return (
        <Box style={{ display: 'flex', height: '100vh', backgroundColor: '#f8fafc' }}>
            {/* Sidebar */}
            <Box style={{
                width: collapsed ? '80px' : '260px',
                backgroundColor: '#ffffff',
                borderRight: '1px solid #e2e8f0',
                display: 'flex',
                flexDirection: 'column',
                transition: 'width 0.3s ease'
            }}>
                <Box p="lg" style={{ borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'flex-start' }}>
                    <Title order={3} fw={900} style={{ color: '#1e3a8a', letterSpacing: '0.5px' }}>
                        {collapsed ? 'PL' : 'PartLogiQ'}
                    </Title>
                </Box>

                <ScrollArea style={{ flex: 1 }} p="md">
                    <Stack gap="xs">
                        {sidebarItems.map(renderItem)}
                    </Stack>
                </ScrollArea>

                <Box p="md" style={{ borderTop: '1px solid #e2e8f0' }}>
                    <UnstyledButton
                        onClick={handleLogout}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '12px 16px',
                            color: '#e11d48',
                            fontWeight: 600,
                            justifyContent: collapsed ? 'center' : 'flex-start',
                            width: '100%'
                        }}
                    >
                        <FaSignOutAlt size={16} />
                        {!collapsed && <Text size="sm">Logout</Text>}
                    </UnstyledButton>
                </Box>
            </Box>

            {/* Main Content Area */}
            <Box style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                {/* Top Header */}
                <Group justify="space-between" p="md" style={{ backgroundColor: '#ffffff', borderBottom: '1px solid #e2e8f0' }}>
                    <ActionIcon variant="subtle" color="black" onClick={() => setCollapsed(!collapsed)}>
                        <FaBars size={18} />
                    </ActionIcon>

                    <Group gap="md">
                        {!kycLoading && kycStatus && (
                            <Badge
                                size="md"
                                color={headerBadgeMeta.color}
                                leftSection={headerBadgeMeta.icon}
                                variant="light"
                                style={{ cursor: 'pointer' }}
                                onClick={() => router.push('/supplier/kyc')}
                            >
                                {headerBadgeMeta.label}
                            </Badge>
                        )}

                        <ActionIcon variant="light" color="gray" radius="xl" size="md">
                            <FaBell size={16} />
                        </ActionIcon>

                        <Menu shadow="md" width={200}>
                            <Menu.Target>
                                <UnstyledButton style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Avatar color="blue" radius="xl">S</Avatar>
                                    <Box style={{ textAlign: 'left' }}>
                                        <Text size="sm" fw={600}>{userName}</Text>
                                        <Text size="xs" c="dimmed">Seller</Text>
                                    </Box>
                                </UnstyledButton>
                            </Menu.Target>
                            <Menu.Dropdown>
                                <Menu.Item leftSection={<FaIdCard size={14} />} onClick={() => router.push('/supplier/kyc')}>KYC Verification</Menu.Item>
                                <Menu.Item leftSection={<FaUserEdit size={14} />} onClick={() => router.push('/supplier/profile')}>Edit Profile</Menu.Item>
                                <Menu.Item leftSection={<FaCog size={14} />} onClick={() => router.push('/supplier/settings/store')}>Settings</Menu.Item>
                                <Menu.Item color="red" leftSection={<FaSignOutAlt size={14} />} onClick={handleLogout}>Logout</Menu.Item>
                            </Menu.Dropdown>
                        </Menu>
                    </Group>
                </Group>

                {/* Page Content */}
                <Box p="xl" style={{ flex: 1, overflowY: 'auto' }}>
                    {kycLoading ? (
                        <Box ta="center" p="xl"><Loader /></Box>
                    ) : showActivationGate ? (
                        <ActivationPendingScreen status={kycStatus} onGoToKyc={() => router.push('/supplier/kyc')} />
                    ) : (
                        children
                    )}
                </Box>
            </Box>
        </Box>
    );
}

// Inline activation-pending screen — shown when supplier hits a locked route
function ActivationPendingScreen({
    status,
    onGoToKyc,
}: {
    status: KycStatus | null;
    onGoToKyc: () => void;
}) {
    const meta = getStatusMeta(status);

    const headline =
        status === 'PENDING' ? 'Activation Under Review' :
            status === 'REJECTED' ? 'KYC Rejected' :
                'Activation Pending';

    const message =
        status === 'PENDING'
            ? "Your KYC application is being reviewed. You'll have full access once it's approved."
            : status === 'REJECTED'
                ? 'Your KYC submission was rejected. Please update your documents and resubmit for review.'
                : 'Complete your KYC verification to activate your supplier account and unlock all features.';

    return (
        <Box mt={60}>
            <Stack align="center" gap="md" maw={500} mx="auto">
                <Box p="md" style={{
                    backgroundColor: meta.color === 'green' ? '#d1fae5' : '#fef3c7',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 64,
                    height: 64,
                }}>
                    <Box style={{ transform: 'scale(2.5)' }}>{meta.icon}</Box>
                </Box>
                <Title order={2} ta="center">{headline}</Title>
                <Text c="dimmed" ta="center">{message}</Text>
                <UnstyledButton
                    onClick={onGoToKyc}
                    style={{
                        marginTop: 12,
                        padding: '12px 24px',
                        backgroundColor: '#0d9488',
                        color: 'white',
                        borderRadius: 8,
                        fontWeight: 600,
                    }}
                >
                    {status === 'PENDING' ? 'View KYC Status' : 'Complete KYC'}
                </UnstyledButton>
            </Stack>
        </Box>
    );
}
