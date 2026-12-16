'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Container, Stack, Title, Text, Button, Paper } from '@mantine/core';
import { FaSync } from 'react-icons/fa';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
  };

  public static getDerivedStateFromError(_: Error): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <Container size="sm" py={100}>
          <Paper withBorder p={40} radius="md" shadow="sm">
            <Stack align="center" ta="center" gap="lg">
              <Title order={2} c="red.7">Something went wrong</Title>
              <Text c="dimmed">
                We encountered an unexpected error. Please try refreshing the page or contact support if the problem persists.
              </Text>
              <Button 
                color="teal" 
                leftSection={<FaSync />} 
                onClick={() => window.location.reload()}
              >
                Refresh Page
              </Button>
            </Stack>
          </Paper>
        </Container>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
