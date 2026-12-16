'use client';

import { Title, Paper, Stack, Button, TextInput, Textarea, Grid, Group, Select, NumberInput, Box, Text } from '@mantine/core';
import { FaCloudUploadAlt } from 'react-icons/fa';
import { UI_TEXT } from '@/features/shared/config/textConstants';

export default function AddNewProduct() {
    const text = UI_TEXT.supplierDashboard?.addProduct;

    return (
        <Stack gap="xl">
            <Title order={2} fw={800} style={{ fontSize: '28px', color: '#1e293b' }}>{text?.title || 'Add New Product'}</Title>

            <Paper withBorder p="xl" radius="md" style={{ backgroundColor: '#ffffff' }}>
                <form onSubmit={(e) => e.preventDefault()}>
                    <Stack gap="lg">
                        <Grid gutter="xl">
                            <Grid.Col span={{ base: 12, md: 6 }}>
                                <TextInput 
                                    label={text?.form.name || "Product Name"} 
                                    placeholder="Enter Product Name" 
                                    size="md" 
                                    required
                                    fw={600}
                                />
                            </Grid.Col>
                            <Grid.Col span={{ base: 12, md: 6 }}>
                                <Select 
                                    label={text?.form.category || "Category"} 
                                    placeholder="Select Category" 
                                    size="md" 
                                    data={['Engine Parts', 'Body Parts', 'Accessories', 'Brake Systems']}
                                    required
                                    fw={600}
                                />
                            </Grid.Col>
                        </Grid>

                        <Textarea 
                            label={text?.form.description || "Description"} 
                            placeholder="Enter Product Description" 
                            size="md" 
                            minRows={4}
                            required
                            fw={600}
                        />

                        <Grid gutter="xl">
                            <Grid.Col span={{ base: 12, md: 4 }}>
                                <NumberInput 
                                    label={text?.form.price || "Price ($)"} 
                                    placeholder="0.00" 
                                    size="md" 
                                    min={0}
                                    decimalScale={2}
                                    required
                                    fw={600}
                                />
                            </Grid.Col>
                            <Grid.Col span={{ base: 12, md: 4 }}>
                                <NumberInput 
                                    label={text?.form.stock || "Stock Quantity"} 
                                    placeholder="0" 
                                    size="md" 
                                    min={0}
                                    required
                                    fw={600}
                                />
                            </Grid.Col>
                            <Grid.Col span={{ base: 12, md: 4 }}>
                                <Select 
                                    label={text?.form.type || "Product Type"} 
                                    placeholder="Physical / Digital" 
                                    size="md" 
                                    data={['Physical', 'Digital']}
                                    defaultValue="Physical"
                                    required
                                    fw={600}
                                />
                            </Grid.Col>
                        </Grid>

                        <Stack gap={4}>
                            <Text fw={600} size="sm" style={{ color: '#2c3e50' }}>{text?.form.images || "Product Images"}</Text>
                            <Box style={{ 
                                border: '2px dashed #e2e8f0', 
                                borderRadius: '8px', 
                                padding: '30px', 
                                textAlign: 'center',
                                cursor: 'pointer',
                                transition: 'border-color 0.2s'
                            }} 
                            onMouseEnter={(e) => e.currentTarget.style.borderColor = '#2563eb'}
                            onMouseLeave={(e) => e.currentTarget.style.borderColor = '#e2e8f0'}
                            >
                                <Stack gap="xs" align="center">
                                    <FaCloudUploadAlt size={36} color="#475569" />
                                    <Text size="sm" fw={600}>{text?.form.uploadHint || "Upload up to 4 images"}</Text>
                                    <Text size="xs" c="dimmed">{text?.form.uploadFormats || "PNG, JPG, max 5MB ea."}</Text>
                                </Stack>
                            </Box>
                        </Stack>

                        <Group justify="flex-end" mt="md">
                            <Button variant="light" color="gray" size="md">{text?.form.cancel || "Cancel"}</Button>
                            <Button color="blue" size="md" radius="sm">{text?.form.submit || "Create Product"}</Button>
                        </Group>
                    </Stack>
                </form>
            </Paper>
        </Stack>
    );
}
