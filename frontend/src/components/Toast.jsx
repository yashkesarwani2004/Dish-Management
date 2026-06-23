import React, { useEffect } from 'react';
import { X, CheckCircle, AlertCircle, Info, BellRing } from 'lucide-react';

/**
 * Single Toast Notification card
 */
function ToastItem({ toast, onClose }) {
  const { id, message, type, duration = 4000 } = toast;

  // Auto-dismiss setup
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(id);
    }, duration);
    return () => clearTimeout(timer);
  }, [id, duration, onClose]);

  // Icons corresponding to types
  const getIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-5 w-5 text-emerald-400" />;
      case 'error':
        return <AlertCircle className="h-5 w-5 text-rose-400" />;
      case 'realtime':
        return <BellRing className="h-5 w-5 text-indigo-400 animate-bounce" />;
      default:
        return <Info className="h-5 w-5 text-blue-400" />;
    }
  };

  const borderClass = () => {
    switch (type) {
      case 'success':
        return 'border-emerald-500/20 bg-emerald-950/40 text-emerald-100';
      case 'error':
        return 'border-rose-500/20 bg-rose-950/40 text-rose-100';
      case 'realtime':
        return 'border-indigo-500/30 bg-indigo-950/50 text-indigo-100 ring-1 ring-indigo-500/30';
      default:
        return 'border-blue-500/20 bg-blue-950/40 text-blue-100';
    }
  };

  return (
    <div
      role="alert"
      className={`flex items-start gap-3 p-4 rounded-xl border glass-panel shadow-2xl min-w-[280px] max-w-sm animate-slide-up ${borderClass()}`}
    >
      <div className="flex-shrink-0 mt-0.5">{getIcon()}</div>
      <div className="flex-grow">
        <p className="text-xs font-semibold tracking-wide uppercase text-white/50 mb-0.5">
          {type === 'realtime' ? 'Sync Stream' : type}
        </p>
        <p className="text-sm font-medium leading-relaxed">{message}</p>
      </div>
      <button
        onClick={() => onClose(id)}
        className="flex-shrink-0 hover:bg-white/5 p-1 rounded-lg text-white/60 hover:text-white transition-colors duration-150"
      >
        <X className="h-4 w-4" />
      </button>
    </div>
  );
}

/**
 * Toast Container displaying list of stacked floating notifications.
 */
export default function ToastContainer({ toasts, onClose }) {
  if (toasts.length === 0) return null;

  return (
    <div 
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 pointer-events-auto"
      style={{ minWidth: '320px' }}
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onClose={onClose} />
      ))}
    </div>
  );
}
