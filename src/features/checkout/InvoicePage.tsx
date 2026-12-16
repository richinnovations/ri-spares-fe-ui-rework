'use client';

import { useRouter } from 'next/navigation';
import { useStoreLocale } from '@/providers/theme/ModuleThemeProvider';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import {
    selectCheckoutItems,
    selectCheckoutTotal,
    selectCheckoutCurrency,
} from '@/store/modules/checkout/checkoutSlice';
import {
    Container,
    Title,
    Grid,
    Paper,
    Group,
    Text,
    Button,
    Image,
    Divider,
    Box,
    Stack,
    Badge,
} from '@mantine/core';
import { CheckoutStepper, OrderSummaryCard } from './DeliveryInfoPage';

export default function InvoicePage() {
    const { locale } = useStoreLocale();
    const ar = locale === 'ar';
    const router = useRouter();
    const items = useSelector(selectCheckoutItems);
    const cartTotal = useSelector(selectCheckoutTotal);
    const currency = useSelector(selectCheckoutCurrency);
    const deliveryInfo = useSelector((state: RootState) => state.checkout.deliveryInfo);

    const deliveryFee = cartTotal > 0 ? parseFloat(Math.max(5.00, cartTotal * 0.05).toFixed(2)) : 0;
    const finalTotal = cartTotal + deliveryFee;

    const symbol = currency === 'USD' ? '$' : currency === 'INR' ? '₹' : currency;
    const formatPrice = (v: number) => `${symbol}${v.toFixed(2)}`;

    const invoiceNumber = `INV-${Date.now().toString().slice(-8)}`;
    const today = new Date().toLocaleDateString(ar ? 'ar-SA' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    return (
        <div style={{ backgroundColor: '#eef8f6', minHeight: '100vh', paddingBottom: '4rem' }}>
            <Container size="lg" py="xl">
                <CheckoutStepper active="invoice" />

                <Grid gutter="xl" align="flex-start">
                    {/* Invoice Panel */}
                    <Grid.Col span={{ base: 12, md: 8 }}>
                        <Paper withBorder radius="md" p={0} style={{ backgroundColor: '#fff', overflow: 'hidden' }}>
                            <Group justify="space-between" p="lg" style={{ borderBottom: '1px solid #e2e8f0' }}>
                                <Title order={3}>{ar ? 'تفاصيل الطلب' : 'Order Details'}</Title>
                                <Badge color="teal" variant="light" size="lg">
                                    {invoiceNumber}
                                </Badge>
                            </Group>

                            <Stack p="xl" gap="lg">
                                <Group justify="space-between">
                                    <div>
                                        <Text size="xs" c="dimmed" tt="uppercase" fw={600} mb={2}>{ar ? 'التاريخ' : 'Date'}</Text>
                                        <Text size="sm" fw={500}>{today}</Text>
                                    </div>
                                    <div style={{ textAlign: 'right' }}>
                                        <Text size="xs" c="dimmed" tt="uppercase" fw={600} mb={2}>{ar ? 'الحالة' : 'Status'}</Text>
                                        <Badge color="orange" variant="light">{ar ? 'بانتظار الدفع' : 'Pending Payment'}</Badge>
                                    </div>
                                </Group>

                                {deliveryInfo && (
                                    <Box
                                        style={{
                                            backgroundColor: '#f8fafc',
                                            borderRadius: 8,
                                            border: '1px solid #e2e8f0',
                                            padding: '1rem 1.25rem',
                                        }}
                                    >
                                        <Text size="xs" c="dimmed" tt="uppercase" fw={600} mb={6}>{ar ? 'عنوان التوصيل' : 'Ship To'}</Text>
                                        <Text size="sm" fw={600}>{deliveryInfo.firstName} {deliveryInfo.lastName}</Text>
                                        <Text size="sm" c="dimmed">{deliveryInfo.addressLine1}
                                            {deliveryInfo.addressLine2 ? `, ${deliveryInfo.addressLine2}` : ''}
                                        </Text>
                                        <Text size="sm" c="dimmed">
                                            {deliveryInfo.city}, {deliveryInfo.state} {deliveryInfo.zipCode}
                                        </Text>
                                        <Text size="sm" c="dimmed">{deliveryInfo.email} · {deliveryInfo.phone}</Text>
                                    </Box>
                                )}

                                <Group px="sm" style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '0.5rem' }}>
                                    <Text c="dimmed" size="sm" style={{ flex: 2 }}>{ar ? 'المنتج' : 'Product'}</Text>
                                    <Text c="dimmed" size="sm" ta="center" style={{ flex: 1 }}>{ar ? 'الكمية' : 'Qty'}</Text>
                                    <Text c="dimmed" size="sm" ta="center" style={{ flex: 1 }}>{ar ? 'سعر الوحدة' : 'Unit Price'}</Text>
                                    <Text c="dimmed" size="sm" ta="right" style={{ flex: 1 }}>{ar ? 'الإجمالي' : 'Total'}</Text>
                                </Group>

                                {items.map((item) => {
                                    const priceNum = typeof item.price === 'string'
                                        ? parseFloat((item.price as string).replace(/[^0-9.]/g, '')) || 0
                                        : (item.price || 0);
                                    const itemTotal = priceNum * item.quantity;

                                    return (
                                        <Paper
                                            key={item.id}
                                            withBorder radius="sm"
                                            p="md"
                                            style={{ borderColor: '#e2e8f0' }}
                                        >
                                            <Group wrap="nowrap" align="center">
                                                <Group wrap="nowrap" style={{ flex: 2 }}>
                                                    <Box style={{
                                                        width: 60, height: 60,
                                                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                        backgroundColor: '#f8fafc', borderRadius: 8, flexShrink: 0,
                                                    }}>
                                                        <Image
                                                            src={item.image ?? undefined}
                                                            height={52}
                                                            fit="contain"
                                                            fallbackSrc="https://placehold.co/60x60?text=Part"
                                                        />
                                                    </Box>
                                                    <div>
                                                        <Text fw={600} size="sm" lineClamp={1}>{item.title}</Text>
                                                        <Text size="xs" c="dimmed">Brand: {item.brand || 'OEM'}</Text>
                                                    </div>
                                                </Group>

                                                <Text size="sm" fw={600} ta="center" style={{ flex: 1 }}>
                                                    {item.quantity}
                                                </Text>
                                                <Text size="sm" ta="center" style={{ flex: 1 }}>
                                                    {formatPrice(priceNum)}
                                                </Text>
                                                <Text size="sm" fw={700} ta="right" style={{ flex: 1 }}>
                                                    {formatPrice(itemTotal)}
                                                </Text>
                                            </Group>
                                        </Paper>
                                    );
                                })}

                                <Box style={{ paddingTop: '0.5rem' }}>
                                    <Group justify="flex-end" mb="xs">
                                        <Text size="sm" c="dimmed" style={{ minWidth: 120 }}>{ar ? 'المجموع الفرعي' : 'Subtotal'}</Text>
                                        <Text size="sm" fw={600} style={{ minWidth: 80, textAlign: 'right' }}>
                                            {formatPrice(cartTotal)}
                                        </Text>
                                    </Group>
                                    <Group justify="flex-end" mb="xs">
                                        <Text size="sm" c="dimmed" style={{ minWidth: 120 }}>{ar ? 'رسوم التوصيل' : 'Delivery Fee'}</Text>
                                        <Text size="sm" fw={600} style={{ minWidth: 80, textAlign: 'right' }}>
                                            {formatPrice(deliveryFee)}
                                        </Text>
                                    </Group>
                                    <Divider my="sm" style={{ maxWidth: 280, marginLeft: 'auto' }} />
                                    <Group justify="flex-end">
                                        <Text fw={700} style={{ minWidth: 120 }}>{ar ? 'الإجمالي' : 'Total'}</Text>
                                        <Text fw={800} size="lg" style={{ minWidth: 80, textAlign: 'right' }}>
                                            {formatPrice(finalTotal)}
                                        </Text>
                                    </Group>
                                </Box>
                            </Stack>

                            <Group p="xl" justify="space-between" style={{ borderTop: '1px solid #f1f5f9' }}>
                                <Button
                                    variant="outline" color="teal" size="md"
                                    onClick={() => router.push('/checkout/delivery')}
                                >
                                    ← EDIT DELIVERY
                                </Button>
                                <Button
                                    color="teal" size="md"
                                    style={{ backgroundColor: '#0f766e' }}
                                    onClick={() => router.push('/checkout/payment')}
                                    disabled={items.length === 0}
                                >
                                    PROCEED TO PAYMENT →
                                </Button>
                            </Group>
                        </Paper>
                    </Grid.Col>

                    {/* Order Summary */}
                    <Grid.Col span={{ base: 12, md: 4 }}>
                        <OrderSummaryCard
                            cartTotal={cartTotal}
                            deliveryFee={deliveryFee}
                            finalTotal={finalTotal}
                            formatPrice={formatPrice}
                            itemCount={items.length}
                        />
                    </Grid.Col>
                </Grid>
            </Container>
        </div>
    );
}
