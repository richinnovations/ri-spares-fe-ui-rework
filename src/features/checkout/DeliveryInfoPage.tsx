'use client';

import { useState, useEffect } from 'react';
import { useStoreLocale } from '@/providers/theme/ModuleThemeProvider';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { useAuthStatus } from '@/hooks/useAuthStatus';
import {
    Container, Title, Grid, Paper, Group, Text, Button, Badge, Loader,
    TextInput, Select, Divider, SimpleGrid, Textarea, Stack, Checkbox, Radio,
} from '@mantine/core';
import {
    saveDeliveryInfo,
    selectCheckoutItems,
    selectCheckoutTotal,
    selectCheckoutCurrency,
    selectIsQuoteCheckout,
} from '@/store/modules/checkout/checkoutSlice';
import {
    customerService,
    type Address,
    type CreateAddressDto,
} from '@/features/customer/services/customerService';
import * as r from '@/features/shared/validation/rules';
import { validateForm, type Rule } from '@/features/shared/validation/rules';

// ─── Data ─────────────────────────────────────────────────────────────────────

const COUNTRIES = [
    { value: 'US', label: 'United States' },
    { value: 'SA', label: 'Saudi Arabia' },
    { value: 'AE', label: 'United Arab Emirates' },
    { value: 'GB', label: 'United Kingdom' },
    { value: 'CA', label: 'Canada' },
    { value: 'AU', label: 'Australia' },
    { value: 'DE', label: 'Germany' },
    { value: 'FR', label: 'France' },
    { value: 'IN', label: 'India' },
    { value: 'MX', label: 'Mexico' },
];

const US_STATES = [
    'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN', 'IA',
    'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
    'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT',
    'VA', 'WA', 'WV', 'WI', 'WY',
].map((s) => ({ value: s, label: s }));

const DEFAULT_COUNTRY = 'IN';

const EMPTY_FORM = {
    firstName: '', lastName: '',
    country: DEFAULT_COUNTRY,
    addressLine1: '', addressLine2: '',
    city: '', state: '', zipCode: '',
    phone: '', email: '',
    createAccount: false,
    shipToDifferent: false,
    notes: '',
};

type DeliveryForm = typeof EMPTY_FORM;

/** API may return a country name ("India") or code ("IN"); the Select matches on code. */
function toCountryCode(input: string | null | undefined): string {
    if (!input) return DEFAULT_COUNTRY;
    const t = input.trim();
    const byCode = COUNTRIES.find((c) => c.value.toLowerCase() === t.toLowerCase());
    if (byCode) return byCode.value;
    const byName = COUNTRIES.find((c) => c.label.toLowerCase() === t.toLowerCase());
    return byName ? byName.value : DEFAULT_COUNTRY;
}

/** Map a saved address (+ the account email) into the full delivery payload. */
function addressToDelivery(addr: Address, email: string, notes: string): DeliveryForm {
    const [first, ...rest] = (addr.fullName || '').split(' ');
    return {
        ...EMPTY_FORM,
        firstName: first || '',
        lastName: rest.join(' '),
        country: toCountryCode(addr.country),
        addressLine1: addr.addressLine1 || '',
        addressLine2: (addr.addressLine2 as string) || '',
        city: addr.city || '',
        state: addr.state || '',
        zipCode: addr.postalCode || '',
        phone: addr.phone || '',
        email,
        notes,
    };
}

/** Country-aware rules: State is a dropdown for the US, free text elsewhere. */
function buildDeliveryRules(country: string): Record<string, Rule[]> {
    return {
        firstName: [r.required('First name is required')],
        lastName: [r.required('Last name is required')],
        country: [r.required('Select a country')],
        addressLine1: [r.required('Street address is required')],
        city: [r.required('Town / City is required')],
        state:
            country === 'US'
                ? [r.required('Select a state')]
                : [r.required('State / Province is required')],
        zipCode: [
            r.required('ZIP / postal code is required'),
            r.pattern(/^[A-Za-z0-9\s-]{3,10}$/, 'Enter a valid ZIP / postal code'),
        ],
        email: [r.required('Email is required'), r.email('Enter a valid email address')],
        phone: [r.pattern(/^[+]?[\d\s()-]{7,15}$/, 'Enter a valid phone number')],
    };
}

// ─── Shared Stepper ───────────────────────────────────────────────────────────

function CheckoutStepper({ active }: { active: 'cart' | 'signin' | 'delivery' | 'invoice' | 'payment' }) {
    const { isLoggedIn } = useAuthStatus();
    const { locale } = useStoreLocale();
    const ar = locale === 'ar';
    const isQuote = useSelector(selectIsQuoteCheckout);
    const steps = [
        { key: 'cart', label: isQuote ? (ar ? 'عرض السعر' : 'Quote') : (ar ? 'السلة' : 'Cart') },
        { key: 'signin', label: ar ? 'تسجيل الدخول' : 'Sign in' },
        { key: 'delivery', label: ar ? 'معلومات التوصيل' : 'Delivery Info' },
        { key: 'invoice', label: ar ? 'تفاصيل الطلب' : 'Order Details' },
        { key: 'payment', label: ar ? 'الدفع' : 'Payment' },
    ].filter(step => !isLoggedIn || step.key !== 'signin');
    return (
        <Group justify="center" gap="xl" mb={40} mt="md">
            {steps.map((step, i) => (
                <Group key={step.key} gap={0} align="center">
                    <Paper p="sm" px="lg" radius="sm" style={{
                        backgroundColor: step.key === active ? '#cdf1ed' : '#e2e8f0',
                        color: step.key === active ? '#0f766e' : '#64748b',
                        fontWeight: step.key === active ? 600 : 400,
                    }}>
                        {step.label}
                    </Paper>
                    {i < steps.length - 1 && (
                        <div style={{
                            borderTop: `2px dashed ${step.key === active ? '#99f6e4' : '#e2e8f0'}`,
                            width: '40px',
                        }} />
                    )}
                </Group>
            ))}
        </Group>
    );
}

export { CheckoutStepper };

// ─── Address card ─────────────────────────────────────────────────────────────

function AddressCard({
    addr, selected, onSelect, onSetDefault,
}: {
    addr: Address;
    selected: boolean;
    onSelect: () => void;
    onSetDefault: () => void;
}) {
    const { locale } = useStoreLocale();
    const ar = locale === 'ar';
    const isDefault = Boolean(addr.isDefault);
    return (
        <Paper
            withBorder radius="md" p="md"
            onClick={onSelect}
            style={{
                cursor: 'pointer',
                borderColor: selected ? '#0f766e' : '#e2e8f0',
                borderWidth: selected ? 2 : 1,
                backgroundColor: selected ? '#f0fdfa' : '#fff',
            }}
        >
            <Group justify="space-between" align="flex-start" wrap="nowrap">
                <Group align="flex-start" gap="sm" wrap="nowrap">
                    <Radio checked={selected} onChange={onSelect} color="teal" mt={2} />
                    <div>
                        <Group gap="xs">
                            <Text fw={600} size="sm">{addr.fullName}</Text>
                            {isDefault && (
                                <Badge color="teal" variant="light" size="sm">{ar ? 'الافتراضي' : 'Default'}</Badge>
                            )}
                        </Group>
                        <Text size="sm" c="dimmed">
                            {addr.addressLine1}
                            {addr.addressLine2 ? `, ${addr.addressLine2}` : ''}
                        </Text>
                        <Text size="sm" c="dimmed">
                            {addr.city}, {addr.state} {addr.postalCode}, {addr.country}
                        </Text>
                        {addr.phone && <Text size="sm" c="dimmed">{addr.phone}</Text>}
                    </div>
                </Group>
                {!isDefault && (
                    <Button
                        variant="subtle" color="teal" size="compact-xs"
                        onClick={(e) => { e.stopPropagation(); onSetDefault(); }}
                    >
                        {ar ? 'تعيين كافتراضي' : 'Set default'}
                    </Button>
                )}
            </Group>
        </Paper>
    );
}

// ─── Delivery Info Page ───────────────────────────────────────────────────────

export default function DeliveryInfoPage() {
    const { locale } = useStoreLocale();
    const ar = locale === 'ar';
    const router = useRouter();
    const dispatch = useDispatch();
    const items = useSelector(selectCheckoutItems);
    const { isLoggedIn } = useAuthStatus();
    const cartTotal = useSelector(selectCheckoutTotal);
    const currency = useSelector(selectCheckoutCurrency);
    const isQuote = useSelector(selectIsQuoteCheckout);

    const deliveryFee = cartTotal > 0 ? parseFloat(Math.max(5.00, cartTotal * 0.05).toFixed(2)) : 0;
    const finalTotal = cartTotal + deliveryFee;
    const symbol = currency === 'USD' ? '$' : currency === 'INR' ? '₹' : currency;
    const fmt = (v: number) => `${symbol}${v.toFixed(2)}`;

    // Address book + selection
    const [addresses, setAddresses] = useState<Address[]>([]);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [accountEmail, setAccountEmail] = useState('');
    const [notes, setNotes] = useState('');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // 'select' shows the saved-address list; 'add' shows the form.
    const [mode, setMode] = useState<'select' | 'add'>('select');

    // Add-address form
    const [form, setForm] = useState<DeliveryForm>(EMPTY_FORM);
    const [errors, setErrors] = useState<Partial<Record<string, string>>>({});
    const [attempted, setAttempted] = useState(false);
    const isUS = form.country === 'US';

    useEffect(() => {
        (async () => {
            try {
                const [profile, list] = await Promise.all([
                    customerService.getProfile(),
                    customerService.getAddresses(),
                ]);
                setAccountEmail(profile.email || '');
                setForm((p) => ({ ...p, email: profile.email || '' }));
                setAddresses(list || []);

                if (list && list.length > 0) {
                    const def = list.find((a) => a.isDefault) ?? list[0];
                    setSelectedId(def.id);
                    setMode('select');
                } else {
                    setMode('add'); // no saved addresses → go straight to the form
                }
            } catch (err) {
                console.error('[Delivery load error]', err);
                setMode('add');
            } finally {
                setLoading(false);
            }
        })();
    }, []);

    // ── Add-form validation (country-aware, live after first submit) ──────────
    const revalidate = (next: DeliveryForm) => {
        setErrors(validateForm(next as unknown as Record<string, string>, buildDeliveryRules(next.country)));
    };
    const update = (field: keyof DeliveryForm, value: string | boolean) => {
        const next = { ...form, [field]: value };
        setForm(next);
        if (attempted) revalidate(next);
        else if (errors[field]) setErrors((p) => ({ ...p, [field]: '' }));
    };
    const validate = () => {
        const found = validateForm(
            form as unknown as Record<string, string>,
            buildDeliveryRules(form.country),
        );
        setErrors(found);
        return Object.keys(found).length === 0;
    };

    // ── Actions ───────────────────────────────────────────────────────────────

    const openAddForm = () => {
        setForm({ ...EMPTY_FORM, email: accountEmail });
        setErrors({});
        setAttempted(false);
        setMode('add');
    };

    // Save the typed address, then drop back to the list with it selected.
    const handleSaveAddress = async () => {
        setAttempted(true);
        if (!validate()) return;

        setSaving(true);
        try {
            // Keys map to CreateAddressDto (Omit<Address,'id'>). isDefault is an
            // extra key allowed by Address's index signature; if your backend DTO
            // uses whitelist:true it will be stripped — see notes.
            const payload = {
                fullName: `${form.firstName} ${form.lastName}`.trim(),
                addressLine1: form.addressLine1,
                addressLine2: form.addressLine2 || undefined,
                city: form.city,
                state: form.state,
                postalCode: form.zipCode,
                country: form.country,
                phone: form.phone || undefined,
                isDefault: addresses.length === 0, // first one becomes default
            } as CreateAddressDto;

            const created = await customerService.createAddress(payload);

            setAddresses((prev) => [...prev, created]);
            setSelectedId(created.id);
            setMode('select');
        } catch (err) {
            console.error('[Add address error]', err);
            setErrors((p) => ({ ...p, addressLine1: 'Could not save address. Please try again.' }));
        } finally {
            setSaving(false);
        }
    };

    const handleSetDefault = async (id: string) => {
        try {
            await customerService.setDefaultAddress(id);
            setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
        } catch (err) {
            console.error('[Set default error]', err);
        }
    };

    // Continue with the selected saved address.
    const handleContinue = () => {
        const chosen = addresses.find((a) => a.id === selectedId);
        if (!chosen) return;
        dispatch(saveDeliveryInfo(addressToDelivery(chosen, accountEmail, notes)));
        router.push('/checkout/invoice');
    };

    const handleBack = () => {
        if (mode === 'add' && addresses.length > 0) {
            setMode('select'); // cancel add → back to list
            return;
        }
        router.push(isQuote ? '/account?tab=quotes' : '/cart');
    };

    // ── Render ────────────────────────────────────────────────────────────────

    return (
        <div style={{ backgroundColor: '#eef8f6', minHeight: '100vh', paddingBottom: '4rem' }}>
            <Container size="lg" py="xl">
                <CheckoutStepper active="delivery" />

                <Grid gutter="xl" align="flex-start">
                    <Grid.Col span={{ base: 12, md: 8 }}>
                        <Paper withBorder radius="md" p={0} style={{ backgroundColor: '#fff', overflow: 'hidden' }}>
                            <Group p="lg" style={{ borderBottom: '1px solid #e2e8f0' }}>
                                <Title order={3}>
                                    {mode === 'add' ? (ar ? 'إضافة عنوان التوصيل' : 'Add delivery address') : (ar ? 'عنوان التوصيل' : 'Delivery address')}
                                </Title>
                            </Group>

                            {loading ? (
                                <Group justify="center" p="xl"><Loader color="teal" /></Group>
                            ) : mode === 'select' ? (
                                // ── SELECT: saved-address cards ───────────────────────
                                <Stack p="xl" gap="md">
                                    {addresses.map((addr) => (
                                        <AddressCard
                                            key={addr.id}
                                            addr={addr}
                                            selected={selectedId === addr.id}
                                            onSelect={() => setSelectedId(addr.id)}
                                            onSetDefault={() => handleSetDefault(addr.id)}
                                        />
                                    ))}

                                    <Button
                                        variant="outline" color="teal"
                                        onClick={openAddForm}
                                        style={{ borderStyle: 'dashed' }}
                                    >
                                        {ar ? '+ إضافة عنوان جديد' : '+ Add new address'}
                                    </Button>

                                    <Textarea
                                        label={ar ? 'ملاحظات الطلب (اختياري)' : 'Order notes (optional)'}
                                        placeholder={ar ? 'ملاحظات حول طلبك أو التوصيل' : 'Notes about your order, e.g. special notes for delivery.'}
                                        value={notes}
                                        onChange={(e) => setNotes(e.target.value)}
                                        rows={3}
                                        styles={inputStyles}
                                    />
                                </Stack>
                            ) : (
                                // ── ADD: the validated address form ───────────────────
                                <Stack p="xl" gap="md">
                                    <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
                                        <TextInput label={ar ? 'الاسم الأول *' : 'First name *'} value={form.firstName}
                                            onChange={(e) => update('firstName', e.target.value)}
                                            error={errors.firstName} styles={inputStyles} />
                                        <TextInput label={ar ? 'اسم العائلة *' : 'Last name *'} value={form.lastName}
                                            onChange={(e) => update('lastName', e.target.value)}
                                            error={errors.lastName} styles={inputStyles} />
                                    </SimpleGrid>

                                    <Select label={ar ? 'الدولة / المنطقة *' : 'Country / Region *'} data={COUNTRIES} value={form.country}
                                        onChange={(v) => update('country', v || DEFAULT_COUNTRY)}
                                        error={errors.country} styles={inputStyles} searchable />

                                    <div>
                                        <Text size="sm" fw={600} mb={5} style={{ color: '#374151' }}>{ar ? 'عنوان الشارع *' : 'Street address *'}</Text>
                                        <Stack gap="xs">
                                            <TextInput placeholder={ar ? 'رقم المبنى واسم الشارع' : 'House number and street name'} value={form.addressLine1}
                                                onChange={(e) => update('addressLine1', e.target.value)}
                                                error={errors.addressLine1} styles={inputStyles} />
                                            <TextInput placeholder={ar ? 'الشقة أو الوحدة (اختياري)' : 'Apartment, suite, unit, etc. (optional)'} value={form.addressLine2}
                                                onChange={(e) => update('addressLine2', e.target.value)}
                                                styles={inputStyles} />
                                        </Stack>
                                    </div>

                                    <TextInput label={ar ? 'المدينة *' : 'Town / City *'} value={form.city}
                                        onChange={(e) => update('city', e.target.value)}
                                        error={errors.city} styles={inputStyles} />

                                    <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="md">
                                        {isUS ? (
                                            <Select label={ar ? 'المنطقة *' : 'State *'} placeholder={ar ? 'اختر المنطقة' : 'Select state'} data={US_STATES}
                                                value={form.state} onChange={(v) => update('state', v || '')}
                                                error={errors.state} styles={inputStyles} searchable />
                                        ) : (
                                            <TextInput label={ar ? 'المنطقة / المحافظة *' : 'State / Province *'} placeholder="e.g. Kerala"
                                                value={form.state} onChange={(e) => update('state', e.target.value)}
                                                error={errors.state} styles={inputStyles} />
                                        )}
                                        <TextInput label={ar ? 'الرمز البريدي *' : 'ZIP / Postal Code *'} placeholder={isUS ? 'e.g. 90001' : 'e.g. 690515'}
                                            value={form.zipCode} onChange={(e) => update('zipCode', e.target.value)}
                                            error={errors.zipCode} maxLength={10} styles={inputStyles} />
                                    </SimpleGrid>

                                    <TextInput label={ar ? 'الهاتف (اختياري)' : 'Phone (optional)'} type="tel" placeholder="(555) 000-0000"
                                        value={form.phone} onChange={(e) => update('phone', e.target.value)}
                                        error={errors.phone} styles={inputStyles} />

                                    <TextInput label={ar ? 'البريد الإلكتروني *' : 'Email address *'} type="email" placeholder="jane@example.com"
                                        value={form.email} onChange={(e) => update('email', e.target.value)}
                                        error={errors.email} styles={inputStyles} />

                                    {!isLoggedIn && (
                                        <Checkbox label={ar ? 'إنشاء حساب؟' : 'Create an account?'} checked={form.createAccount}
                                            onChange={(e) => update('createAccount', e.target.checked)}
                                            color="teal" styles={{ label: { fontSize: '14px', cursor: 'pointer' } }} />
                                    )}
                                </Stack>
                            )}

                            <Group p="xl" justify="space-between" style={{ borderTop: '1px solid #f1f5f9' }}>
                                <Button variant="outline" color="teal" size="md" onClick={handleBack}>
                                    {mode === 'add' && addresses.length > 0
                                        ? (ar ? '→ العودة للعناوين' : '← BACK TO SAVED')
                                        : (ar ? (isQuote ? '→ العودة لعروض الأسعار' : '→ العودة للسلة') : `← ${isQuote ? 'BACK TO QUOTES' : 'BACK TO CART'}`)}
                                </Button>

                                {mode === 'add' ? (
                                    <Button color="teal" size="md" style={{ backgroundColor: '#0f766e' }}
                                        loading={saving} onClick={handleSaveAddress}>
                                        {ar ? 'حفظ العنوان ←' : 'SAVE ADDRESS →'}
                                    </Button>
                                ) : (
                                    <Button color="teal" size="md" style={{ backgroundColor: '#0f766e' }}
                                        disabled={!selectedId} onClick={handleContinue}>
                                        {ar ? 'متابعة إلى تفاصيل الطلب ←' : 'CONTINUE TO INVOICE →'}
                                    </Button>
                                )}
                            </Group>
                        </Paper>
                    </Grid.Col>

                    <Grid.Col span={{ base: 12, md: 4 }}>
                        <OrderSummaryCard
                            cartTotal={cartTotal}
                            deliveryFee={deliveryFee}
                            finalTotal={finalTotal}
                            formatPrice={fmt}
                            itemCount={items.length}
                        />
                    </Grid.Col>
                </Grid>
            </Container>
        </div>
    );
}

// ─── Reusable Order Summary sidebar ──────────────────────────────────────────

export function OrderSummaryCard({
    cartTotal, deliveryFee, finalTotal, formatPrice, itemCount,
    actionLabel, onAction, actionDisabled,
}: {
    cartTotal: number;
    deliveryFee: number;
    finalTotal: number;
    formatPrice: (v: number) => string;
    itemCount: number;
    actionLabel?: string;
    onAction?: () => void;
    actionDisabled?: boolean;
}) {
    const items = useSelector(selectCheckoutItems);
    const { locale } = useStoreLocale();
    const ar = locale === 'ar';

    return (
        <Paper withBorder radius="md" p="xl" style={{ backgroundColor: '#fff' }}>
            <Title order={3} mb="xl">{ar ? 'طلبك' : 'Your order'}</Title>

            <Stack gap={0} mb="md">
                {items.map((item, idx) => {
                    const priceNum = typeof item.price === 'string'
                        ? parseFloat((item.price as string).replace(/[^0-9.]/g, '')) || 0
                        : (item.price || 0);
                    const itemTotal = priceNum * item.quantity;

                    return (
                        <div key={item.id}>
                            <Group justify="space-between" align="flex-start" py="sm">
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <Text size="sm" fw={600} lineClamp={1}>{item.title}</Text>
                                    {item.brand && <Text size="xs" c="dimmed">{item.brand}</Text>}
                                    <Text size="xs" c="dimmed">
                                        {item.partNumber ? `Part #${item.partNumber}` : ''}{' '}×{item.quantity}
                                    </Text>
                                </div>
                                <Text size="sm" fw={600} style={{ flexShrink: 0 }}>
                                    {formatPrice(itemTotal)}
                                </Text>
                            </Group>
                            {idx < items.length - 1 && <Divider />}
                        </div>
                    );
                })}
            </Stack>

            <Divider mb="md" />
            <Group justify="space-between" mb="xs">
                <Text fw={600}>{ar ? 'المجموع الفرعي' : 'Subtotal'}</Text>
                <Text fw={600}>{formatPrice(cartTotal)}</Text>
            </Group>
            <Group justify="space-between" mb="md">
                <Text c="dimmed">{ar ? 'الشحن' : 'Shipping'}</Text>
                <Text fw={600}>{formatPrice(deliveryFee)}</Text>
            </Group>
            <Divider mb="md" />
            <Group justify="space-between" mb={actionLabel ? 'xl' : 0}>
                <Text size="lg" fw={700}>{ar ? 'الإجمالي' : 'Total'}</Text>
                <Text size="lg" fw={800}>{formatPrice(finalTotal)}</Text>
            </Group>

            {actionLabel && onAction && (
                <Button fullWidth color="teal" size="lg" radius="sm" mt="xl"
                    style={{ backgroundColor: '#0f766e' }}
                    disabled={actionDisabled || itemCount === 0}
                    onClick={onAction}>
                    {actionLabel}
                </Button>
            )}
        </Paper>
    );
}

const inputStyles = {
    label: { fontSize: '13px', fontWeight: 600 as const, marginBottom: '4px', color: '#374151' },
    input: { borderColor: '#d1d5db' },
};