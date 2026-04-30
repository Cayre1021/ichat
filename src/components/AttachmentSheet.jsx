import React, { useEffect } from 'react';
import './AttachmentSheet.css';

const ATTACH_OPTIONS = [
  { id: 'gallery', label: '相册', icon: '🖼' },
  { id: 'file', label: '文件', icon: '📁' },
  { id: 'camera', label: '相机', icon: '📷' },
  { id: 'location', label: '位置', icon: '📍' },
  { id: 'voice', label: '语音', icon: '🎤' },
];

export default function AttachmentSheet({ onSelect, onClose }) {
  useEffect(() => {
    const handler = (e) => { if (e.key === 'Escape') onClose?.(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  return (
    <div className="attach-overlay" onClick={onClose}>
      <div className="attach-panel" onClick={e => e.stopPropagation()}>
        <div className="attach-grid">
          {ATTACH_OPTIONS.map(opt => (
            <div key={opt.id} className="attach-item" onClick={() => onSelect?.(opt.id)}>
              <div className="attach-icon">{opt.icon}</div>
              <div className="attach-label">{opt.label}</div>
            </div>
          ))}
        </div>
        <button className="attach-cancel" onClick={onClose}>取消</button>
      </div>
    </div>
  );
}
