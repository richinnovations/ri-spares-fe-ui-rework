'use client';

import { Container, Stack, Title, Text, Button, Box } from '@mantine/core';
import { FaHome, FaExclamationTriangle } from 'react-icons/fa';
import Link from 'next/link';

export default function NotFound() {
  return (
    <Container size="sm" py={120}>
      <Stack align="center" gap="xl" ta="center">
        <Box 
          p={30} 
          style={{ 
            backgroundColor: 'var(--primaryTealLight)', 
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <FaExclamationTriangle size={60} color="var(--primaryTeal)" />
        </Box>
        
        <Stack gap="xs">
          <Title order={1} style={{ fontSize: 42, fontWeight: 900 }}>404</Title>
          <Title order={2}>Page Not Found</Title>
          <Text c="dimmed" size="lg" maw={500} mx="auto">
            The page you are looking for might have been removed, had its name changed, or is temporarily unavailable.
          </Text>
        </Stack>
        
        <Button 
          component={Link} 
          href="/" 
          size="lg" 
          radius="md" 
          color="teal"
          leftSection={<FaHome size={18} />}
          style={{ height: 50, paddingLeft: 30, paddingRight: 30 }}
        >
          Back to Home
        </Button>
      </Stack>
    </Container>
  );
}
