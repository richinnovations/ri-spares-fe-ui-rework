'use client';

import { Container, Title, Text, SimpleGrid, Card, Image, Badge, Group, Button, Stack } from '@mantine/core';
import { FaArrowRight } from 'react-icons/fa';

const POPULAR_PARTS = [
    {
        id: 1,
        name: "Premium Brake Pads",
        price: "$89.99",
        image: "https://images.unsplash.com/photo-1599256629751-030678cc681a?w=400&h=400&fit=crop",
        category: "Brakes"
    },
    {
        id: 2,
        name: "High-Flow Oil Filter",
        price: "$14.50",
        image: "https://images.unsplash.com/photo-1486262715619-67b85e0b08d3?w=400&h=400&fit=crop",
        category: "Engine"
    },
    {
        id: 3,
        name: "Cabin Air Filter",
        price: "$22.00",
        image: "https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=400&h=400&fit=crop",
        category: "Maintenance"
    },
    {
        id: 4,
        name: "Iridium Spark Plugs",
        price: "$45.00",
        image: "https://images.unsplash.com/photo-1517520287167-4bbf64a00d66?w=400&h=400&fit=crop",
        category: "Engine"
    },
    {
        id: 5,
        name: "LED Headlight Kit",
        price: "$120.00",
        image: "https://images.unsplash.com/photo-1563720223185-11003d516905?w=400&h=400&fit=crop",
        category: "Electrical"
    },
    {
        id: 6,
        name: "All-Season Wipers",
        price: "$34.99",
        image: "https://images.unsplash.com/photo-1494905998402-395d579af36f?w=400&h=400&fit=crop",
        category: "Maintenance"
    }
];

export default function PopularParts() {
    return (
        <Container size="xl" mt={80} mb={60}>
            <Group justify="space-between" mb={30}>
                <div>
                    <Title order={2} className="section-title">Popular Parts</Title>
                    <Text c="dimmed">Curated recommendations for your vehicle</Text>
                </div>
                <Button variant="subtle" color="teal" rightSection={<FaArrowRight />}>
                    View All
                </Button>
            </Group>

            <SimpleGrid cols={{ base: 1, sm: 2, md: 3, lg: 6 }} spacing="lg">
                {POPULAR_PARTS.map((part) => (
                    <Card key={part.id} padding="lg" radius="md" withBorder className="popular-part-card">
                        <Card.Section>
                            <Image
                                src={part.image}
                                height={160}
                                alt={part.name}
                                fallbackSrc="https://placehold.co/400x400?text=Part"
                            />
                        </Card.Section>

                        <Stack gap="xs" mt="md">
                            <Text fw={600} size="sm" lineClamp={1}>{part.name}</Text>
                            <Text fw={700} color="teal">{part.price}</Text>
                        </Stack>
                    </Card>
                ))}
            </SimpleGrid>
        </Container>
    );
}
