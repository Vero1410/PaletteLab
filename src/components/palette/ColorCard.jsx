import { Check, Copy, Lock, Unlock } from 'lucide-react';
import {
  formatHsl,
  formatHslCss,
  formatRgb,
  formatRgbCss,
  getContrastForeground,
} from '../../utils/color';

export function ColorCard({
  color,
  index,
  offsetClass = '',
  onToggleLock,
  onCopy,
  copiedKey,
}) {
  const { id, hex, locked, name, dominance } = color;
  const rgbText = formatRgb(hex);
  const rgbCss = formatRgbCss(hex);
  const hslText = formatHsl(hex);
  const hslCss = formatHslCss(hex);
  const contrastColor = getContrastForeground(hex);

  const hexCopyKey = `${id}-hex`;
  const rgbCopyKey = `${id}-rgb`;
  const hslCopyKey = `${id}-hsl`;
  const isHexCopied = copiedKey === hexCopyKey;
  const isRgbCopied = copiedKey === rgbCopyKey;
  const isHslCopied = copiedKey === hslCopyKey;

  return (
    <div className={`transition-transform duration-500 ease-out ${offsetClass}`}>
      <article
        className={`group glass-card-surface relative flex flex-col rounded-[28px] border p-3.5 transition-all duration-300 ease-out hover:-translate-y-2 ${
          locked
            ? 'border-[#F77127]/75 shadow-[0_24px_64px_-16px_rgba(8,31,44,0.95),0_0_32px_-6px_rgba(247,113,39,0.4)] hover:border-[#F77127]'
            : 'border-[#2A8796]/45 shadow-[0_24px_60px_-16px_rgba(8,31,44,0.9),0_0_28px_-8px_rgba(42,135,150,0.34)] hover:border-[#2A8796]/90 hover:shadow-[0_28px_70px_-14px_rgba(8,31,44,0.95),0_0_36px_-4px_rgba(42,135,150,0.52)]'
        }`}
      >
        {/* Subtle top edge specular highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-[#F8F0DB]/35 to-transparent"
        />

        {/* Large inner color swatch */}
        <div
          className="relative h-52 w-full overflow-hidden rounded-[20px] ring-1 ring-inset ring-white/15 transition-transform duration-300 group-hover:scale-[1.012] sm:h-56 lg:h-[16.5rem]"
          style={{
            backgroundColor: hex,
            boxShadow: `0 14px 32px -12px ${hex}66`,
          }}
        >
          {/* Soft glass sheen overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/18 via-transparent to-black/15"
          />

          {/* Top bar inside swatch: index, dominance (if extracted), & lock control */}
          <div className="relative z-10 flex items-center justify-between p-3.5">
            <div className="flex items-center gap-1.5">
              <span
                className="rounded-full px-2.5 py-1 font-mono text-[11px] font-medium tracking-wider backdrop-blur-md"
                style={{
                  color: contrastColor,
                  backgroundColor:
                    contrastColor === '#081F2C'
                      ? 'rgba(248, 240, 219, 0.35)'
                      : 'rgba(8, 31, 44, 0.35)',
                }}
              >
                0{index + 1}
              </span>
              {typeof dominance === 'number' && (
                <span
                  className="rounded-full px-2 py-1 font-mono text-[10px] font-medium backdrop-blur-md"
                  style={{
                    color: contrastColor,
                    backgroundColor:
                      contrastColor === '#081F2C'
                        ? 'rgba(248, 240, 219, 0.3)'
                        : 'rgba(8, 31, 44, 0.3)',
                  }}
                  title={`Estimated image coverage: ${dominance}%`}
                >
                  {dominance}%
                </span>
              )}
            </div>

            {onToggleLock && (
              <button
                type="button"
                onClick={() => onToggleLock(id)}
                aria-label={locked ? `Unlock ${hex}` : `Lock ${hex}`}
                aria-pressed={locked}
                title={locked ? 'Unlock color' : 'Lock color'}
                className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border backdrop-blur-md transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F77127] ${
                  locked
                    ? 'border-[#F77127] bg-[#081F2C]/80 text-[#F77127] shadow-[0_0_16px_rgba(247,113,39,0.5)]'
                    : 'border-white/25 bg-[#081F2C]/45 text-white/90 opacity-85 hover:scale-105 hover:border-white/60 hover:bg-[#081F2C]/70 hover:opacity-100'
                }`}
              >
                {locked ? <Lock className="h-4 w-4" /> : <Unlock className="h-4 w-4" />}
              </button>
            )}
          </div>

          {/* Quick copy HEX pill appearing on hover/focus at bottom-left of swatch */}
          <button
            type="button"
            onClick={() => onCopy(hex, hexCopyKey, 'HEX')}
            className="absolute bottom-3.5 left-3.5 z-10 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/20 bg-[#081F2C]/65 px-3 py-1.5 text-xs font-medium text-[#F8F0DB] opacity-0 backdrop-blur-md transition-all duration-200 group-hover:opacity-100 focus:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F77127]"
          >
            {isHexCopied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#2A8796]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-[#F8F0DB]/80" />
                <span>Copy HEX</span>
              </>
            )}
          </button>
        </div>

        {/* Color Metadata & Values */}
        <div className="mt-4 flex flex-col gap-2 px-1.5 pb-1">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-medium tracking-wide text-[#F8F0DB]/65">
              {name}
            </span>
            {locked && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#F77127]/15 px-2 py-0.5 text-[10px] font-semibold tracking-wider text-[#F77127] uppercase">
                Locked
              </span>
            )}
          </div>

          {/* HEX Value Row */}
          <button
            type="button"
            onClick={() => onCopy(hex, hexCopyKey, 'HEX')}
            title="Click to copy HEX"
            className="group/copy flex w-full cursor-pointer items-center justify-between rounded-xl border border-transparent px-2 py-1.5 text-left transition-colors hover:border-[#2A8796]/35 hover:bg-[#115269]/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2A8796]"
          >
            <span className="font-mono text-lg font-semibold tracking-tight text-white">
              {hex}
            </span>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#2A8796] transition-opacity">
              {isHexCopied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-[#F77127]" />
                  <span className="text-[#F77127]">Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 opacity-60 transition-opacity group-hover/copy:opacity-100" />
                  <span className="opacity-0 transition-opacity group-hover/copy:opacity-100">
                    HEX
                  </span>
                </>
              )}
            </span>
          </button>

          {/* RGB Value Row */}
          <button
            type="button"
            onClick={() => onCopy(rgbCss, rgbCopyKey, 'RGB')}
            title="Click to copy RGB"
            className="group/rgb flex w-full cursor-pointer items-center justify-between rounded-xl border border-[#2A8796]/20 bg-[#081F2C]/55 px-2.5 py-2 text-left transition-colors hover:border-[#2A8796]/50 hover:bg-[#115269]/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2A8796]"
          >
            <div className="flex items-center gap-2 overflow-hidden">
              <span className="text-[10px] font-semibold tracking-widest text-[#2A8796] uppercase">
                RGB
              </span>
              <span className="truncate font-mono text-xs text-[#F8F0DB]/85">
                {rgbText}
              </span>
            </div>
            {isRgbCopied ? (
              <Check className="h-3.5 w-3.5 shrink-0 text-[#F77127]" />
            ) : (
              <Copy className="h-3 w-3 shrink-0 text-[#F8F0DB]/40 transition-colors group-hover/rgb:text-[#F8F0DB]/85" />
            )}
          </button>

          {/* HSL Value Row */}
          <button
            type="button"
            onClick={() => onCopy(hslCss, hslCopyKey, 'HSL')}
            title="Click to copy HSL"
            className="group/hsl flex w-full cursor-pointer items-center justify-between rounded-xl border border-[#2A8796]/20 bg-[#081F2C]/55 px-2.5 py-2 text-left transition-colors hover:border-[#F77127]/45 hover:bg-[#115269]/25 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F77127]"
          >
            <div className="flex items-center gap-2 overflow-hidden">
              <span className="text-[10px] font-semibold tracking-widest text-[#F77127] uppercase">
                HSL
              </span>
              <span className="truncate font-mono text-xs text-[#F8F0DB]/85">
                {hslText}
              </span>
            </div>
            {isHslCopied ? (
              <Check className="h-3.5 w-3.5 shrink-0 text-[#F77127]" />
            ) : (
              <Copy className="h-3 w-3 shrink-0 text-[#F8F0DB]/40 transition-colors group-hover/hsl:text-[#F8F0DB]/85" />
            )}
          </button>
        </div>
      </article>
    </div>
  );
}
