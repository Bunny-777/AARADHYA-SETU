'use client';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirm & Send',
  cancelLabel = 'Cancel',
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-40 bg-charcoal/30 flex items-center justify-center p-4 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !loading) {
          onCancel();
        }
      }}
    >
      <div className="bg-pure-white border border-card-border rounded-lg p-gutter-lg max-w-md w-full shadow-[0_12px_32px_rgba(42,47,54,0.12)] flex flex-col gap-5">
        <div>
          <h3 id="confirm-dialog-title" className="font-headline text-title-lg text-charcoal">
            {title}
          </h3>
          <p className="font-body text-body-md text-secondary-text mt-2">{description}</p>
        </div>
        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="px-4 py-2.5 rounded-md border border-card-border bg-pure-white hover:bg-saffron-tint font-label text-label-lg text-charcoal transition-colors duration-state-change disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className="px-5 py-2.5 rounded-md bg-saffron-btn hover:bg-saffron-btn-hover font-label text-label-lg text-pure-white transition-colors duration-state-change disabled:opacity-60"
          >
            {loading ? 'Updating…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
