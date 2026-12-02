'use client';

import { FormEvent, useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { ApiError, Booking, createBooking } from '@/lib/api';
import { PUJA_OPTIONS } from '@/lib/constants';

interface NewBookingModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (booking: Booking) => void;
}

interface FieldErrors {
  devoteeName?: string;
  phone?: string;
  pujaName?: string;
  pujaDate?: string;
  amount?: string;
  general?: string;
}

function getDefaultDateString(): string {
  const d = new Date();
  d.setDate(d.getDate() + 2);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function isValidIndianPhone(raw: string): boolean {
  const digits = raw.replace(/[\s\-()]/g, '');
  const stripped = digits.startsWith('+91')
    ? digits.slice(3)
    : digits.startsWith('91') && digits.length === 12
      ? digits.slice(2)
      : digits.startsWith('0') && digits.length === 11
        ? digits.slice(1)
        : digits;
  return /^[6-9]\d{9}$/.test(stripped);
}

export function NewBookingModal({ open, onClose, onCreated }: NewBookingModalProps) {
  const [devoteeName, setDevoteeName] = useState('');
  const [phone, setPhone] = useState('');
  const [pujaName, setPujaName] = useState<string>(PUJA_OPTIONS[0]);
  const [pujaDate, setPujaDate] = useState(getDefaultDateString);
  const [amount, setAmount] = useState('5100');
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrors({});
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, submitting, onClose]);

  if (!open) return null;

  function validate(): FieldErrors {
    const next: FieldErrors = {};
    if (devoteeName.trim().length < 2) {
      next.devoteeName = "Please enter the devotee's full name.";
    }
    if (!isValidIndianPhone(phone)) {
      next.phone = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (!pujaName.trim()) {
      next.pujaName = 'Please select a puja type.';
    }
    const parsedDate = new Date(pujaDate);
    if (!pujaDate || Number.isNaN(parsedDate.getTime())) {
      next.pujaDate = 'Select a valid puja date.';
    }
    const numAmount = Number(amount);
    if (!Number.isFinite(numAmount) || numAmount <= 0) {
      next.amount = 'Enter an amount greater than ₹0.';
    }
    return next;
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setErrors({});

    try {
      const booking = await createBooking({
        devoteeName: devoteeName.trim(),
        phone: phone.trim(),
        pujaName: pujaName.trim(),
        pujaDate,
        amount: Number(amount),
      });

      setDevoteeName('');
      setPhone('');
      setPujaName(PUJA_OPTIONS[0]);
      setPujaDate(getDefaultDateString());
      setAmount('5100');
      onCreated(booking);
    } catch (err) {
      if (err instanceof ApiError && err.details) {
        setErrors({
          devoteeName: err.details.devoteeName?.[0],
          phone: err.details.phone?.[0],
          pujaName: err.details.pujaName?.[0],
          pujaDate: err.details.pujaDate?.[0],
          amount: err.details.amount?.[0],
          general: err.message,
        });
      } else {
        setErrors({
          general: err instanceof Error ? err.message : 'Failed to create booking.',
        });
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-40 bg-charcoal/30 flex items-end md:items-center justify-center p-0 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) {
          onClose();
        }
      }}
    >
      <div className="bg-pure-white border-t md:border border-card-border rounded-t-lg md:rounded-lg w-full max-w-lg shadow-[0_-8px_24px_rgba(42,47,54,0.12)] md:shadow-[0_12px_32px_rgba(42,47,54,0.12)] overflow-hidden max-h-[92vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="px-4 py-4 md:px-gutter-lg md:py-5 border-b border-card-border flex items-center justify-between">
          <div>
            <h2 id="modal-title" className="font-headline text-title-lg text-charcoal">
              New Booking
            </h2>
            <p className="font-body text-body-sm text-secondary-text mt-0.5">
              Schedule a puja and notify the devotee via WhatsApp
            </p>
          </div>
          <button
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-md text-secondary-text hover:text-charcoal hover:bg-saffron-tint flex items-center justify-center transition-colors duration-state-change"
          >
            <X className="w-5 h-5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 md:p-gutter-lg flex flex-col gap-4 md:gap-5" noValidate>
          {errors.general && (
            <div
              role="alert"
              className="rounded-md bg-error-bg border border-error-border px-3.5 py-2.5 font-body text-body-sm text-error-text"
            >
              {errors.general}
            </div>
          )}

          {/* Devotee Name */}
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-charcoal">Devotee name</span>
            <input
              type="text"
              value={devoteeName}
              onChange={(e) => {
                setDevoteeName(e.target.value);
                if (errors.devoteeName) setErrors((prev) => ({ ...prev, devoteeName: undefined }));
              }}
              placeholder="e.g. Rahul Sharma"
              aria-invalid={Boolean(errors.devoteeName)}
              className={`w-full px-3.5 py-2.5 rounded-md bg-pure-white border text-body-md text-charcoal placeholder:text-muted-text focus:outline-none focus:ring-2 ${
                errors.devoteeName
                  ? 'border-error-text focus:ring-error-text/20'
                  : 'border-card-border focus:border-saffron focus:ring-saffron/20'
              }`}
            />
            {errors.devoteeName && (
              <span className="font-body text-body-sm text-error-text" role="alert">
                {errors.devoteeName}
              </span>
            )}
          </label>

          {/* Phone */}
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-charcoal">Phone</span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value);
                if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
              }}
              placeholder="+91 98201 44120"
              aria-invalid={Boolean(errors.phone)}
              className={`w-full px-3.5 py-2.5 rounded-md bg-pure-white border text-body-md text-charcoal placeholder:text-muted-text focus:outline-none focus:ring-2 ${
                errors.phone
                  ? 'border-error-text focus:ring-error-text/20'
                  : 'border-card-border focus:border-saffron focus:ring-saffron/20'
              }`}
            />
            {errors.phone && (
              <span className="font-body text-body-sm text-error-text" role="alert">
                {errors.phone}
              </span>
            )}
          </label>

          {/* Puja Dropdown */}
          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-charcoal">Puja</span>
            <select
              value={pujaName}
              onChange={(e) => {
                setPujaName(e.target.value);
                if (errors.pujaName) setErrors((prev) => ({ ...prev, pujaName: undefined }));
              }}
              className="w-full px-3.5 py-2.5 rounded-md bg-pure-white border border-card-border text-body-md text-charcoal focus:outline-none focus:border-saffron focus:ring-2 focus:ring-saffron/20"
            >
              <option value="">Select a puja</option>
              {PUJA_OPTIONS.map((puja) => (
                <option key={puja} value={puja}>
                  {puja}
                </option>
              ))}
            </select>
            {errors.pujaName && (
              <span className="font-body text-body-sm text-error-text" role="alert">
                {errors.pujaName}
              </span>
            )}
          </label>

          {/* Date + Amount Grid */}
          <div className="grid grid-cols-2 gap-3 md:gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-charcoal">Puja date</span>
              <input
                type="date"
                value={pujaDate}
                onChange={(e) => {
                  setPujaDate(e.target.value);
                  if (errors.pujaDate) setErrors((prev) => ({ ...prev, pujaDate: undefined }));
                }}
                className={`w-full px-3.5 py-2.5 rounded-md bg-pure-white border text-body-sm md:text-body-md text-charcoal tabular-nums focus:outline-none focus:ring-2 ${
                  errors.pujaDate
                    ? 'border-error-text focus:ring-error-text/20'
                    : 'border-card-border focus:border-saffron focus:ring-saffron/20'
                }`}
              />
              {errors.pujaDate && (
                <span className="font-body text-body-sm text-error-text" role="alert">
                  {errors.pujaDate}
                </span>
              )}
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-charcoal">Amount (₹)</span>
              <input
                type="number"
                min="1"
                value={amount}
                onChange={(e) => {
                  setAmount(e.target.value);
                  if (errors.amount) setErrors((prev) => ({ ...prev, amount: undefined }));
                }}
                placeholder="5100"
                className={`w-full px-3.5 py-2.5 rounded-md bg-pure-white border text-body-sm md:text-body-md text-charcoal tabular-nums focus:outline-none focus:ring-2 ${
                  errors.amount
                    ? 'border-error-text focus:ring-error-text/20'
                    : 'border-card-border focus:border-saffron focus:ring-saffron/20'
                }`}
              />
              {errors.amount ? (
                <span className="font-body text-body-sm text-error-text" role="alert">
                  {errors.amount}
                </span>
              ) : (
                <span className="hidden md:inline font-body text-body-sm text-secondary-text">
                  Suggested ₹1,100 – ₹11,000
                </span>
              )}
            </label>
          </div>

          {/* Footer Buttons */}
          <div className="pt-3 border-t border-card-border grid grid-cols-2 md:flex md:items-center md:justify-end gap-3">
            <button
              type="button"
              disabled={submitting}
              onClick={onClose}
              className="py-2.5 md:px-5 rounded-md border border-card-border bg-pure-white hover:bg-saffron-tint font-label text-label-lg text-charcoal transition-colors duration-state-change disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="py-2.5 md:px-5 rounded-md bg-saffron-btn hover:bg-saffron-btn-hover font-label text-label-lg text-pure-white transition-colors duration-state-change disabled:opacity-60"
            >
              {submitting ? 'Creating…' : 'Create booking'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
