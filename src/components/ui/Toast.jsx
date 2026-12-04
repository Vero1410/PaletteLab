import { CheckCircle2, X } from 'lucide-react';

export function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-6 z-50 flex justify-center sm:inset-x-auto sm:right-8 sm:justify-end"
    >
      <div className="glass-panel-surface pointer-events-auto flex max-w-sm items-center gap-3 rounded-2xl border border-[#2A8796]/65 px-4 py-3 text-sm text-[#F8F0DB] shadow-[0_18px_45px_-12px_rgba(8,31,44,0.95),0_0_24px_-6px_rgba(42,135,150,0.55)]">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F77127]/20 text-[#F77127]">
          <CheckCircle2 className="h-4 w-4" />
        </span>

        <div className="min-w-0 flex-1">
          <p className="truncate font-medium text-white">{toast.title}</p>
          {toast.detail && (
            <p className="truncate font-mono text-xs text-[#F8F0DB]/75">{toast.detail}</p>
          )}
        </div>

        {onDismiss && (
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss notification"
            className="ml-1 cursor-pointer rounded-full p-1 text-[#F8F0DB]/50 transition-colors hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F77127]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
