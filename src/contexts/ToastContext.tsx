import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface Toast {
  id: string;
  message: string;
  type: ToastType;
  action?: {
    label: string;
    onClick: () => void;
  };
}

interface ToastContextType {
  toast: (message: string, type?: ToastType, action?: { label: string; onClick: () => void }) => void;
  success: (message: string, action?: { label: string; onClick: () => void }) => void;
  error: (message: string) => void;
  info: (message: string) => void;
  warning: (message: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export const ToastProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    (message: string, type: ToastType = 'info', action?: { label: string; onClick: () => void }) => {
      const id = Math.random().toString(36).substring(2, 9);
      setToasts((prev) => [...prev, { id, message, type, action }]);
      setTimeout(() => removeToast(id), 4000);
    },
    [removeToast]
  );

  const success = useCallback(
    (message: string, action?: { label: string; onClick: () => void }) => toast(message, 'success', action),
    [toast]
  );

  const error = useCallback((message: string) => toast(message, 'error'), [toast]);
  const info = useCallback((message: string) => toast(message, 'info'), [toast]);
  const warning = useCallback((message: string) => toast(message, 'warning'), [toast]);

  return (
    <ToastContext.Provider value={{ toast, success, error, info, warning }}>
      {children}

      {/* Toast container */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-md w-full pointer-events-none">
        <AnimatePresence>
          {toasts.map((t) => {
            let Icon = Info;
            let iconColor = 'text-blue-400';
            
            if (t.type === 'success') {
              Icon = CheckCircle2;
              iconColor = 'text-[#FFD21F]'; // Gold success matching luxury
            } else if (t.type === 'error') {
              Icon = AlertCircle;
              iconColor = 'text-red-500';
            } else if (t.type === 'warning') {
              Icon = AlertTriangle;
              iconColor = 'text-amber-500';
            }

            return (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, y: 50, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
                className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3.5 rounded-xl border glass-panel text-sm shadow-2xl bg-bg-secondary/95 border-border-theme`}
                style={{ borderColor: t.type === 'success' ? 'var(--accent)' : undefined }}
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <Icon className={`w-5 h-5 flex-shrink-0 ${iconColor}`} />
                  <span className="text-text-theme-primary truncate">{t.message}</span>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  {t.action && (
                    <button
                      onClick={() => {
                        t.action?.onClick();
                        removeToast(t.id);
                      }}
                      className="px-2.5 py-1 text-xs font-semibold rounded bg-[#FFD21F] text-black hover:bg-[#FFD21F]/90 hover:scale-105 active:scale-95 transition-all"
                    >
                      {t.action.label}
                    </button>
                  )}
                  <button
                    onClick={() => removeToast(t.id)}
                    className="p-1 text-text-theme-secondary hover:text-text-theme-primary rounded-lg hover:bg-btn-sec-hover-bg transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
