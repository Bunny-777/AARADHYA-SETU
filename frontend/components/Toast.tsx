'use client';

import { useEffect } from 'react';
import { AlertCircle, Check, X } from 'lucide-react';

export interface ToastState {
  message: string;
  variant?: 'success' | 'error';
}

interface ToastProps {
  toast: ToastState | null;
  onDismiss: () => void;
  durationMs?: number;
}

export function Toast({ toast, onDismiss, durationMs = 4500 }: ToastProps) {
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      onDismiss();
    }, durationMs);
    return () => window.clearTimeout(timer);
  }, [toast, durationMs, onDismiss]);

  if (!toast) return null;

  const isError = toast.variant === 'error';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed top-3 inset-x-4 md:inset-x-auto md:top-6 md:right-8 z-50 bg-pure-white border rounded-lg px-3.5 py-2.5 md:px-4 md:py-3 shadow-[0_8px_24px_rgba(42,47,54,0.08)] flex items-center justify-between gap-3 transition-all duration-surface-enter ${
        isError ? 'border-error-border' : 'border-whatsapp-border'
      }`}
    >
      <div className="flex items-center gap-2.5 md:gap-3 min-w-0">
        <span
          className={`w-5 h-5 md:w-6 md:h-6 rounded-full flex items-center justify-center shrink-0 ${
            isError
              ? 'bg-error-bg text-error-text'
              : 'bg-whatsapp-tint text-whatsapp-green'
          }`}
        >
          {isError ? (
            <AlertCircle className="w-3.5 h-3.5" strokeWidth={2.25} aria-hidden="true" />
          ) : (
            <Check className="w-3.5 h-3.5" strokeWidth={2.25} aria-hidden="true" />
          )}
        </span>
        <span className="font-label text-label-md text-charcoal truncate md:whitespace-normal">
          {toast.message}
        </span>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="text-secondary-text hover:text-charcoal shrink-0 p-0.5 rounded-sm transition-colors duration-state-change"
      >
        <X className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
      </button>
    </div>
  );
}
