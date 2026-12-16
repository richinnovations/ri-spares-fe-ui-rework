'use client';
import { MantineProvider, createTheme, type MantineColorsTuple } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import '@mantine/notifications/styles.css';
import '@/styles/theme.css';

// New MD3 indigo brand palette (Figma Edwin-PartLogiQ). Index 6 (#4d5c92) is the
// primary; index 1 (#dce1ff) matches the Figma "Primary Container". Kept in sync
// with the --pl-color-primary* tokens in styles/tokens/_color.scss.
const brand: MantineColorsTuple = [
  '#eef0fb',
  '#dce1ff',
  '#bcc4ee',
  '#9aa5dd',
  '#7e8bce',
  '#6172bb',
  '#4d5c92',
  '#414f80',
  '#354479',
  '#28335e',
];

// Legacy teal palette retained so not-yet-migrated pages keep rendering.
const teal: MantineColorsTuple = [
  '#f0fdfa',
  '#ccfbf1',
  '#99f6e4',
  '#5eead4',
  '#2dd4bf',
  '#14b8a6',
  '#0d9488',
  '#0f766e',
  '#115e59',
  '#134e4a',
];

const theme = createTheme({
  primaryColor: 'brand',
  colors: { brand, teal },
  fontFamily: 'var(--fontInter)',
  defaultRadius: 'md',
  radius: {
    sm: '4px',
    md: '8px',
    lg: '12px',
    xl: '16px',
  },
  components: {
    Button: {
      defaultProps: {
        color: 'brand',
      },
    },
  },
});

export default function CustomThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <MantineProvider theme={theme}>
      <Notifications position="top-right" zIndex={1000} />
      {children}
    </MantineProvider>
  );
}
