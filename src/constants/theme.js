export const BRAND_COLORS = {
  deepNavy: '#081F2C',
  oceanBlue: '#115269',
  teal: '#2A8796',
  neonOrange: '#F77127',
  warmCream: '#F8F0DB',
};

export const INITIAL_PALETTE = [
  { id: 'swatch-1', hex: '#081F2C', locked: false, name: 'Abyssal Navy' },
  { id: 'swatch-2', hex: '#115269', locked: false, name: 'Deep Ocean' },
  { id: 'swatch-3', hex: '#2A8796', locked: false, name: 'Studio Teal' },
  { id: 'swatch-4', hex: '#F77127', locked: false, name: 'Solar Ember' },
  { id: 'swatch-5', hex: '#F8F0DB', locked: false, name: 'Warm Cream' },
];

export const HARMONY_MODES = [
  { id: 'editorial', label: 'Editorial Mix', description: 'Balanced rich darks, accents & airy neutrals' },
  { id: 'analogous', label: 'Analogous', description: 'Adjacent hues with smooth tonal flow' },
  { id: 'complementary', label: 'Complementary', description: 'High-contrast opposing color tension' },
  { id: 'triadic', label: 'Triadic', description: 'Three-point vibrant harmonic spread' },
  { id: 'monochrome', label: 'Monochrome', description: 'Single-hue editorial light-to-dark scale' },
];

/**
 * Staggered vertical offsets for the floating 5-card gallery composition on large screens.
 */
export const CARD_STAGGER_OFFSETS = [
  'lg:translate-y-8',
  'lg:-translate-y-4',
  'lg:translate-y-3',
  'lg:-translate-y-7',
  'lg:translate-y-6',
];
