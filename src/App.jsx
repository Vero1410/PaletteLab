import { useState } from 'react';
import { ImageColorExtractor } from './components/extractor/ImageColorExtractor';
import { AmbientBackground } from './components/layout/AmbientBackground';
import { Header } from './components/layout/Header';
import { PaletteStage } from './components/palette/PaletteStage';
import { StudioControls } from './components/palette/StudioControls';
import { Toast } from './components/ui/Toast';
import { useClipboard } from './hooks/useClipboard';
import { useImageExtractor } from './hooks/useImageExtractor';
import { usePaletteGenerator } from './hooks/usePaletteGenerator';
import { useToast } from './hooks/useToast';

export default function App() {
  const [activeTab, setActiveTab] = useState('generator');

  const {
    palette,
    harmonyMode,
    setHarmonyMode,
    generatePalette,
    toggleLock,
    unlockAll,
    undoPalette,
    resetToSignature,
    loadPalette,
    canUndo,
    lockedCount,
    allLocked,
  } = usePaletteGenerator({ spaceShortcutEnabled: activeTab === 'generator' });

  const extractor = useImageExtractor();
  const { copiedKey, copyText } = useClipboard();
  const { toast, showToast, dismissToast } = useToast();

  const handleHarmonyChange = (mode) => {
    setHarmonyMode(mode);
    generatePalette(mode);
  };

  const handleCopy = async (text, key, formatLabel = 'Color') => {
    const ok = await copyText(text, key);
    if (ok) {
      showToast(`Copied ${formatLabel} to clipboard`, text);
    }
  };

  const handleTransferToGenerator = (extractedColors) => {
    loadPalette(extractedColors);
    setActiveTab('generator');
    showToast('Palette transferred to Generator', 'Ready to lock, remix, or refine');
  };

  const activeLockedCount =
    activeTab === 'extractor' ? extractor.lockedCount : lockedCount;
  const activeTotalCount =
    activeTab === 'extractor'
      ? extractor.workingPalette.length || 5
      : palette.length;
  const spectrumPalette =
    activeTab === 'extractor' && extractor.workingPalette.length > 0
      ? extractor.workingPalette
      : palette;

  return (
    <div className="relative flex min-h-screen flex-col text-[#F8F0DB]">
      <AmbientBackground />
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        lockedCount={activeLockedCount}
        totalCount={activeTotalCount}
      />

      <main className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-6 pt-4 pb-16 sm:px-10">
        {activeTab === 'generator' ? (
          <>
            {/* Editorial Studio Hero */}
            <section className="mb-8 flex flex-col gap-4 lg:mb-10 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p className="mb-2.5 text-xs font-semibold tracking-[0.22em] text-[#2A8796] uppercase">
                  Color Palette Studio
                </p>
                <h1 className="font-display text-5xl leading-[0.96] font-semibold tracking-tight text-white sm:text-6xl lg:text-7xl">
                  Sculpt luminous{' '}
                  <span className="font-medium text-[#F8F0DB] italic">
                    five-color
                  </span>{' '}
                  systems.
                </h1>
              </div>

              <p className="max-w-md text-sm leading-relaxed text-[#F8F0DB]/72 sm:text-base">
                Lock anchor tones in place, explore harmonic color relationships,
                and copy production-ready HEX, RGB, or HSL values directly from
                floating glass swatches.
              </p>
            </section>

            {/* Generator & Harmony Controls */}
            <div className="mb-8 lg:mb-10">
              <StudioControls
                harmonyMode={harmonyMode}
                onHarmonyChange={handleHarmonyChange}
                onGenerate={generatePalette}
                onUndo={undoPalette}
                onUnlockAll={unlockAll}
                onResetSignature={resetToSignature}
                canUndo={canUndo}
                lockedCount={lockedCount}
                allLocked={allLocked}
              />
            </div>

            {/* Floating Glassmorphism Color Cards */}
            <PaletteStage
              palette={palette}
              onToggleLock={toggleLock}
              onCopy={handleCopy}
              copiedKey={copiedKey}
            />
          </>
        ) : (
          <ImageColorExtractor
            extractor={extractor}
            onCopy={handleCopy}
            copiedKey={copiedKey}
            onTransferToGenerator={handleTransferToGenerator}
            onNotify={showToast}
          />
        )}

        {/* Minimal Spectrum Ribbon & Studio Hint */}
        <footer className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[#2A8796]/20 pt-6 text-xs text-[#F8F0DB]/55 sm:flex-row lg:mt-6">
          <div className="flex items-center gap-3">
            <span className="tracking-wider uppercase">Live Spectrum</span>
            <div className="flex h-2.5 w-40 overflow-hidden rounded-full border border-white/10 shadow-inner">
              {spectrumPalette.map((item) => (
                <span
                  key={item.id}
                  className="h-full flex-1 transition-colors duration-300"
                  style={{ backgroundColor: item.hex }}
                  title={item.hex}
                />
              ))}
            </div>
          </div>

          <p className="text-center sm:text-right">
            {activeTab === 'generator' ? (
              <>
                Press <span className="font-mono text-[#F8F0DB]/85">Space</span>{' '}
                to generate · Click lock icon to anchor any swatch · Click HEX,
                RGB, or HSL to copy
              </>
            ) : (
              <>
                Processed 100% locally via Canvas API · Click HEX, RGB, or HSL to
                copy · Transfer to Generator anytime
              </>
            )}
          </p>
        </footer>
      </main>

      <Toast toast={toast} onDismiss={dismissToast} />
    </div>
  );
}
