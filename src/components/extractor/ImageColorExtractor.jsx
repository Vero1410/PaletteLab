import {
  ArrowRight,
  Download,
  Loader2,
  RotateCcw,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import { CARD_STAGGER_OFFSETS, HARMONY_MODES } from '../../constants/theme';
import { downloadPalettePng } from '../../utils/exportPalette';
import { PaletteStage } from '../palette/PaletteStage';
import { GlassButton } from '../ui/GlassButton';
import { ImageDropzone } from './ImageDropzone';

export function ImageColorExtractor({
  extractor,
  onCopy,
  copiedKey,
  onTransferToGenerator,
  onNotify,
}) {
  const {
    status,
    error,
    imageMeta,
    workingPalette,
    isRemixed,
    remixHarmony,
    setRemixHarmony,
    allLocked,
    processFile,
    removeImage,
    clearError,
    toggleLock,
    generateFromExtracted,
    resetToExtracted,
  } = extractor;

  const isLoading = status === 'loading';
  const hasPalette = workingPalette.length === 5;

  const handleHarmonySelect = (modeId) => {
    setRemixHarmony(modeId);
    if (hasPalette) {
      generateFromExtracted(modeId);
    }
  };

  const handleDownloadPng = () => {
    if (!hasPalette) return;
    const baseName = imageMeta?.name
      ? imageMeta.name.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9-_]+/g, '-')
      : 'extracted';
    downloadPalettePng(workingPalette, {
      filename: `palettelab-${baseName || 'extracted'}.png`,
      subtitle: isRemixed
        ? 'Palette Remixed from Image'
        : 'Extracted Dominant Palette',
    });
    onNotify?.('Palette exported as PNG', `palettelab-${baseName || 'extracted'}.png`);
  };

  return (
    <div className="flex flex-col gap-8 lg:gap-10">
      {/* Editorial Studio Hero matching main Generator */}
      <section className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <p className="mb-2.5 text-xs font-semibold tracking-[0.22em] text-[#2A8796] uppercase">
            Image Color Extractor
          </p>
          <h1 className="font-display text-5xl leading-[0.96] font-semibold tracking-tight text-white sm:text-6xl lg:text-7xl">
            Distill{' '}
            <span className="font-medium text-[#F8F0DB] italic">luminous</span>{' '}
            palettes from any image.
          </h1>
        </div>

        <p className="max-w-md text-sm leading-relaxed text-[#F8F0DB]/72 sm:text-base">
          Quantize five distinct dominant colors directly in your browser using
          Canvas, copy HEX, RGB, or HSL codes, export as PNG, or transfer them
          straight into the Palette Generator.
        </p>
      </section>

      {/* Upload & Preview Surface */}
      <ImageDropzone
        imageMeta={imageMeta}
        isLoading={isLoading}
        error={error}
        onFileSelect={processFile}
        onRemoveImage={removeImage}
        onClearError={clearError}
      />

      {/* Loading Skeleton Cards */}
      {isLoading && !hasPalette && (
        <section aria-label="Extracting palette" className="w-full">
          <div className="mb-5 flex items-center gap-2.5 text-xs font-medium text-[#F8F0DB]/80">
            <Loader2 className="h-4 w-4 animate-spin text-[#F77127]" />
            <span>Extracting five dominant colors via Canvas quantization…</span>
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 lg:gap-5 xl:gap-6">
            {CARD_STAGGER_OFFSETS.map((offsetClass, idx) => (
              <div key={idx} className={offsetClass}>
                <div className="glass-card-surface flex animate-pulse flex-col rounded-[28px] border border-[#2A8796]/30 p-3.5">
                  <div className="h-52 w-full rounded-[20px] bg-[#115269]/35 sm:h-56 lg:h-[16.5rem]" />
                  <div className="mt-4 flex flex-col gap-2.5 px-1.5 pb-1">
                    <div className="h-3 w-20 rounded-full bg-white/10" />
                    <div className="h-7 w-28 rounded-lg bg-white/15" />
                    <div className="h-8 w-full rounded-xl bg-[#081F2C]/70" />
                    <div className="h-8 w-full rounded-xl bg-[#081F2C]/70" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Extracted Palette Actions & Shared PaletteStage */}
      {hasPalette && (
        <div className="flex flex-col gap-8">
          <div className="glass-panel-surface relative z-10 flex flex-col gap-3.5 rounded-3xl border border-[#2A8796]/35 p-4 shadow-[0_20px_50px_-15px_rgba(8,31,44,0.85)] sm:px-5 sm:py-4 xl:flex-row xl:items-center xl:justify-between">
            {/* Remix Harmony Selector */}
            <div className="flex flex-wrap items-center gap-1">
              <span className="mr-1.5 hidden text-[11px] font-semibold tracking-[0.16em] text-[#F8F0DB]/50 uppercase sm:inline">
                Remix
              </span>
              {HARMONY_MODES.map((mode) => {
                const isActive = isRemixed && remixHarmony === mode.id;
                return (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => handleHarmonySelect(mode.id)}
                    title={`Generate ${mode.label} palette from extracted colors`}
                    className={`cursor-pointer rounded-full px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F77127] xl:px-3 ${
                      isActive
                        ? 'border border-[#2A8796]/70 bg-[#2A8796]/30 text-white shadow-[0_0_18px_-4px_rgba(42,135,150,0.7)]'
                        : 'border border-transparent bg-transparent text-[#F8F0DB]/65 hover:border-[#2A8796]/30 hover:bg-[#115269]/25 hover:text-[#F8F0DB]'
                    }`}
                  >
                    {mode.label}
                  </button>
                );
              })}
            </div>

            {/* Extracted Palette Actions */}
            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              {isRemixed && (
                <GlassButton
                  variant="ghost"
                  onClick={resetToExtracted}
                  title="Restore the 5 original colors extracted from the image"
                  className="px-3 py-2 text-xs whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5 text-[#2A8796]" />
                  <span>Original Extracted</span>
                </GlassButton>
              )}

              <GlassButton
                variant="glass"
                onClick={() => generateFromExtracted()}
                disabled={allLocked || isLoading}
                title={
                  allLocked
                    ? 'Unlock at least one color to generate a new palette'
                    : 'Generate a new harmonious palette seeded by the extracted colors'
                }
                className="px-3.5 py-2 text-xs whitespace-nowrap"
              >
                <Shuffle className="h-3.5 w-3.5 text-[#F77127]" />
                <span>{allLocked ? 'All Locked' : 'Generate New Palette'}</span>
              </GlassButton>

              <GlassButton
                variant="glass"
                onClick={handleDownloadPng}
                disabled={isLoading}
                title="Download this 5-color palette as a PNG card"
                className="px-3.5 py-2 text-xs whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5 text-[#2A8796]" />
                <span>Download PNG</span>
              </GlassButton>

              <GlassButton
                variant="primary"
                onClick={() => onTransferToGenerator(workingPalette)}
                disabled={isLoading}
                title="Send this palette to the main Palette Generator"
                className="px-5 py-2.5 text-sm whitespace-nowrap"
              >
                <Sparkles className="h-4 w-4" />
                <span>Transfer to Generator</span>
                <ArrowRight className="h-4 w-4" />
              </GlassButton>
            </div>
          </div>

          <PaletteStage
            palette={workingPalette}
            onToggleLock={toggleLock}
            onCopy={onCopy}
            copiedKey={copiedKey}
          />
        </div>
      )}

      {/* Subtle Empty State Preview Slots */}
      {!hasPalette && !isLoading && (
        <section aria-label="Extracted palette preview" className="w-full">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
            {[1, 2, 3, 4, 5].map((slot) => (
              <div
                key={slot}
                className="glass-card-surface flex h-28 flex-col items-center justify-center rounded-3xl border border-dashed border-[#2A8796]/30 p-4 text-center opacity-70"
              >
                <span className="font-mono text-xs font-semibold text-[#2A8796]">
                  0{slot}
                </span>
                <span className="mt-1 text-[11px] text-[#F8F0DB]/50">
                  Dominant tone
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
