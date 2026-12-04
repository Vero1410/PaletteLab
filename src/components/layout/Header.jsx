import { Image, Lock, Sparkles } from 'lucide-react';

export function Header({
  activeTab = 'generator',
  onTabChange,
  lockedCount,
  totalCount,
}) {
  return (
    <header className="relative z-10 mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-6 pt-7 pb-4 sm:px-10">
      <div className="flex items-center gap-3.5">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#2A8796]/45 bg-[#115269]/35 shadow-[0_0_24px_-6px_rgba(42,135,150,0.65)] backdrop-blur-xl">
          <div className="grid grid-cols-2 gap-1">
            <span className="h-2 w-2 rounded-full bg-[#2A8796]" />
            <span className="h-2 w-2 rounded-full bg-[#F77127]" />
            <span className="h-2 w-2 rounded-full bg-[#F8F0DB]" />
            <span className="h-2 w-2 rounded-full bg-[#115269]" />
          </div>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <span className="font-display text-2xl font-semibold tracking-tight text-white">
              PaletteLab
            </span>
            <span className="hidden rounded-full border border-[#2A8796]/40 bg-[#115269]/30 px-2.5 py-0.5 text-[11px] font-medium tracking-[0.16em] text-[#F8F0DB]/80 uppercase sm:inline-block">
              Studio
            </span>
          </div>
          <p className="text-xs tracking-wide text-[#F8F0DB]/55">
            Editorial Color Architecture
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        <nav
          aria-label="Studio modes"
          className="flex items-center gap-1 rounded-full border border-[#2A8796]/35 bg-[#081F2C]/65 p-1 backdrop-blur-xl"
        >
          <button
            type="button"
            onClick={() => onTabChange?.('generator')}
            aria-current={activeTab === 'generator' ? 'page' : undefined}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F77127] ${
              activeTab === 'generator'
                ? 'border border-[#2A8796]/70 bg-[#2A8796]/30 text-white shadow-[0_0_16px_-4px_rgba(42,135,150,0.65)]'
                : 'border border-transparent text-[#F8F0DB]/70 hover:text-white'
            }`}
          >
            <Sparkles
              className={`h-3.5 w-3.5 ${
                activeTab === 'generator' ? 'text-[#F77127]' : 'text-[#2A8796]'
              }`}
            />
            <span>Generator</span>
          </button>

          <button
            type="button"
            onClick={() => onTabChange?.('extractor')}
            aria-current={activeTab === 'extractor' ? 'page' : undefined}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F77127] ${
              activeTab === 'extractor'
                ? 'border border-[#F77127]/70 bg-[#F77127]/20 text-white shadow-[0_0_16px_-4px_rgba(247,113,39,0.6)]'
                : 'border border-transparent text-[#F8F0DB]/70 hover:text-white'
            }`}
          >
            <Image
              className={`h-3.5 w-3.5 ${
                activeTab === 'extractor' ? 'text-[#F77127]' : 'text-[#2A8796]'
              }`}
            />
            <span>Image Extractor</span>
          </button>
        </nav>

        <div
          className={`flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium backdrop-blur-xl transition-colors duration-200 ${
            lockedCount > 0
              ? 'border-[#F77127]/60 bg-[#F77127]/15 text-[#F8F0DB]'
              : 'border-[#2A8796]/35 bg-[#081F2C]/65 text-[#F8F0DB]/70'
          }`}
          title="Locked colors stay fixed when generating new palettes"
        >
          <Lock
            className={`h-3.5 w-3.5 ${
              lockedCount > 0 ? 'text-[#F77127]' : 'text-[#2A8796]'
            }`}
          />
          <span className="font-mono">
            {lockedCount}/{totalCount}
          </span>
          <span className="hidden sm:inline">Locked</span>
        </div>
      </div>
    </header>
  );
}
