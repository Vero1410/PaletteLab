import { RotateCcw, Shuffle, Sparkles, Unlock } from 'lucide-react';
import { HARMONY_MODES } from '../../constants/theme';
import { GlassButton } from '../ui/GlassButton';

export function StudioControls({
  harmonyMode,
  onHarmonyChange,
  onGenerate,
  onUndo,
  onUnlockAll,
  onResetSignature,
  canUndo,
  lockedCount,
  allLocked,
}) {
  return (
    <div className="glass-panel-surface relative z-10 flex flex-col gap-3.5 rounded-3xl border border-[#2A8796]/35 p-4 shadow-[0_20px_50px_-15px_rgba(8,31,44,0.85)] sm:px-5 sm:py-4 lg:flex-row lg:items-center lg:justify-between">
      {/* Harmony Mode Selector */}
      <div className="flex flex-wrap items-center gap-1 lg:flex-nowrap">
        <span className="mr-1.5 hidden text-[11px] font-semibold tracking-[0.16em] text-[#F8F0DB]/50 uppercase 2xl:inline">
          Harmony
        </span>
        {HARMONY_MODES.map((mode) => {
          const isActive = harmonyMode === mode.id;
          return (
            <button
              key={mode.id}
              type="button"
              onClick={() => onHarmonyChange(mode.id)}
              title={mode.description}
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

      {/* Studio Action Controls */}
      <div className="flex flex-wrap items-center gap-2 sm:justify-end lg:flex-nowrap">
        <GlassButton
          variant="ghost"
          onClick={onResetSignature}
          title="Restore PaletteLab base colors"
          className="px-2.5 py-2 text-xs whitespace-nowrap"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#2A8796]" />
          <span>Brand Base</span>
        </GlassButton>

        <GlassButton
          variant="glass"
          onClick={onUndo}
          disabled={!canUndo}
          title="Revert to previous palette"
          className="px-3.5 py-2 text-xs whitespace-nowrap"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Undo</span>
        </GlassButton>

        <GlassButton
          variant="glass"
          onClick={onUnlockAll}
          disabled={lockedCount === 0}
          title={
            lockedCount > 0
              ? `Unlock all ${lockedCount} locked colors`
              : 'No colors locked'
          }
          className={`px-3.5 py-2 text-xs whitespace-nowrap ${
            lockedCount > 0 ? 'border-[#F77127]/50 hover:border-[#F77127]' : ''
          }`}
        >
          <Unlock
            className={`h-3.5 w-3.5 ${
              lockedCount > 0 ? 'text-[#F77127]' : 'text-[#F8F0DB]/60'
            }`}
          />
          <span>Unlock All</span>
        </GlassButton>

        <GlassButton
          variant="primary"
          onClick={() => onGenerate()}
          disabled={allLocked}
          title={
            allLocked
              ? 'Unlock at least one color to generate'
              : 'Generate a new palette (Spacebar)'
          }
          className="px-5 py-2.5 text-sm whitespace-nowrap"
        >
          <Shuffle className="h-4 w-4" />
          <span>{allLocked ? 'All Locked' : 'Generate Palette'}</span>
          {!allLocked && (
            <kbd className="ml-0.5 hidden rounded-md bg-[#081F2C]/25 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-[#081F2C] sm:inline-block">
              SPACE
            </kbd>
          )}
        </GlassButton>
      </div>
    </div>
  );
}
