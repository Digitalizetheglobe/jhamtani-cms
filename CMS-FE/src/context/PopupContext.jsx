import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  FaCheckCircle,
  FaExclamationTriangle,
  FaInfoCircle,
  FaLink,
  FaTimes,
  FaTimesCircle,
  FaTrashAlt,
} from 'react-icons/fa';

const PopupContext = createContext(null);

const inferAlertVariant = (message = '') => {
  const lower = String(message).toLowerCase();
  if (
    lower.includes('error') ||
    lower.includes('failed') ||
    lower.includes('invalid') ||
    lower.includes('must be') ||
    lower.includes('please select') ||
    lower.includes('please enter') ||
    lower.includes('please choose')
  ) {
    return 'error';
  }
  if (lower.includes('success') || lower.includes('deleted') || lower.includes('updated') || lower.includes('uploaded') || lower.includes('added')) {
    return 'success';
  }
  return 'info';
};

const normalizeOptions = (input, defaults = {}) => {
  if (typeof input === 'string') {
    return { ...defaults, message: input };
  }
  return { ...defaults, ...(input || {}) };
};

const VARIANT_META = {
  danger: {
    icon: FaTrashAlt,
    badgeBg: 'bg-[#fef2f2] text-[#dc2626] border-[#fecaca]',
    defaultTitle: 'Confirm action',
  },
  warning: {
    icon: FaExclamationTriangle,
    badgeBg: 'bg-amber-50 text-amber-600 border-amber-200',
    defaultTitle: 'Please confirm',
  },
  error: {
    icon: FaTimesCircle,
    badgeBg: 'bg-[#fef2f2] text-[#dc2626] border-[#fecaca]',
    defaultTitle: 'Notice',
  },
  success: {
    icon: FaCheckCircle,
    badgeBg: 'bg-emerald-50 text-emerald-600 border-emerald-200',
    defaultTitle: 'Success',
  },
  info: {
    icon: FaInfoCircle,
    badgeBg: 'bg-[#C5A880]/15 text-[#A0725B] border-[#C5A880]/40',
    defaultTitle: 'Information',
  },
  prompt: {
    icon: FaLink,
    badgeBg: 'bg-[#C5A880]/15 text-[#A0725B] border-[#C5A880]/40',
    defaultTitle: 'Enter value',
  },
};

export const PopupProvider = ({ children }) => {
  const [queue, setQueue] = useState([]);
  const [promptValue, setPromptValue] = useState('');
  const inputRef = useRef(null);
  const active = queue[0] || null;

  const enqueue = useCallback((item) => {
    return new Promise((resolve) => {
      setQueue((prev) => [...prev, { ...item, resolve }]);
    });
  }, []);

  const showConfirm = useCallback(
    (input) => {
      const opts = normalizeOptions(input, {
        title: 'Confirm deletion',
        message: 'Are you sure you want to continue?',
        confirmText: 'Delete',
        cancelText: 'Cancel',
        variant: 'danger',
      });
      return enqueue({ kind: 'confirm', ...opts });
    },
    [enqueue]
  );

  const showAlert = useCallback(
    (input) => {
      const opts = normalizeOptions(input, {
        buttonText: 'OK',
      });
      const variant = opts.variant || inferAlertVariant(opts.message);
      const title = opts.title || VARIANT_META[variant]?.defaultTitle || 'Notice';
      return enqueue({ kind: 'alert', ...opts, variant, title });
    },
    [enqueue]
  );

  const showPrompt = useCallback(
    (input) => {
      const opts = normalizeOptions(input, {
        title: 'Enter value',
        message: '',
        placeholder: '',
        defaultValue: '',
        confirmText: 'Submit',
        cancelText: 'Cancel',
        variant: 'prompt',
      });
      return enqueue({ kind: 'prompt', ...opts });
    },
    [enqueue]
  );

  useEffect(() => {
    if (active?.kind === 'prompt') {
      setPromptValue(active.defaultValue || '');
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 20);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [active]);

  const closeCurrent = useCallback((result) => {
    setQueue((prev) => {
      const [head, ...rest] = prev;
      if (head?.resolve) {
        head.resolve(result);
      }
      return rest;
    });
  }, []);

  useEffect(() => {
    if (!active) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (active.kind === 'confirm') closeCurrent(false);
        else if (active.kind === 'prompt') closeCurrent(null);
        else closeCurrent(undefined);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [active, closeCurrent]);

  const meta = active ? VARIANT_META[active.variant] || VARIANT_META.info : null;
  const Icon = meta?.icon || FaInfoCircle;

  return (
    <PopupContext.Provider value={{ showConfirm, showAlert, showPrompt }}>
      {children}
      {active && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#191f26]/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cms-popup-title"
          onClick={() => {
            if (active.kind === 'confirm') closeCurrent(false);
            else if (active.kind === 'prompt') closeCurrent(null);
            else closeCurrent(undefined);
          }}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white border border-[#C5A880]/25 shadow-2xl overflow-hidden transition-all"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 px-6 pt-6 pb-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className={`w-11 h-11 rounded-xl border flex items-center justify-center flex-shrink-0 ${meta.badgeBg}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3
                    id="cms-popup-title"
                    className="font-display text-2xl font-semibold text-[#191f26] leading-tight"
                  >
                    {active.title}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (active.kind === 'confirm') closeCurrent(false);
                  else if (active.kind === 'prompt') closeCurrent(null);
                  else closeCurrent(undefined);
                }}
                aria-label="Close popup"
                className="p-1.5 rounded-lg text-[#5B584C] hover:text-[#191f26] hover:bg-[#f5f3ef] transition-colors"
              >
                <FaTimes className="w-4 h-4" />
              </button>
            </div>

            <div className="px-6 pb-6">
              {active.message && (
                <p className="text-sm text-[#5B584C] leading-relaxed break-words">
                  {active.message}
                </p>
              )}

              {active.kind === 'prompt' ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    closeCurrent(promptValue.trim() ? promptValue.trim() : null);
                  }}
                  className="mt-4 space-y-5"
                >
                  <input
                    ref={inputRef}
                    type="text"
                    value={promptValue}
                    onChange={(e) => setPromptValue(e.target.value)}
                    placeholder={active.placeholder || ''}
                    className="cms-input"
                  />
                  <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-[#C5A880]/20">
                    <button
                      type="button"
                      onClick={() => closeCurrent(null)}
                      className="cms-btn-outline !px-5"
                    >
                      {active.cancelText || 'Cancel'}
                    </button>
                    <button type="submit" className="cms-btn-primary !px-5">
                      {active.confirmText || 'Submit'}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="mt-6 pt-4 border-t border-[#C5A880]/20 flex items-center justify-end gap-2.5">
                  {active.kind === 'confirm' && (
                    <button
                      type="button"
                      onClick={() => closeCurrent(false)}
                      className="cms-btn-outline !px-5"
                    >
                      {active.cancelText || 'Cancel'}
                    </button>
                  )}
                  <button
                    type="button"
                    autoFocus
                    onClick={() =>
                      closeCurrent(active.kind === 'confirm' ? true : undefined)
                    }
                    className={
                      active.variant === 'danger'
                        ? 'inline-flex items-center justify-center rounded-full bg-[#dc2626] hover:bg-[#b91c1c] text-white font-bold text-[0.7rem] tracking-[0.14em] uppercase px-5 py-3 transition-colors cursor-pointer'
                        : 'cms-btn-primary !px-5'
                    }
                  >
                    {active.kind === 'confirm'
                      ? active.confirmText || 'Confirm'
                      : active.buttonText || 'OK'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </PopupContext.Provider>
  );
};

export const usePopup = () => {
  const ctx = useContext(PopupContext);
  if (!ctx) {
    throw new Error('usePopup must be used within a PopupProvider');
  }
  return ctx;
};

export default PopupProvider;
