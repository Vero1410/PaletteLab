import { formatHsl, formatRgb, getContrastForeground } from './color.js';

function drawRoundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.closePath();
}

/**
 * Renders a 5-color palette card sheet onto an offscreen Canvas and downloads it as a PNG.
 */
export function downloadPalettePng(
  palette,
  {
    filename = 'palettelab-extracted-palette.png',
    subtitle = 'Extracted Dominant Palette',
  } = {}
) {
  if (!Array.isArray(palette) || palette.length === 0) return;

  const width = 1600;
  const height = 920;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is unavailable for PNG export.');
  }

  // Background gradient matching PaletteLab deep navy & ocean teal
  const bgGradient = ctx.createLinearGradient(0, 0, width, height);
  bgGradient.addColorStop(0, '#081F2C');
  bgGradient.addColorStop(0.55, '#0C3142');
  bgGradient.addColorStop(1, '#061822');
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, width, height);

  // Subtle ambient teal & neon orange glows
  const tealGlow = ctx.createRadialGradient(220, 120, 10, 220, 120, 520);
  tealGlow.addColorStop(0, 'rgba(42, 135, 150, 0.28)');
  tealGlow.addColorStop(1, 'rgba(42, 135, 150, 0)');
  ctx.fillStyle = tealGlow;
  ctx.fillRect(0, 0, width, height);

  const orangeGlow = ctx.createRadialGradient(width - 180, 180, 10, width - 180, 180, 460);
  orangeGlow.addColorStop(0, 'rgba(247, 113, 39, 0.22)');
  orangeGlow.addColorStop(1, 'rgba(247, 113, 39, 0)');
  ctx.fillStyle = orangeGlow;
  ctx.fillRect(0, 0, width, height);

  // Header branding
  const paddingX = 72;
  ctx.fillStyle = '#2A8796';
  ctx.font = '600 16px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('PALETTELAB STUDIO', paddingX, 74);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 44px Georgia, serif';
  ctx.fillText(subtitle, paddingX, 128);

  // Neon orange accent line
  ctx.fillStyle = '#F77127';
  drawRoundedRect(ctx, paddingX, 148, 84, 4, 2);
  ctx.fill();

  // Draw 5 palette cards
  const cardCount = palette.length;
  const gap = 26;
  const totalCardsWidth = width - paddingX * 2;
  const cardWidth = (totalCardsWidth - gap * (cardCount - 1)) / cardCount;
  const cardTop = 192;
  const cardHeight = 620;

  palette.forEach((swatch, index) => {
    const x = paddingX + index * (cardWidth + gap);
    const y = cardTop;

    // Glass card container
    ctx.save();
    drawRoundedRect(ctx, x, y, cardWidth, cardHeight, 28);
    ctx.fillStyle = 'rgba(8, 31, 44, 0.78)';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(42, 135, 150, 0.45)';
    ctx.stroke();

    // Inner color swatch
    const swatchInset = 14;
    const swatchWidth = cardWidth - swatchInset * 2;
    const swatchHeight = 360;
    drawRoundedRect(ctx, x + swatchInset, y + swatchInset, swatchWidth, swatchHeight, 20);
    ctx.fillStyle = swatch.hex;
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.stroke();

    // Swatch index badge
    const contrast = getContrastForeground(swatch.hex);
    const badgeBg =
      contrast === '#081F2C' ? 'rgba(248, 240, 219, 0.42)' : 'rgba(8, 31, 44, 0.42)';
    drawRoundedRect(ctx, x + swatchInset + 16, y + swatchInset + 16, 44, 28, 14);
    ctx.fillStyle = badgeBg;
    ctx.fill();

    ctx.fillStyle = contrast;
    ctx.font = '600 13px monospace';
    ctx.fillText(`0${index + 1}`, x + swatchInset + 29, y + swatchInset + 35);

    // Metadata & color codes
    const metaX = x + 22;
    let metaY = y + swatchInset + swatchHeight + 38;

    ctx.fillStyle = 'rgba(248, 240, 219, 0.65)';
    ctx.font = '500 14px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(swatch.name || `Color ${index + 1}`, metaX, metaY);

    metaY += 36;
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 24px monospace';
    ctx.fillText(swatch.hex, metaX, metaY);

    metaY += 42;
    ctx.fillStyle = '#2A8796';
    ctx.font = '700 12px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('RGB', metaX, metaY);
    ctx.fillStyle = 'rgba(248, 240, 219, 0.88)';
    ctx.font = '500 15px monospace';
    ctx.fillText(formatRgb(swatch.hex), metaX + 42, metaY);

    metaY += 36;
    ctx.fillStyle = '#F77127';
    ctx.font = '700 12px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText('HSL', metaX, metaY);
    ctx.fillStyle = 'rgba(248, 240, 219, 0.88)';
    ctx.font = '500 15px monospace';
    ctx.fillText(formatHsl(swatch.hex), metaX + 42, metaY);

    ctx.restore();
  });

  // Footer spectrum bar
  const footerY = height - 56;
  ctx.fillStyle = 'rgba(248, 240, 219, 0.5)';
  ctx.font = '500 14px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText('Generated locally via PaletteLab Canvas Engine', paddingX, footerY);

  const barWidth = 220;
  const barX = width - paddingX - barWidth;
  const segWidth = barWidth / cardCount;
  ctx.save();
  drawRoundedRect(ctx, barX, footerY - 12, barWidth, 12, 6);
  ctx.clip();
  palette.forEach((swatch, i) => {
    ctx.fillStyle = swatch.hex;
    ctx.fillRect(barX + i * segWidth, footerY - 12, segWidth + 1, 12);
  });
  ctx.restore();

  const triggerDownload = (href) => {
    const link = document.createElement('a');
    link.href = href;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (canvas.toBlob) {
    canvas.toBlob((blob) => {
      if (!blob) {
        triggerDownload(canvas.toDataURL('image/png'));
        return;
      }
      const url = URL.createObjectURL(blob);
      triggerDownload(url);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }, 'image/png');
  } else {
    triggerDownload(canvas.toDataURL('image/png'));
  }
}
