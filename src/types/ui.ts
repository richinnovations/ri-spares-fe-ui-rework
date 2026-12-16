// Shared UI primitive types — single source of truth for the design system.
// Import these instead of redeclaring unions in each component.

export type Size = 'sm' | 'md' | 'lg';

/** Semantic colour intents for tags/badges/status. */
export type Tone = 'neutral' | 'primary' | 'info' | 'success' | 'warning' | 'error';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'icon';

export type ChipVariant = 'filled' | 'regular';
