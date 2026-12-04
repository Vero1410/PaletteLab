/**
 * Color conversion and harmonious palette generation utilities.
 */

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const normalizeHue = (hue) => ((hue % 360) + 360) % 360;

export const normalizeHex = (hex) => {
  const cleaned = String(hex).trim().replace(/^#/, '');
  if (/^[0-9a-fA-F]{3}$/.test(cleaned)) {
    return `#${cleaned
      .split('')
      .map((ch) => ch + ch)
      .join('')
      .toUpperCase()}`;
  }
  if (/^[0-9a-fA-F]{6}$/.test(cleaned)) {
    return `#${cleaned.toUpperCase()}`;
  }
  return '#081F2C';
};

export const hexToRgb = (hex) => {
  const normalized = normalizeHex(hex).slice(1);
  const intVal = Number.parseInt(normalized, 16);
  return {
    r: (intVal >> 16) & 255,
    g: (intVal >> 8) & 255,
    b: intVal & 255,
  };
};

export const formatRgb = (hex) => {
  const { r, g, b } = hexToRgb(hex);
  return `${r}, ${g}, ${b}`;
};

export const formatRgbCss = (hex) => `rgb(${formatRgb(hex)})`;

export const rgbToHex = (r, g, b) => {
  const toHex = (n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
};

export const hexToHsl = (hex) => {
  const { r, g, b } = hexToRgb(hex);
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;

  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const delta = max - min;

  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (delta !== 0) {
    s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / delta + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / delta + 2;
        break;
      default:
        h = (rn - gn) / delta + 4;
        break;
    }
    h *= 60;
  }

  return {
    h: Math.round(h),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
};

export const formatHsl = (hex) => {
  const { h, s, l } = hexToHsl(hex);
  return `${h}°, ${s}%, ${l}%`;
};

export const formatHslCss = (hex) => {
  const { h, s, l } = hexToHsl(hex);
  return `hsl(${h}, ${s}%, ${l}%)`;
};

/**
 * Perceptual Redmean color distance between two RGB objects ({ r, g, b }).
 * Ranges from 0 (identical) to ~765 (black vs white).
 */
export const rgbColorDistance = (colorA, colorB) => {
  const rMean = (colorA.r + colorB.r) / 2;
  const dr = colorA.r - colorB.r;
  const dg = colorA.g - colorB.g;
  const db = colorA.b - colorB.b;
  return Math.sqrt(
    (2 + rMean / 256) * dr * dr +
      4 * dg * dg +
      (2 + (255 - rMean) / 256) * db * db
  );
};

export const hslToHex = (h, s, l) => {
  const hue = normalizeHue(h) / 360;
  const sat = clamp(s, 0, 100) / 100;
  const light = clamp(l, 0, 100) / 100;

  if (sat === 0) {
    const val = Math.round(light * 255);
    return rgbToHex(val, val, val);
  }

  const hue2rgb = (p, q, t) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };

  const q = light < 0.5 ? light * (1 + sat) : light + sat - light * sat;
  const p = 2 * light - q;

  const r = hue2rgb(p, q, hue + 1 / 3) * 255;
  const g = hue2rgb(p, q, hue) * 255;
  const b = hue2rgb(p, q, hue - 1 / 3) * 255;

  return rgbToHex(r, g, b);
};

export const getRelativeLuminance = (hex) => {
  const { r, g, b } = hexToRgb(hex);
  const linearize = (channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linearize(r) + 0.7152 * linearize(g) + 0.0722 * linearize(b);
};

/**
 * Returns an accessible high-contrast foreground color for text/icons placed over a swatch.
 */
export const getContrastForeground = (hex) =>
  getRelativeLuminance(hex) > 0.36 ? '#081F2C' : '#F8F0DB';

const randomBetween = (min, max) => min + Math.random() * (max - min);

const HUE_DESCRIPTORS = [
  [15, 'Crimson'],
  [35, 'Ember'],
  [52, 'Amber'],
  [70, 'Gold'],
  [115, 'Moss'],
  [158, 'Jade'],
  [188, 'Teal'],
  [210, 'Cerulean'],
  [240, 'Indigo'],
  [275, 'Violet'],
  [315, 'Plum'],
  [345, 'Rose'],
  [360, 'Crimson'],
];

export const describeColorTone = (hex) => {
  const { h, s, l } = hexToHsl(hex);
  if (s < 14) {
    if (l < 22) return 'Obsidian';
    if (l < 45) return 'Slate';
    if (l < 78) return 'Mist';
    return 'Alabaster';
  }

  const descriptor = HUE_DESCRIPTORS.find(([maxHue]) => h <= maxHue)?.[1] ?? 'Chroma';
  if (l < 24) return `Deep ${descriptor}`;
  if (l > 78) return `Pale ${descriptor}`;
  if (s > 72 && l >= 45 && l <= 66) return `Vivid ${descriptor}`;
  return descriptor;
};

/**
 * Generates 5 harmonious HSL targets for a given mode, anchored on a base hue.
 */
const buildHarmonyTargets = (baseHsl, mode) => {
  const { h, s } = baseHsl;
  const baseSat = clamp(s || randomBetween(48, 78), 32, 88);

  switch (mode) {
    case 'analogous':
      return [
        { h: h - 36, s: clamp(baseSat - 10, 28, 72), l: randomBetween(14, 24) },
        { h: h - 16, s: clamp(baseSat, 36, 82), l: randomBetween(30, 44) },
        { h, s: clamp(baseSat + 6, 40, 88), l: randomBetween(46, 58) },
        { h: h + 20, s: clamp(baseSat + 10, 46, 92), l: randomBetween(56, 68) },
        { h: h + 38, s: clamp(baseSat - 24, 18, 52), l: randomBetween(84, 93) },
      ];
    case 'complementary': {
      const comp = normalizeHue(h + 180);
      return [
        { h, s: clamp(baseSat - 14, 26, 62), l: randomBetween(13, 22) },
        { h: h + 10, s: clamp(baseSat, 40, 78), l: randomBetween(32, 46) },
        { h, s: clamp(baseSat - 6, 34, 70), l: randomBetween(52, 66) },
        { h: comp, s: clamp(baseSat + 14, 58, 94), l: randomBetween(50, 62) },
        { h: comp + 12, s: clamp(baseSat - 30, 18, 48), l: randomBetween(85, 93) },
      ];
    }
    case 'triadic':
      return [
        { h, s: clamp(baseSat - 10, 26, 64), l: randomBetween(14, 24) },
        { h: h + 12, s: clamp(baseSat + 4, 42, 82), l: randomBetween(34, 48) },
        { h: h + 120, s: clamp(baseSat + 10, 48, 88), l: randomBetween(48, 62) },
        { h: h + 240, s: clamp(baseSat + 12, 52, 92), l: randomBetween(52, 65) },
        { h: h + 240, s: clamp(baseSat - 32, 16, 45), l: randomBetween(85, 93) },
      ];
    case 'monochrome':
      return [
        { h, s: clamp(baseSat - 6, 28, 70), l: randomBetween(11, 18) },
        { h, s: clamp(baseSat, 36, 78), l: randomBetween(26, 36) },
        { h, s: clamp(baseSat + 6, 42, 84), l: randomBetween(44, 54) },
        { h, s: clamp(baseSat + 4, 34, 74), l: randomBetween(64, 74) },
        { h, s: clamp(baseSat - 24, 16, 46), l: randomBetween(86, 94) },
      ];
    case 'editorial':
    default: {
      // Editorial studio spread: grounded dark, mid structural tone, vibrant core, accent pop, soft highlight
      const accentShift = Math.random() > 0.5 ? randomBetween(135, 175) : randomBetween(28, 56);
      return [
        { h: h - 8, s: clamp(baseSat - 12, 24, 62), l: randomBetween(11, 20) },
        { h: h + 8, s: clamp(baseSat, 38, 76), l: randomBetween(27, 38) },
        { h: h + 22, s: clamp(baseSat + 6, 44, 84), l: randomBetween(43, 56) },
        { h: h + accentShift, s: clamp(randomBetween(72, 94), 66, 96), l: randomBetween(53, 64) },
        { h: h + accentShift * 0.4, s: clamp(randomBetween(22, 48), 16, 52), l: randomBetween(86, 94) },
      ];
    }
  }
};

/**
 * Generates a fresh 5-color palette while preserving all locked swatches in place.
 */
export const generateHarmoniousPalette = (
  currentPalette,
  mode = 'editorial',
  preferredAnchorHex = null
) => {
  const lockedColors = currentPalette.filter((item) => item.locked);
  const hasExplicitAnchor = lockedColors.length > 0 || Boolean(preferredAnchorHex);
  const anchorHex =
    lockedColors.length > 0
      ? lockedColors[Math.floor(Math.random() * lockedColors.length)].hex
      : preferredAnchorHex ??
        hslToHex(randomBetween(0, 360), randomBetween(48, 80), randomBetween(38, 56));

  const anchorHsl = hexToHsl(anchorHex);
  const targets = buildHarmonyTargets(
    {
      h: hasExplicitAnchor ? anchorHsl.h : randomBetween(0, 360),
      s: hasExplicitAnchor ? Math.max(anchorHsl.s, 42) : randomBetween(46, 80),
      l: anchorHsl.l,
    },
    mode
  );

  // Avoid exact hex collisions with locked colors
  const usedHexes = new Set(lockedColors.map((c) => normalizeHex(c.hex)));

  return currentPalette.map((swatch, index) => {
    if (swatch.locked) {
      return swatch;
    }

    const target = targets[index % targets.length];
    let candidateHex = hslToHex(
      target.h + randomBetween(-7, 7),
      target.s + randomBetween(-5, 5),
      target.l + randomBetween(-3, 3)
    );

    let attempts = 0;
    while (usedHexes.has(candidateHex) && attempts < 6) {
      candidateHex = hslToHex(
        target.h + randomBetween(-18, 18),
        target.s + randomBetween(-10, 10),
        target.l + randomBetween(-6, 6)
      );
      attempts += 1;
    }

    usedHexes.add(candidateHex);

    return {
      ...swatch,
      hex: candidateHex,
      name: describeColorTone(candidateHex),
    };
  });
};
