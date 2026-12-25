import { CheckCircle2 } from 'lucide-react';

interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  if (!message) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[72px] md:bottom-6 right-4 sm:right-6 z-[85] max-w-[calc(100vw-2rem)] sm:max-w-sm px-4 py-2.5 rounded-xl bg-navy-900 text-white text-xs sm:text-sm font-semibold shadow-xl border border-gold-500/40 flex items-center gap-2 pointer-events-none"
    >
      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
      <span className="truncate">{message}</span>
    </div>
  );
}
