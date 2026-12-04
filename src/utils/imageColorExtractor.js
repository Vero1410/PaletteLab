import { describeColorTone, hexToHsl, hslToHex, rgbColorDistance, rgbToHex } from './color.js';

export const SUPPORTED_IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
export const SUPPORTED_IMAGE_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp'];
export const MAX_IMAGE_FILE_SIZE_BYTES = 15 * 1024 * 1024;
export const MAX_IMAGE_FILE_SIZE_LABEL = '15 MB';

const MAX_CANVAS_DIMENSION = 160;
const MAX_PIXEL_SAMPLES = 20000;
const MEDIAN_CUT_BUCKETS = 24;
const NEAR_DUPLICATE_MERGE_DISTANCE = 48;

export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function validateImageFile(file) {
  if (!file) {
    return { valid: false, error: 'Please select an image file.' };
  }

  const lowerName = (file.name || '').toLowerCase();
  const hasSupportedExtension = SUPPORTED_IMAGE_EXTENSIONS.some((ext) =>
    lowerName.endsWith(ext)
  );
  const hasSupportedMime = SUPPORTED_IMAGE_TYPES.includes(file.type);

  if (!hasSupportedMime && !(file.type === '' && hasSupportedExtension)) {
    return {
      valid: false,
      error: 'Unsupported format. Please upload a PNG, JPG, JPEG, or WebP image.',
    };
  }

  if (file.size <= 0) {
    return {
      valid: false,
      error: 'The selected image file is empty. Please choose another file.',
    };
  }

  if (file.size > MAX_IMAGE_FILE_SIZE_BYTES) {
    return {
      valid: false,
      error: `Image is too large (${formatFileSize(file.size)}). Maximum allowed size is ${MAX_IMAGE_FILE_SIZE_LABEL}.`,
    };
  }

  return { valid: true };
}

function getBucketChannelRanges(pixels) {
  let rMin = 255;
  let rMax = 0;
  let gMin = 255;
  let gMax = 0;
  let bMin = 255;
  let bMax = 0;

  for (let i = 0; i < pixels.length; i += 1) {
    const p = pixels[i];
    if (p.r < rMin) rMin = p.r;
    if (p.r > rMax) rMax = p.r;
    if (p.g < gMin) gMin = p.g;
    if (p.g > gMax) gMax = p.g;
    if (p.b < bMin) bMin = p.b;
    if (p.b > bMax) bMax = p.b;
  }

  const rRange = rMax - rMin;
  const gRange = gMax - gMin;
  const bRange = bMax - bMin;
  const maxRange = Math.max(rRange, gRange, bRange);

  let channel = 'r';
  if (gRange >= rRange && gRange >= bRange) channel = 'g';
  else if (bRange >= rRange && bRange >= gRange) channel = 'b';

  return { channel, maxRange };
}

function medianCutQuantize(pixels, maxBuckets = MEDIAN_CUT_BUCKETS) {
  if (pixels.length === 0) return [];

  const buckets = [pixels];

  while (buckets.length < maxBuckets) {
    let bestIndex = -1;
    let bestScore = 0;
    let bestChannel = 'r';

    for (let i = 0; i < buckets.length; i += 1) {
      const bucket = buckets[i];
      if (bucket.length < 2) continue;
      const { channel, maxRange } = getBucketChannelRanges(bucket);
      if (maxRange === 0) continue;

      const score = maxRange * Math.sqrt(bucket.length);
      if (score > bestScore) {
        bestScore = score;
        bestIndex = i;
        bestChannel = channel;
      }
    }

    if (bestIndex === -1) break;

    const targetBucket = buckets.splice(bestIndex, 1)[0];
    targetBucket.sort((a, b) => a[bestChannel] - b[bestChannel]);
    const mid = Math.floor(targetBucket.length / 2);

    buckets.push(targetBucket.slice(0, mid));
    buckets.push(targetBucket.slice(mid));
  }

  return buckets
    .filter((bucket) => bucket.length > 0)
    .map((bucket) => {
      let rSum = 0;
      let gSum = 0;
      let bSum = 0;
      for (let i = 0; i < bucket.length; i += 1) {
        rSum += bucket[i].r;
        gSum += bucket[i].g;
        bSum += bucket[i].b;
      }
      const count = bucket.length;
      return {
        r: Math.round(rSum / count),
        g: Math.round(gSum / count),
        b: Math.round(bSum / count),
        count,
      };
    });
}

function mergeNearDuplicateClusters(clusters, mergeDistance = NEAR_DUPLICATE_MERGE_DISTANCE) {
  const sorted = [...clusters].sort((a, b) => b.count - a.count);
  const merged = [];

  for (let i = 0; i < sorted.length; i += 1) {
    const candidate = sorted[i];
    let closestIndex = -1;
    let closestDist = Infinity;

    for (let j = 0; j < merged.length; j += 1) {
      const dist = rgbColorDistance(candidate, merged[j]);
      if (dist < mergeDistance && dist < closestDist) {
        closestDist = dist;
        closestIndex = j;
      }
    }

    if (closestIndex !== -1) {
      const target = merged[closestIndex];
      const totalCount = target.count + candidate.count;
      target.r = Math.round((target.r * target.count + candidate.r * candidate.count) / totalCount);
      target.g = Math.round((target.g * target.count + candidate.g * candidate.count) / totalCount);
      target.b = Math.round((target.b * target.count + candidate.b * candidate.count) / totalCount);
      target.count = totalCount;
    } else {
      merged.push({ ...candidate });
    }
  }

  return merged.sort((a, b) => b.count - a.count);
}

function sampleOpaquePixels(pixelData) {
  const totalPixels = Math.floor(pixelData.length / 4);
  const opaqueIndices = [];

  for (let i = 0; i < totalPixels; i += 1) {
    const alpha = pixelData[i * 4 + 3];
    if (alpha >= 128) {
      opaqueIndices.push(i);
    }
  }

  if (opaqueIndices.length === 0) {
    return [];
  }

  const stride = Math.max(1, Math.ceil(opaqueIndices.length / MAX_PIXEL_SAMPLES));
  const samples = [];

  for (let i = 0; i < opaqueIndices.length; i += stride) {
    const offset = opaqueIndices[i] * 4;
    samples.push({
      r: pixelData[offset],
      g: pixelData[offset + 1],
      b: pixelData[offset + 2],
    });
  }

  return samples;
}

/**
 * Extracts `targetCount` distinct dominant colors from an RGBA pixel buffer
 * using Median Cut quantization and perceptual Redmean deduplication.
 */
export function extractColorsFromPixels(pixelData, targetCount = 5) {
  const samples = sampleOpaquePixels(pixelData);
  if (samples.length === 0) {
    throw new Error(
      'Image appears to be completely transparent. Please choose an image with visible colors.'
    );
  }

  const rawBuckets = medianCutQuantize(samples, MEDIAN_CUT_BUCKETS).sort(
    (a, b) => b.count - a.count
  );
  const mergedClusters = mergeNearDuplicateClusters(rawBuckets, NEAR_DUPLICATE_MERGE_DISTANCE);

  const selected = [];
  const usedHexes = new Set();

  const trySelectFromPool = (pool, minDistance) => {
    for (let i = 0; i < pool.length && selected.length < targetCount; i += 1) {
      const candidate = pool[i];
      const hex = rgbToHex(candidate.r, candidate.g, candidate.b);
      if (usedHexes.has(hex)) continue;

      const isDistinct = selected.every(
        (existing) => rgbColorDistance(candidate, existing) >= minDistance
      );

      if (isDistinct) {
        selected.push({ ...candidate, hex });
        usedHexes.add(hex);
      }
    }
  };

  // First pass with high perceptual separation on merged dominant clusters
  trySelectFromPool(mergedClusters, 68);
  // Progressively relax on merged clusters, then raw quantized buckets for subtle palettes
  const fallbackThresholds = [46, 30, 18, 8, 1];
  for (const threshold of fallbackThresholds) {
    if (selected.length >= targetCount) break;
    trySelectFromPool(mergedClusters, threshold);
    if (selected.length < targetCount) {
      trySelectFromPool(rawBuckets, threshold);
    }
  }

  // Fallback only if the source image literally contains fewer than 5 unique colors
  if (selected.length < targetCount && selected.length > 0) {
    const baseHsl = hexToHsl(selected[0].hex);
    const lightnessOffsets = [-26, 24, -14, 38, 12];
    let stepIdx = 0;

    while (selected.length < targetCount && stepIdx < 16) {
      const offset = lightnessOffsets[stepIdx % lightnessOffsets.length] + stepIdx * 3;
      const nextL = Math.max(8, Math.min(92, baseHsl.l + offset));
      const fallbackHex = hslToHex(baseHsl.h, baseHsl.s, nextL);
      if (!usedHexes.has(fallbackHex)) {
        usedHexes.add(fallbackHex);
        selected.push({
          hex: fallbackHex,
          count: 0,
        });
      }
      stepIdx += 1;
    }
  }

  const totalSampled = samples.length;
  return selected.slice(0, targetCount).map((item, index) => ({
    id: `extracted-${index + 1}`,
    hex: item.hex,
    locked: false,
    name: describeColorTone(item.hex),
    dominance:
      item.count > 0 ? Math.max(1, Math.round((item.count / totalSampled) * 100)) : null,
  }));
}

function loadImageElement(objectUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () =>
      reject(new Error('Could not decode this image file. Please try a different image.'));
    img.src = objectUrl;
  });
}

/**
 * Loads an image File locally in the browser using Canvas API (no server upload),
 * extracts 5 dominant colors, and returns image metadata + preview URL.
 */
export async function extractPaletteFromImageFile(file) {
  const validation = validateImageFile(file);
  if (!validation.valid) {
    throw new Error(validation.error);
  }

  const previewUrl = URL.createObjectURL(file);

  try {
    const img = await loadImageElement(previewUrl);
    const naturalWidth = img.naturalWidth || img.width;
    const naturalHeight = img.naturalHeight || img.height;

    if (!naturalWidth || !naturalHeight) {
      throw new Error('Invalid image dimensions.');
    }

    const scale = Math.min(1, MAX_CANVAS_DIMENSION / Math.max(naturalWidth, naturalHeight));
    const sampleWidth = Math.max(1, Math.round(naturalWidth * scale));
    const sampleHeight = Math.max(1, Math.round(naturalHeight * scale));

    const canvas = document.createElement('canvas');
    canvas.width = sampleWidth;
    canvas.height = sampleHeight;

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      throw new Error('Canvas 2D context is unavailable in this browser.');
    }

    ctx.drawImage(img, 0, 0, sampleWidth, sampleHeight);
    const { data } = ctx.getImageData(0, 0, sampleWidth, sampleHeight);
    const palette = extractColorsFromPixels(data, 5);

    return {
      palette,
      imageMeta: {
        url: previewUrl,
        name: file.name,
        width: naturalWidth,
        height: naturalHeight,
        size: file.size,
      },
    };
  } catch (error) {
    URL.revokeObjectURL(previewUrl);
    throw error;
  }
}
