import React, { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertTriangle, Info, XCircle, X } from 'lucide-react';

const ToastContext = createContext(null);

const TONE_STYLES = {
  success: {
    bg: 'bg-success-bg',
    border: 'border-[var(--color-success-border)]',
    text: 'text-success',
    Icon: CheckCircle2,
  },
  warning: {
    bg: 'bg-warning-bg',
    border: 'border-[var(--color-warning-border)]',
    text: 'text-warning',
    Icon: AlertTriangle,
  },
  error: {
    bg: 'bg-danger-bg',
    border: 'border-[var(--color-danger-border)]',
    text: 'text-danger',
    Icon: XCircle,
  },
  info: {
    bg: 'bg-info-bg',
    border: 'border-[var(--color-info-border)]',
    text: 'text-info',
    Icon: Info,
  },
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      window.setTimeout(() => dismiss(id), 4500);
    },
    [dismiss],
  );

  return (
    <ToastContext.Provider value={{ pushToast }}>
      {children}
      <div
        aria-live="polite"
        aria-label="Notifications"
        className="fixed bottom-20 md:bottom-6 right-4 z-50 flex flex-col gap-2 w-[min(360px,calc(100vw-2rem))]"
      >
        {toasts.map((toast) => {
          const style = TONE_STYLES[toast.tone];
          const Icon = style.Icon;
          return (
            <div
              key={toast.id}
              role="status"
              className={`flex items-start gap-3 p-3.5 rounded-card border shadow-elevated ${style.bg} ${style.border}`}
            >
              <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${style.text}`} aria-hidden="true" />
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-semibold ${style.text}`}>{toast.title}</p>
                {toast.description ? (
                  <p className="text-xs text-ink mt-0.5">{toast.description}</p>
                ) : null}
              </div>
              <button
                type="button"
                onClick={() => dismiss(toast.id)}
                aria-label="Dismiss notification"
                className="p-1 rounded-badge text-ink-muted hover:text-ink"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside ToastProvider');
  return ctx;
}
