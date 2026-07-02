import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

const iconFor = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

export default function ToastStack({ toasts, onDismiss }) {
  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((t) => {
        const Icon = iconFor[t.variant] || Info;
        return (
          <div key={t.id} className={`toast toast--${t.variant}`}>
            <Icon size={18} className="toast__icon" />
            <span className="toast__message">{t.message}</span>
            <button
              type="button"
              className="toast__close"
              onClick={() => onDismiss(t.id)}
              aria-label="Dismiss notification"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
