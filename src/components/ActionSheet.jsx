import React, { useEffect } from 'react';
import './ActionSheet.css';

export default function ActionSheet({ options, onSelect, onClose }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose?.(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div className="action-sheet-overlay" onClick={onClose}>
      <div className="action-sheet-panel" onClick={e => e.stopPropagation()}>
        {options.map((opt, i) => (
          <button
            key={i}
            className={`action-sheet-item ${opt.danger ? 'action-sheet-item-danger' : ''}`}
            onClick={() => onSelect?.(opt.value)}
          >
            {opt.icon && <span className="action-sheet-icon">{opt.icon}</span>}
            <span>{opt.label}</span>
          </button>
        ))}
        <div style={{ height: 8 }} />
        <button className="action-sheet-cancel" onClick={onClose}>取消</button>
      </div>
    </div>
  );
}
