// 'use client';

// import { useState, useEffect } from 'react';
// import { useRouter } from 'next/navigation';
// import { useDispatch, useSelector } from 'react-redux';
// import { notifications } from '@mantine/notifications';
// import { RootState, AppDispatch } from '@/store';
// import { selectCartItems, selectCartTotal, clearCart } from '@/store/modules/cart/slice';
// import {
//     Container, Title, Grid, Paper, Group, Text, Button,
//     TextInput, Divider, Stack, SimpleGrid, Loader,
//     Box, Image, ThemeIcon, Modal,
// } from '@mantine/core';
// import { FaCheckCircle, FaDownload, FaTruck } from 'react-icons/fa';
// import { CheckoutStepper } from './DeliveryInfoPage';
// import { placeOrderSuccess, placeOrderFailure, setProcessing } from '@/store/modules/checkout/checkoutSlice';
// import { generateInvoicePDF } from '@/utils/generateInvoicePDF';
// import { UI_TEXT } from '@/features/shared/config/textConstants';
// import { checkoutFromCart } from '@/features/checkout/services/checkoutService';
// import { cancellationService } from '@/features/cancellation/services/cancellationService';

// // ─── Mock API — swap this when backend is ready ───────────────────────────────
// const mockPlaceOrder = (): Promise<{ orderId: string; estimatedDelivery: string }> =>
//     new Promise((res) =>
//         setTimeout(() => res({
//             orderId: `PQ-${Date.now().toString().slice(-8)}`,
//             estimatedDelivery: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000)
//                 .toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }),
//         }), 2000)
//     );

// // ─── Types ────────────────────────────────────────────────────────────────────
// type PaymentMethod = 'recommended' | 'card' | 'cod' | 'wallets' | 'bnpl' | 'netbanking';

// const METHODS: { key: PaymentMethod; label: string }[] = [
//     { key: 'recommended', label: 'Recommended'      },
//     { key: 'card',        label: 'Credit/Debit Card' },
//     { key: 'cod',         label: 'Cash On Delivery'  },
//     { key: 'wallets',     label: 'Wallets'           },
//     { key: 'bnpl',        label: 'BNPL'              },
//     { key: 'netbanking',  label: 'Net Banking'       },
// ];

// // ─── Helpers ──────────────────────────────────────────────────────────────────
// const fmtCard = (v: string) =>
//     v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();

// const fmtExpiry = (v: string) => {
//     const d = v.replace(/\D/g, '').slice(0, 4);
//     return d.length >= 3 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
// };

// const fieldStyles = {
//     input: { borderColor: '#d1d5db', borderRadius: 6 },
// };

// // ─── Card Form ────────────────────────────────────────────────────────────────
// function CardForm({ onPay, isProcessing }: {
//     onPay: () => void;
//     isProcessing: boolean;
// }) {
//     const [card, setCard]     = useState({ number: '', name: '', expiry: '', cvv: '' });
//     const [errors, setErrors] = useState<Record<string, string>>({});

//     const validate = () => {
//         const e: Record<string, string> = {};
//         if (card.number.replace(/\s/g, '').length < 15) e.number = 'Invalid card number';
//         if (!card.name.trim())                           e.name   = 'Required';
//         if (card.expiry.length < 5)                     e.expiry = 'Invalid date';
//         if (card.cvv.length < 3)                        e.cvv    = 'Invalid CVV';
//         setErrors(e);
//         return Object.keys(e).length === 0;
//     };

//     return (
//         <Stack gap="md">
//             <Text size="sm" fw={600} style={{ color: '#374151' }}>{ar ? 'بطاقة ائتمان / خصم' : 'Credit/ Debit Card'}</Text>
//             <Text size="sm" c="dimmed">{ar ? 'أدخل بيانات البطاقة.' : 'Enter your card details.'}</Text>

//             <TextInput
//                 placeholder={ar ? 'رقم البطاقة' : 'Card Number'}
//                 value={card.number}
//                 onChange={(e) => setCard((p) => ({ ...p, number: fmtCard(e.target.value) }))}
//                 error={errors.number}
//                 inputMode="numeric"
//                 maxLength={19}
//                 styles={fieldStyles}
//             />
//             <TextInput
//                 placeholder={ar ? 'الاسم على البطاقة' : 'Name on card'}
//                 value={card.name}
//                 onChange={(e) => setCard((p) => ({ ...p, name: e.target.value }))}
//                 error={errors.name}
//                 styles={fieldStyles}
//             />
//             <SimpleGrid cols={2} spacing="sm">
//                 <TextInput
//                     placeholder={ar ? 'تاريخ الانتهاء (شهر/سنة)' : 'Valid Thru (MM/YY)'}
//                     value={card.expiry}
//                     onChange={(e) => setCard((p) => ({ ...p, expiry: fmtExpiry(e.target.value) }))}
//                     error={errors.expiry}
//                     maxLength={5}
//                     styles={fieldStyles}
//                 />
//                 <TextInput
//                     placeholder={ar ? 'رمز الأمان' : 'CVV'}
//                     type="password"
//                     value={card.cvv}
//                     onChange={(e) => setCard((p) => ({ ...p, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) }))}
//                     error={errors.cvv}
//                     maxLength={4}
//                     styles={fieldStyles}
//                 />
//             </SimpleGrid>

//             <Button
//                 fullWidth color="teal" size="md" radius="sm"
//                 style={{ backgroundColor: '#0f766e', marginTop: 4 }}
//                 onClick={() => { if (validate()) onPay(); }}
//                 disabled={isProcessing}
//             >
//                 {isProcessing
//                     ? <Group gap="xs"><Loader size="xs" color="white" />Processing…</Group>
//                     : (ar ? 'ادفع الآن' : 'Pay Now')
//                 }
//             </Button>
//         </Stack>
//     );
// }

// // ─── Cash On Delivery Panel ───────────────────────────────────────────────────
// function CodPanel({ onPay, isProcessing }: { onPay: () => void; isProcessing: boolean }) {
//     return (
//         <Stack gap="md">
//             <Text size="sm" fw={600} style={{ color: '#374151' }}>{ar ? 'الدفع عند الاستلام' : 'Cash On Delivery'}</Text>
//             <Box style={{
//                 backgroundColor: '#f0fdfa', border: '1px solid #99f6e4',
//                 borderRadius: 8, padding: '1rem',
//             }}>
//                 <Group gap="sm" align="flex-start">
//                     <FaTruck size={18} color="#0f766e" style={{ marginTop: 2 }} />
//                     <Text size="sm" c="dimmed" style={{ flex: 1 }}>
//                         Pay in cash when your order is delivered to your address.
//                         No advance payment required.
//                     </Text>
//                 </Group>
//             </Box>
//             <Button
//                 fullWidth color="teal" size="md" radius="sm"
//                 style={{ backgroundColor: '#0f766e' }}
//                 onClick={onPay}
//                 disabled={isProcessing}
//             >
//                 {isProcessing
//                     ? <Group gap="xs"><Loader size="xs" color="white" />Processing…</Group>
//                     : (ar ? 'تأكيد الطلب' : 'Place Order')
//                 }
//             </Button>
//         </Stack>
//     );
// }

// // ─── Coming Soon panel for unbuilt methods ────────────────────────────────────
// function ComingSoonPanel({ label }: { label: string }) {
//     return (
//         <Stack gap="sm">
//             <Text size="sm" fw={600} style={{ color: '#374151' }}>{label}</Text>
//             <Box style={{
//                 backgroundColor: '#f8fafc', border: '1px dashed #cbd5e1',
//                 borderRadius: 8, padding: '2.5rem', textAlign: 'center',
//             }}>
//                 <Text size="sm" c="dimmed">{ar ? 'طريقة الدفع هذه ستكون متاحة قريباً.' : `${label} payments coming soon.`}</Text>
//                 <Text size="xs" c="dimmed" mt={4}>{ar ? 'سيتوفر هذا الخيار قريباً.' : 'This option will be available shortly.'}</Text>
//             </Box>
//         </Stack>
//     );
// }

// // ─── Cart Totals sidebar ──────────────────────────────────────────────────────
// function CartTotals() {
//     const cartTotal   = useSelector(selectCartTotal);
//     const deliveryFee = cartTotal > 0 ? parseFloat(Math.max(5.00, cartTotal * 0.05).toFixed(2)) : 0;
//     const finalTotal  = cartTotal + deliveryFee;
//     const fmt = (v: number) => `$${v.toFixed(2)}`;

//     return (
//         <Paper withBorder radius="md" p="xl" style={{ backgroundColor: '#fff' }}>
//             <Title order={3} mb="xl">{ar ? 'إجمالي السلة' : 'Cart totals'}</Title>

//             <Group justify="space-between" mb="sm">
//                 <Text size="md">{ar ? 'المجموع الفرعي' : 'Subtotal'}</Text>
//                 <Text fw={600}>{fmt(cartTotal)}</Text>
//             </Group>
//             <Group justify="space-between" mb="xl">
//                 <Text size="md">{ar ? 'الشحن' : 'Shipping'}</Text>
//                 <Text fw={600}>{fmt(deliveryFee)}</Text>
//             </Group>

//             <Divider my="md" />

//             <Group justify="space-between">
//                 <Text size="lg" fw={700}>{ar ? 'الإجمالي' : 'Total'}</Text>
//                 <Text size="lg" fw={800}>{fmt(finalTotal)}</Text>
//             </Group>
//         </Paper>
//     );
// }

// // ─── Order Confirmed screen ───────────────────────────────────────────────────
// function OrderConfirmed() {
//     const router    = useRouter();
//     const items     = useSelector(selectCartItems);
//     const cartTotal = useSelector(selectCartTotal);
//     const { orderSummary, deliveryInfo } = useSelector((s: RootState) => s.checkout);

//     const [displayItems, setDisplayItems] = useState<any[]>([]);
//     const [displaySubtotal, setDisplaySubtotal] = useState<number>(0);

//     useEffect(() => {
//         const id = (orderSummary as any)?.orderId || (orderSummary as any)?.id || (orderSummary as any)?.orderNumber;
//         if (items && items.length > 0) {
//             setDisplayItems(items);
//             setDisplaySubtotal(cartTotal);
//         } else if (id) {
//             try {
//                 const cachedStr = localStorage.getItem(`order_items_${id}`);
//                 if (cachedStr) {
//                     const cached = JSON.parse(cachedStr);
//                     const mapped = cached.map((c: any) => ({
//                         id: c.id || c.catalogItemId,
//                         title: c.title,
//                         partNumber: c.partNumber || c.catalogItem?.partNumber,
//                         quantity: c.quantity,
//                         price: typeof c.price === 'string' ? parseFloat(c.price.replace(/[^0-9.]/g, '')) : (c.price || 0),
//                         image: c.image || c.catalogItem?.image
//                     }));
//                     setDisplayItems(mapped);
//                     const sub = mapped.reduce((sum: number, c: any) => sum + (c.price * c.quantity), 0);
//                     setDisplaySubtotal(sub);
//                 }
//             } catch (e) {
//                 console.error("Failed to load cached items in confirmation view:", e);
//             }
//         }
//     }, [items, cartTotal, orderSummary]);

//     const deliveryFee = displaySubtotal > 0 ? parseFloat(Math.max(5.00, displaySubtotal * 0.05).toFixed(2)) : 0;
//     const finalTotal  = displaySubtotal + deliveryFee;
//     const fmt = (v: number) => `$${v.toFixed(2)}`;
//     const [downloading, setDownloading] = useState(false);

//     const t = UI_TEXT.orderConfirmed;

//     const handleDownload = async () => {
//         if (!deliveryInfo || !orderSummary) return;
//         setDownloading(true);
//         try { await generateInvoicePDF(displayItems, deliveryInfo, orderSummary); }
//         catch (err) { console.error('PDF generation failed:', err); }
//         finally { setDownloading(false); }
//     };


//     return (
//         <div style={{ backgroundColor: '#ffffff', minHeight: '100vh', paddingBottom: '4rem' }}>
//             {/* ─── Full-width Banner ────────────────────────────────────────── */}
//             <Box style={{
//                 background: 'linear-gradient(90deg, #0d5a52 0%, #138377 100%)', // Dark green gradient to maintain overall theme
//                 padding: '3rem 4rem',
//                 position: 'relative',
//                 display: 'flex',
//                 justifyContent: 'space-between',
//                 alignItems: 'center',
//                 overflow: 'hidden',
//                 color: '#ffffff'
//             }}>
//                 <Stack gap={0} style={{ paddingLeft: '2rem' }}>
//                     <Text fw={900} size="xl" style={{ letterSpacing: 1, color: '#ffffff' }}>PartLogiQ</Text>
//                     <Title order={1} mt="lg" style={{ fontSize: '2.5rem', fontWeight: 600, color: '#ffffff' }}>
//                         {t.thanks}
//                     </Title>
//                 </Stack>
//                 {/* Right Decorative Shape similar to blue banner screenshot section */}
//                 <Box style={{
//                     backgroundColor: '#e5e7eb', 
//                     width: '35%',
//                     height: '140%',
//                     position: 'absolute',
//                     right: 0,
//                     top: '-20%',
//                     borderTopLeftRadius: '60px',
//                     borderBottomLeftRadius: '60px',
//                     opacity: 0.9
//                 }} />
//             </Box>

//             <Container size="md" py="xl">
//                 {/* ─── Custom Stepper ─────────────────────────────────────────── */}
//                 <Box my="xl" style={{ maxWidth: 600, marginLeft: 'auto', marginRight: 'auto' }}>
//                     <Group justify="space-between" align="center" style={{ position: 'relative' }}>
//                         {/* Connecting Line */}
//                         <div style={{
//                             position: 'absolute', top: '22px', left: '12%', right: '12%',
//                             height: '2px', borderTop: '2px dashed #9ca3af', zIndex: 0
//                         }} />

//                         {[
//                             { label: t.steps.confirmed, active: true },
//                             { label: t.steps.inTransit, active: false },
//                             { label: t.steps.delivered, active: false }
//                         ].map((s, idx) => (
//                             <Stack key={idx} align="center" gap="xs" style={{ zIndex: 1, flex: 1 }}>
//                                 <Box style={{
//                                     width: 45, height: 45, borderRadius: 8,
//                                     backgroundColor: s.active ? '#0f766e' : '#eef2f6', 
//                                     display: 'flex', alignItems: 'center', justifyContent: 'center',
//                                     fontWeight: 'bold', color: s.active ? '#fff' : '#4b5563',
//                                     border: s.active ? 'none' : '1px solid #d1d5db'
//                                 }}>
//                                     {s.active ? <FaCheckCircle size={18} /> : <div style={{ width: 12, height: 12, borderRadius: 2, backgroundColor: '#9ca3af' }} />}
//                                 </Box>
//                                 <Text size="xs" fw={s.active ? 600 : 400} style={{ color: '#000000' }}>
//                                     {s.label}
//                                 </Text>
//                             </Stack>
//                         ))}
//                     </Group>
//                 </Box>

//                 {/* ─── Confirmation Text ──────────────────────────────────────── */}
//                 <Stack align="center" gap="xs" my="xl">
//                     <Text fw={700} style={{ fontSize: '1.5rem', color: '#000000' }}>{t.confirmed}</Text>
//                     <Text c="dimmed" size="sm">{t.update}</Text>
//                     <Text c="dimmed" size="sm">{t.viewDetails}</Text>
//                     <Button
//                         mt="md" color="teal" size="sm" radius="md"
//                         style={{ backgroundColor: '#0f766e', padding: '0 2rem' }}
//                         onClick={() => router.push('/account?tab=orders')}
//                     >
//                         {t.viewOrderButton}
//                     </Button>
//                 </Stack>

//                 {/* ─── Order Meta Card ────────────────────────────────────────── */}
//                 <Box style={{
//                     backgroundColor: '#ecfdf5', 
//                     borderRadius: 12, padding: '2rem', marginBottom: '3rem'
//                 }}>
//                     <Stack gap="sm">
//                         <Text size="xs" c="dimmed" tt="uppercase" fw={600}>{t.orderNumber}</Text>
//                         <Text fw={800} style={{ fontSize: '1.25rem', fontFamily: 'monospace', color: '#000000' }}>
//                             {(orderSummary as any)?.orderNumber || orderSummary?.orderId || 'CZP12345678988546'}
//                         </Text>

//                         <Group justify="space-between" mt="md" align="flex-start">
//                             <Stack gap={4}>
//                                 <Text size="xs" fw={700} style={{ color: '#000000' }}>{t.orderDate}</Text>
//                                 <Text size="sm" fw={600} style={{ color: '#000000' }}>
//                                     {orderSummary?.placedAt || 'Month day, Year'}
//                                 </Text>

//                                 <Text size="xs" fw={700} mt="xs" style={{ color: '#000000' }}>{t.email}</Text>
//                                 <Text size="sm" fw={600} style={{ color: '#000000' }}>
//                                     {deliveryInfo?.email || 'email@domain.com'}
//                                 </Text>
//                             </Stack>

//                             <Stack gap={4}>
//                                 <Text size="xs" fw={700} style={{ color: '#000000' }}>{t.shippingDetail}</Text>
//                                 {deliveryInfo ? (
//                                     <>
//                                         <Text size="sm" fw={600} style={{ color: '#000000' }}>{deliveryInfo.addressLine1}</Text>
//                                         {deliveryInfo.addressLine2 && <Text size="sm" fw={600} style={{ color: '#000000' }}>{deliveryInfo.addressLine2}</Text>}
//                                         <Text size="sm" fw={600} style={{ color: '#000000' }}>{deliveryInfo.city}, {deliveryInfo.state}</Text>
//                                         <Text size="sm" fw={600} style={{ color: '#000000' }}>{deliveryInfo.zipCode}</Text>
//                                     </>
//                                 ) : (
//                                     <>
//                                         <Text size="sm" fw={600} style={{ color: '#000000' }}>Address line 01</Text>
//                                         <Text size="sm" fw={600} style={{ color: '#000000' }}>Address line 02</Text>
//                                         <Text size="sm" fw={600} style={{ color: '#000000' }}>Address line 03</Text>
//                                     </>
//                                 )}
//                             </Stack>
//                         </Group>
//                     </Stack>
//                 </Box>

//                 {/* ─── Items List ─────────────────────────────────────────────── */}
//                 <Stack gap="md" mb="xl">
//                     {displayItems.map((item) => {
//                         const p = typeof item.price === 'string'
//                             ? parseFloat(item.price.replace(/[^0-9.]/g, '')) || 0
//                             : (item.price || 0);
//                         return (
//                             <Box key={item.id} style={{
//                                 borderBottom: '1px solid #e5e7eb', paddingBottom: '1.5rem'
//                             }}>
//                                 <Group wrap="nowrap" justify="space-between">
//                                     <Group wrap="nowrap" gap="md">
//                                         <Box style={{
//                                             width: 64, height: 64, flexShrink: 0,
//                                             backgroundColor: '#f9fafb', borderRadius: 8,
//                                             border: '1px solid #f3f4f6',
//                                             display: 'flex', alignItems: 'center', justifyContent: 'center',
//                                         }}>
//                                             <Image src={item.image} height={50} fit="contain"
//                                                 fallbackSrc="https://placehold.co/64x64?text=Part" />
//                                         </Box>
//                                         <Stack gap={2}>
//                                             <Text size="sm" fw={700} style={{ color: '#000000' }}>{item.title}</Text>
//                                             <Text size="xs" c="dimmed">Part No: {item.partNumber || '—'}</Text>
//                                             <Text size="xs" c="dimmed">Qty: {item.quantity}</Text>
//                                             <Text size="xs" c="dimmed">Shipping Method: Standard</Text>
//                                         </Stack>
//                                     </Group>
//                                     <Text size="sm" fw={700} style={{ color: '#000000' }}>{fmt(p * item.quantity)}</Text>
//                                 </Group>
//                             </Box>
//                         );
//                     })}
//                 </Stack>

//                 {/* ─── Totals ─────────────────────────────────────────────────── */}
//                 <Box style={{ maxWidth: 300, marginLeft: 'auto' }}>
//                     <Stack gap="xs">
//                         <Group justify="space-between">
//                             <Text size="sm" c="dimmed">{t.subtotal}</Text>
//                             <Text size="sm" fw={600} style={{ color: '#000000' }}>{fmt(displaySubtotal)}</Text>
//                         </Group>
//                         <Group justify="space-between">
//                             <Text size="sm" c="dimmed">{t.shipping}</Text>
//                             <Text size="sm" fw={600} style={{ color: '#000000' }}>{fmt(deliveryFee)}</Text>
//                         </Group>
//                         <Divider my="xs" />
//                         <Group justify="space-between">
//                             <Text fw={700} style={{ color: '#000000' }}>{t.total}</Text>
//                             <Text fw={800} size="lg" style={{ color: '#000000' }}>{fmt(finalTotal)}</Text>
//                         </Group>
//                     </Stack>
//                 </Box>

//                 {/* ─── Download Invoice (Added UX Feature) ───────────────────── */}
//                 <Box style={{
//                     backgroundColor: '#f8fafc', border: '1px solid #e2e8f0',
//                     borderRadius: 10, padding: '1.25rem 1.5rem', marginTop: '3rem', marginBottom: '1rem'
//                 }}>
//                     <Group justify="space-between" align="center" wrap="nowrap">
//                         <div>
//                             <Text size="sm" fw={700}>Download Invoice</Text>
//                             <Text size="xs" c="dimmed" mt={2}>
//                                 Save a PDF copy of your receipt · {orderSummary?.orderId}
//                             </Text>
//                         </div>
//                         <Button
//                             variant="outline" color="teal" size="sm"
//                             leftSection={downloading
//                                 ? <Loader size={12} color="teal" />
//                                 : <FaDownload size={13} />
//                             }
//                             onClick={handleDownload}
//                             disabled={downloading}
//                             style={{ borderColor: '#0f766e', color: '#0f766e', flexShrink: 0 }}
//                         >
//                             {downloading ? 'Generating…' : 'Download PDF'}
//                         </Button>
//                     </Group>
//                 </Box>

//                 {/* ─── Footer Text ────────────────────────────────────────────── */}
//                 <Stack align="center" mt="5rem">
//                     <Text size="xs" c="dimmed" style={{ textAlign: 'center', maxWidth: '600px' }}>
//                         {t.footerNote}
//                     </Text>
//                     <Text fw={900} size="sm" style={{ letterSpacing: 1, color: '#111827' }} mt="xs">
//                         PartLogiQ
//                     </Text>
//                     <Button variant="subtle" color="teal" size="xs" mt="md" onClick={() => router.push('/')}>
//                         Continue Shopping
//                     </Button>
//                 </Stack>
//             </Container>
//         </div>
//     );
// }

// // ─── Main Payment Page ────────────────────────────────────────────────────────
// export default function PaymentPage() {
//     const dispatch  = useDispatch<AppDispatch>();
//     const router    = useRouter();
//     const items     = useSelector(selectCartItems);
//     const cartTotal = useSelector(selectCartTotal);
//     const { isProcessing, orderSummary, deliveryInfo } = useSelector((s: RootState) => s.checkout);
//     const deliveryFee = cartTotal > 0 ? parseFloat(Math.max(5.00, cartTotal * 0.05).toFixed(2)) : 0;
//     const finalTotal  = cartTotal + deliveryFee;
//     const fmt = (v: number) => `$${v.toFixed(2)}`;

//     const [activeMethod, setActiveMethod] = useState<PaymentMethod>('recommended');
//     const [isCancelModal, setIsCancelModal] = useState<boolean>(false);
//     const [currentOrder, setCurrentOrder] = useState<any | null>(null);
//     const [loadingCancel, setLoadingCancel] = useState(false);

//     const handleCancelOnDismiss = async () => {
//         if (!currentOrder?.orderId) {
//             setIsCancelModal(false);
//             router.push('/search');
//             return;
//         }

//         setLoadingCancel(true);
//         try {
//             await cancellationService.cancelOrder(
//                 currentOrder.orderId,
//                 'Payment session closed without completing payment',
//                 'CUSTOMER',
//             );
//             notifications.show({ title: 'Success', message: 'Order cancellation request updated securely', color: 'green' });
//         } catch (err) {
//             console.error('Cancel Error:', err);
//         } finally {
//             setLoadingCancel(false);
//             setIsCancelModal(false);
//             router.push('/search');
//         }
//     };

//     const loadRazorpay = () => {
//         return new Promise((resolve) => {
//             if ((window as any).Razorpay) {
//                 resolve(true);
//                 return;
//             }
//             const script = document.createElement('script');
//             script.id = 'razorpay-sdk';
//             script.src = 'https://checkout.razorpay.com/v1/checkout.js';
//             script.async = true;
//             script.onload = () => resolve(true);
//             script.onerror = () => resolve(false);
//             document.head.appendChild(script);
//         });
//     };

//     // Show confirmed screen once order placed
//     if (orderSummary) return <OrderConfirmed />;

//     const handlePay = async () => {
//         dispatch(setProcessing(true));
//         try {
//             const responseData = await checkoutFromCart(undefined, deliveryInfo ?? undefined);

//             const orderData = (responseData as any)?.data ?? responseData;
//             const hasData = Array.isArray(orderData) ? orderData.length > 0 : !!orderData;

//             const isLoaded = await loadRazorpay();
//             if (!isLoaded) {
//                 throw new Error("Razorpay SDK failed to load. Please disable adblockers/CORB-blocking extensions for testing.");
//             }

//             const order = Array.isArray(orderData) ? orderData[0] : orderData; 
//             const razorpayKey = order?.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_SRRJBpTVbC9im9"; 

//             let paymentSuccess = false;

//             const options: any = {
//                 key: razorpayKey,
//                 amount: order?.amount || 0,
//                 currency: order?.currency || "INR",
//                 name: "PartLogiQ",
//                 description: `Order ${order?.orderNumber || '—'}`,
//                 order_id: order?.gatewayOrderId || '',
//                 handler: function (response: any) {
//                     paymentSuccess = true;
//                     try {
//                         localStorage.setItem(`order_items_${order.orderId}`, JSON.stringify(items));
//                     } catch (e) {
//                         console.error('Failed to cache order items:', e);
//                     }
//                     dispatch(placeOrderSuccess({
//                         orderId: order.orderId,
//                         orderNumber: order.orderNumber || order.orderName,
//                         placedAt: new Date().toLocaleDateString('en-US', {
//                             year: 'numeric', month: 'long', day: 'numeric',
//                         }),
//                         estimatedDelivery: "5-7 Days"
//                     } as any));
//                     dispatch(clearCart());
//                 },


















































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































































//                 theme: { color: "#0f766e" },

//                 modal: {
//                     ondismiss: function() {
//                         if (!paymentSuccess) {
//                             // User closed the Razorpay overlay manually without paying
//                             console.log("Razorpay modal closed");
//                             dispatch(setProcessing(false));
//                             setCurrentOrder(order);
//                             setIsCancelModal(true);
//                         }
//                     }
//                 }
//             };

//             const rzp = new (window as any).Razorpay(options);

//             rzp.on('payment.failed', function (response: any) {
//                 console.error("Razorpay SDK Payment Error:", response.error);
//                 dispatch(setProcessing(false));
//                 setCurrentOrder(order);
//                 setIsCancelModal(true);
//             });

//             rzp.open();

//         } catch (err: any) {
//             console.error("Payment error:", err);
//             dispatch(placeOrderFailure(err.message || 'Payment failed. Please try again.'));
//             dispatch(setProcessing(false)); 
//             setIsCancelModal(true);
//         }
//     };

//     const renderRightPanel = () => {
//         switch (activeMethod) {
//             case 'recommended':
//             case 'card':
//                 return <CardForm onPay={handlePay} isProcessing={isProcessing} />;
//             case 'cod':
//                 return <CodPanel onPay={handlePay} isProcessing={isProcessing} />;
//             case 'wallets':
//                 return <ComingSoonPanel label="Wallets" />;
//             case 'bnpl':
//                 return <ComingSoonPanel label="BNPL" />;
//             case 'netbanking':
//                 return <ComingSoonPanel label="Net Banking" />;
//         }
//     };

//     return (
//         <div style={{ backgroundColor: '#eef8f6', minHeight: '100vh', paddingBottom: '4rem' }}>
//             <Container size="lg" py="xl">
//                 <CheckoutStepper active="payment" />

//                 <Grid gutter="xl" align="flex-start">

//                     {/* ── Left: Choose Payment Mode ──────────────────────── */}
//                     <Grid.Col span={{ base: 12, md: 8 }}>
//                         <Title order={3} mb="md">{ar ? 'اختر طريقة الدفع' : 'Choose Payment Mode'}</Title>

//                         {/* Two-column panel */}
//                         <Paper withBorder radius="md" p={0}
//                             style={{ backgroundColor: '#fff', overflow: 'hidden', display: 'flex', minHeight: 320 }}>

//                             {/* Method list */}
//                             <div style={{
//                                 width: 200, flexShrink: 0,
//                                 borderRight: '1px solid #e2e8f0',
//                                 backgroundColor: '#f8fafc',
//                             }}>
//                                 {METHODS.map((m) => (
//                                     <button
//                                         key={m.key}
//                                         onClick={() => setActiveMethod(m.key)}
//                                         style={{
//                                             width: '100%',
//                                             display: 'flex',
//                                             alignItems: 'center',
//                                             gap: 10,
//                                             padding: '14px 16px',
//                                             border: 'none',
//                                             borderLeft: activeMethod === m.key
//                                                 ? '3px solid #0f766e'
//                                                 : '3px solid transparent',
//                                             backgroundColor: activeMethod === m.key ? '#cdf1ed' : 'transparent',
//                                             cursor: 'pointer',
//                                             textAlign: 'left',
//                                             fontWeight: activeMethod === m.key ? 600 : 400,
//                                             color: activeMethod === m.key ? '#0f766e' : '#374151',
//                                             fontSize: 14,
//                                             transition: 'all 0.15s ease',
//                                         }}
//                                     >
//                                         {/* Radio circle */}
//                                         <div style={{
//                                             width: 16, height: 16, borderRadius: '50%', flexShrink: 0,
//                                             border: `2px solid ${activeMethod === m.key ? '#0f766e' : '#9ca3af'}`,
//                                             backgroundColor: activeMethod === m.key ? '#0f766e' : 'transparent',
//                                             display: 'flex', alignItems: 'center', justifyContent: 'center',
//                                         }}>
//                                             {activeMethod === m.key && (
//                                                 <div style={{
//                                                     width: 6, height: 6, borderRadius: '50%',
//                                                     backgroundColor: '#fff',
//                                                 }} />
//                                             )}
//                                         </div>
//                                         {ar ? ({ recommended: 'الموصى بها', card: 'بطاقة ائتمان / خصم', cod: 'الدفع عند الاستلام', wallets: 'المحافظ', bnpl: 'الدفع الآجل', netbanking: 'الخدمات المصرفية' } as Record<string, string>)[m.key] : m.label}
//                                     </button>
//                                 ))}
//                             </div>

//                             {/* Right content panel */}
//                             <div style={{ flex: 1, padding: '1.5rem' }}>
//                                 {renderRightPanel()}
//                             </div>
//                         </Paper>
//                     </Grid.Col>

//                     {/* ── Right: Cart Totals ─────────────────────────────── */}
//                     <Grid.Col span={{ base: 12, md: 4 }}>
//                         <CartTotals />
//                     </Grid.Col>
//                 </Grid>
//             <Modal 
//                 opened={isCancelModal} 
//                 onClose={handleCancelOnDismiss} 
//                 title={<Text fw={700}>{ar ? 'حالة الدفع' : 'Payment Status'}</Text>}
//                 centered
//                 overlayProps={{ backgroundOpacity: 0.55, blur: 3 }}
//                 withCloseButton={!loadingCancel}
//             >
//                 <Stack gap="md" align="center" py="lg">
//                     <ThemeIcon color="red" size={50} radius="xl" variant="light">
//                         <FaCheckCircle size={24} style={{ transform: 'rotate(45deg)' }} /> {/* Using a cross representation placeholder */}
//                     </ThemeIcon>
//                     <Title order={4}>{ar ? 'تم إلغاء الدفع أو تعذر إتمامه' : 'Payment Cancelled / Failed'}</Title>
//                     <Text size="sm" c="dimmed" ta="center">
//                         The payment session was cancelled or could not be processed. 
//                         Your order is being reverted securely that matches downstream states.
//                     </Text>
//                     <Button 
//                         color="teal" 
//                         fullWidth 
//                         mt="md" 
//                         onClick={handleCancelOnDismiss}
//                         loading={loadingCancel}
//                         style={{ backgroundColor: '#0f766e' }}
//                     >
//                         Back to Search
//                     </Button>
//                 </Stack>
//             </Modal>
//             </Container>
//         </div>
//     );
// }






'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useDispatch, useSelector } from 'react-redux';
import { notifications } from '@mantine/notifications';
import { RootState, AppDispatch } from '@/store';
import { clearCart } from '@/store/modules/cart/slice';
import {
    Container, Title, Grid, Paper, Group, Text, Button,
    TextInput, Divider, Stack, SimpleGrid, Loader,
    Box, Image, ThemeIcon, Modal,
} from '@mantine/core';
import { FaCheckCircle, FaDownload, FaTruck } from 'react-icons/fa';
import { CheckoutStepper } from './DeliveryInfoPage';
import {
    placeOrderSuccess,
    placeOrderFailure,
    setProcessing,
    clearQuoteCheckout,
    selectCheckoutItems,
    selectCheckoutTotal,
    selectCheckoutCurrency,
    selectCheckoutSource,
    selectIsQuoteCheckout,
    selectQuoteId,
} from '@/store/modules/checkout/checkoutSlice';
import { generateInvoicePDF } from '@/utils/generateInvoicePDF';
import { UI_TEXT } from '@/features/shared/config/textConstants';
import { useStoreLocale } from '@/providers/theme/ModuleThemeProvider';
import { checkoutFromCart, checkoutFromQuote } from '@/features/checkout/services/checkoutService';
import { cancellationService } from '@/features/cancellation/services/cancellationService';

// ─── Types ────────────────────────────────────────────────────────────────────
type PaymentMethod = 'recommended' | 'card' | 'cod' | 'wallets' | 'bnpl' | 'netbanking';

const METHODS: { key: PaymentMethod; label: string }[] = [
    { key: 'recommended', label: 'Recommended' },
    { key: 'card', label: 'Credit/Debit Card' },
    { key: 'cod', label: 'Cash On Delivery' },
    { key: 'wallets', label: 'Wallets' },
    { key: 'bnpl', label: 'BNPL' },
    { key: 'netbanking', label: 'Net Banking' },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmtCard = (v: string) =>
    v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();

const fmtExpiry = (v: string) => {
    const d = v.replace(/\D/g, '').slice(0, 4);
    return d.length >= 3 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
};

const fieldStyles = {
    input: { borderColor: '#d1d5db', borderRadius: 6 },
};

// ─── Card Form ────────────────────────────────────────────────────────────────
function CardForm({ onPay, isProcessing }: {
    onPay: () => void;
    isProcessing: boolean;
}) {
    const { locale } = useStoreLocale();
    const ar = locale === 'ar';
    const [card, setCard] = useState({ number: '', name: '', expiry: '', cvv: '' });
    const [errors, setErrors] = useState<Record<string, string>>({});

    const validate = () => {
        const e: Record<string, string> = {};
        if (card.number.replace(/\s/g, '').length < 15) e.number = 'Invalid card number';
        if (!card.name.trim()) e.name = 'Required';
        if (card.expiry.length < 5) e.expiry = 'Invalid date';
        if (card.cvv.length < 3) e.cvv = 'Invalid CVV';
        setErrors(e);
        return Object.keys(e).length === 0;
    };

    return (
        <Stack gap="md">
            <Text size="sm" fw={600} style={{ color: '#374151' }}>{ar ? 'بطاقة ائتمان / خصم' : 'Credit/ Debit Card'}</Text>
            <Text size="sm" c="dimmed">{ar ? 'أدخل بيانات البطاقة.' : 'Enter your card details.'}</Text>

            <TextInput
                placeholder={ar ? 'رقم البطاقة' : 'Card Number'}
                value={card.number}
                onChange={(e) => setCard((p) => ({ ...p, number: fmtCard(e.target.value) }))}
                error={errors.number}
                inputMode="numeric"
                maxLength={19}
                styles={fieldStyles}
            />
            <TextInput
                placeholder={ar ? 'الاسم على البطاقة' : 'Name on card'}
                value={card.name}
                onChange={(e) => setCard((p) => ({ ...p, name: e.target.value }))}
                error={errors.name}
                styles={fieldStyles}
            />
            <SimpleGrid cols={2} spacing="sm">
                <TextInput
                    placeholder={ar ? 'تاريخ الانتهاء (شهر/سنة)' : 'Valid Thru (MM/YY)'}
                    value={card.expiry}
                    onChange={(e) => setCard((p) => ({ ...p, expiry: fmtExpiry(e.target.value) }))}
                    error={errors.expiry}
                    maxLength={5}
                    styles={fieldStyles}
                />
                <TextInput
                    placeholder={ar ? 'رمز الأمان' : 'CVV'}
                    type="password"
                    value={card.cvv}
                    onChange={(e) => setCard((p) => ({ ...p, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) }))}
                    error={errors.cvv}
                    maxLength={4}
                    styles={fieldStyles}
                />
            </SimpleGrid>

            <Button
                fullWidth color="teal" size="md" radius="sm"
                style={{ backgroundColor: '#0f766e', marginTop: 4 }}
                onClick={() => { if (validate()) onPay(); }}
                disabled={isProcessing}
            >
                {isProcessing
                    ? <Group gap="xs"><Loader size="xs" color="var(--pl-color-on-primary)" />Processing…</Group>
                    : (ar ? 'ادفع الآن' : 'Pay Now')
                }
            </Button>
        </Stack>
    );
}

// ─── Cash On Delivery Panel ───────────────────────────────────────────────────
function CodPanel({ onPay, isProcessing }: { onPay: () => void; isProcessing: boolean }) {
    const { locale } = useStoreLocale();
    const ar = locale === 'ar';
    return (
        <Stack gap="md">
            <Text size="sm" fw={600} style={{ color: '#374151' }}>{ar ? 'الدفع عند الاستلام' : 'Cash On Delivery'}</Text>
            <Box style={{
                backgroundColor: '#f0fdfa', border: '1px solid #99f6e4',
                borderRadius: 8, padding: '1rem',
            }}>
                <Group gap="sm" align="flex-start">
                    <FaTruck size={18} color="#0f766e" style={{ marginTop: 2 }} />
                    <Text size="sm" c="dimmed" style={{ flex: 1 }}>
                        {ar ? 'ادفع نقداً عند توصيل طلبك إلى عنوانك، دون دفع مسبق.' : 'Pay in cash when your order is delivered to your address. No advance payment required.'}
                    </Text>
                </Group>
            </Box>
            <Button
                fullWidth color="teal" size="md" radius="sm"
                style={{ backgroundColor: '#0f766e' }}
                onClick={onPay}
                disabled={isProcessing}
            >
                {isProcessing
                    ? <Group gap="xs"><Loader size="xs" color="var(--pl-color-on-primary)" />Processing…</Group>
                    : (ar ? 'تأكيد الطلب' : 'Place Order')
                }
            </Button>
        </Stack>
    );
}

// ─── Coming Soon panel for unbuilt methods ────────────────────────────────────
function ComingSoonPanel({ label }: { label: string }) {
    const { locale } = useStoreLocale();
    const ar = locale === 'ar';
    return (
        <Stack gap="sm">
            <Text size="sm" fw={600} style={{ color: '#374151' }}>{label}</Text>
            <Box style={{
                backgroundColor: '#f8fafc', border: '1px dashed #cbd5e1',
                borderRadius: 8, padding: '2.5rem', textAlign: 'center',
            }}>
                <Text size="sm" c="dimmed">{ar ? 'طريقة الدفع هذه ستكون متاحة قريباً.' : `${label} payments coming soon.`}</Text>
                <Text size="xs" c="dimmed" mt={4}>{ar ? 'سيتوفر هذا الخيار قريباً.' : 'This option will be available shortly.'}</Text>
            </Box>
        </Stack>
    );
}

// ─── Cart Totals sidebar ──────────────────────────────────────────────────────
function CartTotals() {
    const { locale } = useStoreLocale();
    const ar = locale === 'ar';
    const cartTotal = useSelector(selectCheckoutTotal);
    const currency = useSelector(selectCheckoutCurrency);
    const deliveryFee = cartTotal > 0 ? parseFloat(Math.max(5.00, cartTotal * 0.05).toFixed(2)) : 0;
    const finalTotal = cartTotal + deliveryFee;
    const symbol = currency === 'USD' ? '$' : currency === 'INR' ? '₹' : currency;
    const fmt = (v: number) => `${symbol}${v.toFixed(2)}`;

    return (
        <Paper withBorder radius="md" p="xl" style={{ backgroundColor: '#fff' }}>
            <Title order={3} mb="xl">{ar ? 'إجمالي السلة' : 'Cart totals'}</Title>

            <Group justify="space-between" mb="sm">
                <Text size="md">{ar ? 'المجموع الفرعي' : 'Subtotal'}</Text>
                <Text fw={600}>{fmt(cartTotal)}</Text>
            </Group>
            <Group justify="space-between" mb="xl">
                <Text size="md">{ar ? 'الشحن' : 'Shipping'}</Text>
                <Text fw={600}>{fmt(deliveryFee)}</Text>
            </Group>

            <Divider my="md" />

            <Group justify="space-between">
                <Text size="lg" fw={700}>{ar ? 'الإجمالي' : 'Total'}</Text>
                <Text size="lg" fw={800}>{fmt(finalTotal)}</Text>
            </Group>
        </Paper>
    );
}

// ─── Order Confirmed screen ───────────────────────────────────────────────────
function OrderConfirmed() {
    const router = useRouter();
    const dispatch = useDispatch<AppDispatch>();
    const items = useSelector(selectCheckoutItems);
    const cartTotal = useSelector(selectCheckoutTotal);
    const currency = useSelector(selectCheckoutCurrency);
    const { orderSummary, deliveryInfo } = useSelector((s: RootState) => s.checkout);

    const [displayItems, setDisplayItems] = useState<any[]>([]);
    const [displaySubtotal, setDisplaySubtotal] = useState<number>(0);

    useEffect(() => {
        const id = (orderSummary as any)?.orderId || (orderSummary as any)?.id || (orderSummary as any)?.orderNumber;
        if (items && items.length > 0) {
            setDisplayItems(items);
            setDisplaySubtotal(cartTotal);
        } else if (id) {
            try {
                const cachedStr = localStorage.getItem(`order_items_${id}`);
                if (cachedStr) {
                    const cached = JSON.parse(cachedStr);
                    const mapped = cached.map((c: any) => ({
                        id: c.id || c.catalogItemId,
                        title: c.title,
                        partNumber: c.partNumber || c.catalogItem?.partNumber,
                        quantity: c.quantity,
                        price: typeof c.price === 'string' ? parseFloat(c.price.replace(/[^0-9.]/g, '')) : (c.price || 0),
                        image: c.image || c.catalogItem?.image
                    }));
                    setDisplayItems(mapped);
                    const sub = mapped.reduce((sum: number, c: any) => sum + (c.price * c.quantity), 0);
                    setDisplaySubtotal(sub);
                }
            } catch (e) {
                console.error("Failed to load cached items in confirmation view:", e);
            }
        }
    }, [items, cartTotal, orderSummary]);

    // When OrderConfirmed unmounts (user navigates away), reset quote-checkout state
    useEffect(() => {
        return () => {
            dispatch(clearQuoteCheckout());
        };
    }, [dispatch]);

    const deliveryFee = displaySubtotal > 0 ? parseFloat(Math.max(5.00, displaySubtotal * 0.05).toFixed(2)) : 0;
    const finalTotal = displaySubtotal + deliveryFee;
    const symbol = currency === 'USD' ? '$' : currency === 'INR' ? '₹' : currency;
    const fmt = (v: number) => `${symbol}${v.toFixed(2)}`;
    const [downloading, setDownloading] = useState(false);

    const t = UI_TEXT.orderConfirmed;

    const handleDownload = async () => {
        if (!deliveryInfo || !orderSummary) return;
        setDownloading(true);
        try { await generateInvoicePDF(displayItems, deliveryInfo, orderSummary); }
        catch (err) { console.error('PDF generation failed:', err); }
        finally { setDownloading(false); }
    };

    return (
        <div style={{ backgroundColor: '#ffffff', minHeight: '100vh', paddingBottom: '4rem' }}>
            <Box style={{
                background: 'linear-gradient(90deg, #0d5a52 0%, #138377 100%)',
                padding: '3rem 4rem',
                position: 'relative',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                overflow: 'hidden',
                color: '#ffffff'
            }}>
                <Stack gap={0} style={{ paddingLeft: '2rem' }}>
                    <Text fw={900} size="xl" style={{ letterSpacing: 1, color: '#ffffff' }}>PartLogiQ</Text>
                    <Title order={1} mt="lg" style={{ fontSize: '2.5rem', fontWeight: 600, color: '#ffffff' }}>
                        {t.thanks}
                    </Title>
                </Stack>
                <Box style={{
                    backgroundColor: '#e5e7eb',
                    width: '35%',
                    height: '140%',
                    position: 'absolute',
                    right: 0,
                    top: '-20%',
                    borderTopLeftRadius: '60px',
                    borderBottomLeftRadius: '60px',
                    opacity: 0.9
                }} />
            </Box>

            <Container size="md" py="xl">
                <Box my="xl" style={{ maxWidth: 600, marginLeft: 'auto', marginRight: 'auto' }}>
                    <Group justify="space-between" align="center" style={{ position: 'relative' }}>
                        <div style={{
                            position: 'absolute', top: '22px', left: '12%', right: '12%',
                            height: '2px', borderTop: '2px dashed #9ca3af', zIndex: 0
                        }} />

                        {[
                            { label: t.steps.confirmed, active: true },
                            { label: t.steps.inTransit, active: false },
                            { label: t.steps.delivered, active: false }
                        ].map((s, idx) => (
                            <Stack key={idx} align="center" gap="xs" style={{ zIndex: 1, flex: 1 }}>
                                <Box style={{
                                    width: 45, height: 45, borderRadius: 8,
                                    backgroundColor: s.active ? '#0f766e' : '#eef2f6',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    fontWeight: 'bold', color: s.active ? '#fff' : '#4b5563',
                                    border: s.active ? 'none' : '1px solid #d1d5db'
                                }}>
                                    {s.active ? <FaCheckCircle size={18} /> : <div style={{ width: 12, height: 12, borderRadius: 2, backgroundColor: '#9ca3af' }} />}
                                </Box>
                                <Text size="xs" fw={s.active ? 600 : 400} style={{ color: '#000000' }}>
                                    {s.label}
                                </Text>
                            </Stack>
                        ))}
                    </Group>
                </Box>

                <Stack align="center" gap="xs" my="xl">
                    <Text fw={700} style={{ fontSize: '1.5rem', color: '#000000' }}>{t.confirmed}</Text>
                    <Text c="dimmed" size="sm">{t.update}</Text>
                    <Text c="dimmed" size="sm">{t.viewDetails}</Text>
                    <Button
                        mt="md" color="teal" size="sm" radius="md"
                        style={{ backgroundColor: '#0f766e', padding: '0 2rem' }}
                        onClick={() => router.push('/account?tab=orders')}
                    >
                        {t.viewOrderButton}
                    </Button>
                </Stack>

                <Box style={{
                    backgroundColor: '#ecfdf5',
                    borderRadius: 12, padding: '2rem', marginBottom: '3rem'
                }}>
                    <Stack gap="sm">
                        <Text size="xs" c="dimmed" tt="uppercase" fw={600}>{t.orderNumber}</Text>
                        <Text fw={800} style={{ fontSize: '1.25rem', fontFamily: 'monospace', color: '#000000' }}>
                            {(orderSummary as any)?.orderNumber || orderSummary?.orderId || 'CZP12345678988546'}
                        </Text>

                        <Group justify="space-between" mt="md" align="flex-start">
                            <Stack gap={4}>
                                <Text size="xs" fw={700} style={{ color: '#000000' }}>{t.orderDate}</Text>
                                <Text size="sm" fw={600} style={{ color: '#000000' }}>
                                    {orderSummary?.placedAt || 'Month day, Year'}
                                </Text>

                                <Text size="xs" fw={700} mt="xs" style={{ color: '#000000' }}>{t.email}</Text>
                                <Text size="sm" fw={600} style={{ color: '#000000' }}>
                                    {deliveryInfo?.email || 'email@domain.com'}
                                </Text>
                            </Stack>

                            <Stack gap={4}>
                                <Text size="xs" fw={700} style={{ color: '#000000' }}>{t.shippingDetail}</Text>
                                {deliveryInfo ? (
                                    <>
                                        <Text size="sm" fw={600} style={{ color: '#000000' }}>{deliveryInfo.addressLine1}</Text>
                                        {deliveryInfo.addressLine2 && <Text size="sm" fw={600} style={{ color: '#000000' }}>{deliveryInfo.addressLine2}</Text>}
                                        <Text size="sm" fw={600} style={{ color: '#000000' }}>{deliveryInfo.city}, {deliveryInfo.state}</Text>
                                        <Text size="sm" fw={600} style={{ color: '#000000' }}>{deliveryInfo.zipCode}</Text>
                                    </>
                                ) : (
                                    <>
                                        <Text size="sm" fw={600} style={{ color: '#000000' }}>Address line 01</Text>
                                        <Text size="sm" fw={600} style={{ color: '#000000' }}>Address line 02</Text>
                                        <Text size="sm" fw={600} style={{ color: '#000000' }}>Address line 03</Text>
                                    </>
                                )}
                            </Stack>
                        </Group>
                    </Stack>
                </Box>

                <Stack gap="md" mb="xl">
                    {displayItems.map((item) => {
                        const p = typeof item.price === 'string'
                            ? parseFloat(item.price.replace(/[^0-9.]/g, '')) || 0
                            : (item.price || 0);
                        return (
                            <Box key={item.id} style={{
                                borderBottom: '1px solid #e5e7eb', paddingBottom: '1.5rem'
                            }}>
                                <Group wrap="nowrap" justify="space-between">
                                    <Group wrap="nowrap" gap="md">
                                        <Box style={{
                                            width: 64, height: 64, flexShrink: 0,
                                            backgroundColor: '#f9fafb', borderRadius: 8,
                                            border: '1px solid #f3f4f6',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        }}>
                                            <Image src={item.image} height={50} fit="contain"
                                                fallbackSrc="https://placehold.co/64x64?text=Part" />
                                        </Box>
                                        <Stack gap={2}>
                                            <Text size="sm" fw={700} style={{ color: '#000000' }}>{item.title}</Text>
                                            <Text size="xs" c="dimmed">Part No: {item.partNumber || '—'}</Text>
                                            <Text size="xs" c="dimmed">Qty: {item.quantity}</Text>
                                            <Text size="xs" c="dimmed">Shipping Method: Standard</Text>
                                        </Stack>
                                    </Group>
                                    <Text size="sm" fw={700} style={{ color: '#000000' }}>{fmt(p * item.quantity)}</Text>
                                </Group>
                            </Box>
                        );
                    })}
                </Stack>

                <Box style={{ maxWidth: 300, marginLeft: 'auto' }}>
                    <Stack gap="xs">
                        <Group justify="space-between">
                            <Text size="sm" c="dimmed">{t.subtotal}</Text>
                            <Text size="sm" fw={600} style={{ color: '#000000' }}>{fmt(displaySubtotal)}</Text>
                        </Group>
                        <Group justify="space-between">
                            <Text size="sm" c="dimmed">{t.shipping}</Text>
                            <Text size="sm" fw={600} style={{ color: '#000000' }}>{fmt(deliveryFee)}</Text>
                        </Group>
                        <Divider my="xs" />
                        <Group justify="space-between">
                            <Text fw={700} style={{ color: '#000000' }}>{t.total}</Text>
                            <Text fw={800} size="lg" style={{ color: '#000000' }}>{fmt(finalTotal)}</Text>
                        </Group>
                    </Stack>
                </Box>

                <Box style={{
                    backgroundColor: '#f8fafc', border: '1px solid #e2e8f0',
                    borderRadius: 10, padding: '1.25rem 1.5rem', marginTop: '3rem', marginBottom: '1rem'
                }}>
                    <Group justify="space-between" align="center" wrap="nowrap">
                        <div>
                            <Text size="sm" fw={700}>Download Invoice</Text>
                            <Text size="xs" c="dimmed" mt={2}>
                                Save a PDF copy of your receipt · {orderSummary?.orderId}
                            </Text>
                        </div>
                        <Button
                            variant="outline" color="teal" size="sm"
                            leftSection={downloading
                                ? <Loader size={12} />
                                : <FaDownload size={13} />
                            }
                            onClick={handleDownload}
                            disabled={downloading}
                            style={{ borderColor: '#0f766e', color: '#0f766e', flexShrink: 0 }}
                        >
                            {downloading ? 'Generating…' : 'Download PDF'}
                        </Button>
                    </Group>
                </Box>

                <Stack align="center" mt="5rem">
                    <Text size="xs" c="dimmed" style={{ textAlign: 'center', maxWidth: '600px' }}>
                        {t.footerNote}
                    </Text>
                    <Text fw={900} size="sm" style={{ letterSpacing: 1, color: '#111827' }} mt="xs">
                        PartLogiQ
                    </Text>
                    <Button variant="subtle" color="teal" size="xs" mt="md" onClick={() => router.push('/')}>
                        Continue Shopping
                    </Button>
                </Stack>
            </Container>
        </div>
    );
}

// ─── Main Payment Page ────────────────────────────────────────────────────────
export default function PaymentPage() {
    const { locale } = useStoreLocale();
    const ar = locale === 'ar';
    const dispatch = useDispatch<AppDispatch>();
    const router = useRouter();
    const items = useSelector(selectCheckoutItems);
    const cartTotal = useSelector(selectCheckoutTotal);
    const currency = useSelector(selectCheckoutCurrency);
    const source = useSelector(selectCheckoutSource);
    const isQuote = useSelector(selectIsQuoteCheckout);
    const quoteId = useSelector(selectQuoteId);
    const { isProcessing, orderSummary, deliveryInfo } = useSelector((s: RootState) => s.checkout);

    const deliveryFee = cartTotal > 0 ? parseFloat(Math.max(5.00, cartTotal * 0.05).toFixed(2)) : 0;
    const finalTotal = cartTotal + deliveryFee;
    const symbol = currency === 'USD' ? '$' : currency === 'INR' ? '₹' : currency;
    const fmt = (v: number) => `${symbol}${v.toFixed(2)}`;

    const [activeMethod, setActiveMethod] = useState<PaymentMethod>('recommended');
    const [isCancelModal, setIsCancelModal] = useState<boolean>(false);
    const [currentOrder, setCurrentOrder] = useState<any | null>(null);
    const [loadingCancel, setLoadingCancel] = useState(false);

    const handleCancelOnDismiss = async () => {
        if (!currentOrder?.orderId) {
            setIsCancelModal(false);
            router.push(isQuote ? '/account?tab=quotes' : '/search');
            return;
        }

        setLoadingCancel(true);
        try {
            // Only cart-source orders go through cancellation service
            // (per earlier decision, quote-source cancellation is left to the reconciliation cron)
            if (!isQuote) {
                await cancellationService.cancelOrder(
                    currentOrder.orderId,
                    'Payment session closed without completing payment',
                    'CUSTOMER',
                );
                notifications.show({ title: 'Success', message: 'Order cancellation request updated securely', color: 'green' });
            }
        } catch (err) {
            console.error('Cancel Error:', err);
        } finally {
            setLoadingCancel(false);
            setIsCancelModal(false);
            router.push(isQuote ? '/account?tab=quotes' : '/search');
        }
    };

    const loadRazorpay = () => {
        return new Promise((resolve) => {
            if ((window as any).Razorpay) {
                resolve(true);
                return;
            }
            const script = document.createElement('script');
            script.id = 'razorpay-sdk';
            script.src = 'https://checkout.razorpay.com/v1/checkout.js';
            script.async = true;
            script.onload = () => resolve(true);
            script.onerror = () => resolve(false);
            document.head.appendChild(script);
        });
    };

    // Show confirmed screen once order placed
    if (orderSummary) return <OrderConfirmed />;

    const handlePay = async () => {
        dispatch(setProcessing(true));
        try {
            // ── Branch: which checkout endpoint to call ────────────────
            let responseData: any;
            if (isQuote) {
                if (!quoteId) throw new Error('Quote ID missing for quote checkout');
                responseData = await checkoutFromQuote(quoteId);
            } else {
                responseData = await checkoutFromCart(undefined, deliveryInfo ?? undefined);
            }

            const orderData = responseData?.data ?? responseData;

            const isLoaded = await loadRazorpay();
            if (!isLoaded) {
                throw new Error("Razorpay SDK failed to load. Please disable adblockers/CORB-blocking extensions for testing.");
            }

            const order = Array.isArray(orderData) ? orderData[0] : orderData;
            const razorpayKey = order?.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "rzp_test_SRRJBpTVbC9im9";

            let paymentSuccess = false;

            const options: any = {
                key: razorpayKey,
                amount: order?.amount || 0,
                currency: order?.currency || "INR",
                name: "PartLogiQ",
                description: isQuote
                    ? `Quote payment`
                    : `Order ${order?.orderNumber || '—'}`,
                order_id: order?.gatewayOrderId || '',
                handler: function (response: any) {
                    paymentSuccess = true;
                    try {
                        localStorage.setItem(`order_items_${order.orderId}`, JSON.stringify(items));
                    } catch (e) {
                        console.error('Failed to cache order items:', e);
                    }
                    dispatch(placeOrderSuccess({
                        orderId: order.orderId,
                        orderNumber: order.orderNumber || order.orderName,
                        placedAt: new Date().toLocaleDateString('en-US', {
                            year: 'numeric', month: 'long', day: 'numeric',
                        }),
                        estimatedDelivery: "5-7 Days"
                    } as any));
                    // Clear the right source
                    if (isQuote) {
                        // Quote checkout doesn't touch cart; just leave the quote-source flag
                        // for OrderConfirmed to render. clearQuoteCheckout fires on unmount.
                    } else {
                        dispatch(clearCart());
                    }
                },

                theme: { color: "#0f766e" },

                modal: {
                    ondismiss: function () {
                        if (!paymentSuccess) {
                            console.log("Razorpay modal closed");
                            dispatch(setProcessing(false));
                            setCurrentOrder(order);
                            setIsCancelModal(true);
                        }
                    }
                }
            };

            const rzp = new (window as any).Razorpay(options);

            rzp.on('payment.failed', function (response: any) {
                console.error("Razorpay SDK Payment Error:", response.error);
                dispatch(setProcessing(false));
                setCurrentOrder(order);
                setIsCancelModal(true);
            });

            rzp.open();

        } catch (err: any) {
            console.error("Payment error:", err);
            dispatch(placeOrderFailure(err.message || 'Payment failed. Please try again.'));
            dispatch(setProcessing(false));
            setIsCancelModal(true);
        }
    };

    const renderRightPanel = () => {
        switch (activeMethod) {
            case 'recommended':
            case 'card':
                return <CardForm onPay={handlePay} isProcessing={isProcessing} />;
            case 'cod':
                return <CodPanel onPay={handlePay} isProcessing={isProcessing} />;
            case 'wallets':
                return <ComingSoonPanel label="Wallets" />;
            case 'bnpl':
                return <ComingSoonPanel label="BNPL" />;
            case 'netbanking':
                return <ComingSoonPanel label="Net Banking" />;
        }
    };

    return (
        <div style={{ backgroundColor: '#eef8f6', minHeight: '100vh', paddingBottom: '4rem' }}>
            <Container size="lg" py="xl">
                <CheckoutStepper active="payment" />

                <Grid gutter="xl" align="flex-start">

                    {/* ── Left: Choose Payment Mode ──────────────────────── */}
                    <Grid.Col span={{ base: 12, md: 8 }}>
                        <Title order={3} mb="md">{ar ? 'اختر طريقة الدفع' : 'Choose Payment Mode'}</Title>

                        <Paper withBorder radius="md" p={0}
                            style={{ backgroundColor: '#fff', overflow: 'hidden', display: 'flex', minHeight: 320 }}>

                            <div style={{
                                width: 200, flexShrink: 0,
                                borderRight: '1px solid #e2e8f0',
                                backgroundColor: '#f8fafc',
                            }}>
                                {METHODS.map((m) => (
                                    <button
                                        key={m.key}
                                        onClick={() => setActiveMethod(m.key)}
                                        style={{
                                            width: '100%',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: 10,
                                            padding: '14px 16px',
                                            border: 'none',
                                            borderLeft: activeMethod === m.key
                                                ? '3px solid #0f766e'
                                                : '3px solid transparent',
                                            backgroundColor: activeMethod === m.key ? '#cdf1ed' : 'transparent',
                                            cursor: 'pointer',
                                            textAlign: 'left',
                                            fontWeight: activeMethod === m.key ? 600 : 400,
                                            color: activeMethod === m.key ? '#0f766e' : '#374151',
                                            fontSize: 14,
                                            transition: 'all 0.15s ease',
                                        }}
                                    >
                                        <div style={{
                                            width: 16, height: 16, borderRadius: '50%', flexShrink: 0,
                                            border: `2px solid ${activeMethod === m.key ? '#0f766e' : '#9ca3af'}`,
                                            backgroundColor: activeMethod === m.key ? '#0f766e' : 'transparent',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                        }}>
                                            {activeMethod === m.key && (
                                                <div style={{
                                                    width: 6, height: 6, borderRadius: '50%',
                                                    backgroundColor: '#fff',
                                                }} />
                                            )}
                                        </div>
                                        {ar ? ({ recommended: 'الموصى بها', card: 'بطاقة ائتمان / خصم', cod: 'الدفع عند الاستلام', wallets: 'المحافظ', bnpl: 'الدفع الآجل', netbanking: 'الخدمات المصرفية' } as Record<string, string>)[m.key] : m.label}
                                    </button>
                                ))}
                            </div>

                            <div style={{ flex: 1, padding: '1.5rem' }}>
                                {renderRightPanel()}
                            </div>
                        </Paper>
                    </Grid.Col>

                    {/* ── Right: Cart Totals ─────────────────────────────── */}
                    <Grid.Col span={{ base: 12, md: 4 }}>
                        <CartTotals />
                    </Grid.Col>
                </Grid>

                <Modal
                    opened={isCancelModal}
                    onClose={handleCancelOnDismiss}
                    title={<Text fw={700}>{ar ? 'حالة الدفع' : 'Payment Status'}</Text>}
                    centered
                    overlayProps={{ backgroundOpacity: 0.55, blur: 3 }}
                    withCloseButton={!loadingCancel}
                >
                    <Stack gap="md" align="center" py="lg">
                        <ThemeIcon color="red" size={50} radius="xl" variant="light">
                            <FaCheckCircle size={24} style={{ transform: 'rotate(45deg)' }} />
                        </ThemeIcon>
                        <Title order={4}>{ar ? 'تم إلغاء الدفع أو تعذر إتمامه' : 'Payment Cancelled / Failed'}</Title>
                        <Text size="sm" c="dimmed" ta="center">
                            The payment session was cancelled or could not be processed.
                            {!isQuote && ' Your order is being reverted securely that matches downstream states.'}
                        </Text>
                        <Button
                            color="teal"
                            fullWidth
                            mt="md"
                            onClick={handleCancelOnDismiss}
                            loading={loadingCancel}
                            style={{ backgroundColor: '#0f766e' }}
                        >
                            {isQuote ? 'Back to Quotes' : 'Back to Search'}
                        </Button>
                    </Stack>
                </Modal>
            </Container>
        </div>
    );
}
