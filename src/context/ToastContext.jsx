import React, { createContext, useContext, useState, useCallback, useRef, useEffect } from 'react';
import { IconCheck, IconError, IconWarning, IconInfo, IconClose } from '../utils/icons';

const ToastContext = createContext();

const ICONS = {
  error: <IconError size={16} color="white" />,
  warning: <IconWarning size={16} color="white" />,
  success: <IconCheck size={16} color="white" />,
  info: <IconInfo size={16} color="white" />,
};

function ToastItem({ toast, onRemove }) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setExiting(true), toast.duration || 3000);
    const removeTimer = setTimeout(() => onRemove(toast.id), (toast.duration || 3000) + 200);
    return () => { clearTimeout(timer); clearTimeout(removeTimer); };
  }, [toast, onRemove]);

  const handleClose = () => {
    setExiting(true);
    setTimeout(() => onRemove(toast.id), 200);
  };

  return (
    <div
      className={`toast-item toast-${toast.type} ${exiting ? 'toast-exit' : ''}`}
      onClick={handleClose}
    >
      <span className="toast-icon">{ICONS[toast.type] || ICONS.info}</span>
      <span className="toast-message">{toast.message}</span>
    </div>
  );
}

export function ToastProvider({ children, position = 'top' }) {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info', duration = 3000) => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type, duration }]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div className={`toast-container toast-container-${position}`}>
        {toasts.map(t => (
          <ToastItem key={t.id} toast={t} onRemove={removeToast} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
