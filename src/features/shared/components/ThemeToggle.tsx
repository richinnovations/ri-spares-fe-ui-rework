'use client';

import { useMantineColorScheme, useComputedColorScheme, ActionIcon, Group } from '@mantine/core';
import { FaSun, FaMoon } from 'react-icons/fa';
import classes from '@/styles/ThemeToggle.module.scss';

export function ThemeToggle() {
    const { setColorScheme } = useMantineColorScheme();
    const computedColorScheme = useComputedColorScheme('light', { getInitialValueInEffect: true });

    return (
        <Group justify="center">
            <ActionIcon
                onClick={() => setColorScheme(computedColorScheme === 'light' ? 'dark' : 'light')}
                variant="default"
                size="lg"
                aria-label="Toggle color scheme"
                title="Toggle color scheme"
                radius="xl"
                className={classes.toggleButton}
            >
                <FaSun className={classes.lightIcon} size={18} />
                <FaMoon className={classes.darkIcon} size={18} />
            </ActionIcon>
        </Group>
    );
}
