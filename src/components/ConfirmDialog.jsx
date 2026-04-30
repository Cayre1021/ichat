import React, { useEffect } from 'react';
import './ConfirmDialog.css';

export default function ConfirmDialog({ title, message, confirmText, cancelText, destructive, onConfirm, onCancel }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onCancel?.(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onCancel]);

  return (
    <div className="confirm-overlay" onClick={onCancel}>
      <div className="confirm-dialog" onClick={e => e.stopPropagation()}>
        <div className="confirm-title">{title}</div>
        <div className="confirm-message">{message}</div>
        <div className="confirm-actions">
          <button className="confirm-btn confirm-cancel" onClick={onCancel}>
            {cancelText || '取消'}
          </button>
          <button className={`confirm-btn ${destructive ? 'confirm-destructive' : 'confirm-primary'}`} onClick={onConfirm}>
            {confirmText || '确定'}
          </button>
        </div>
      </div>
    </div>
  );
}
