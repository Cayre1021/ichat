import React from 'react';
import { IconClose } from '../utils/icons';
import { extractTextPreview } from '../utils/markdown';

export default function QuoteReplyBar({ message, onClose }) {
  if (!message) return null;

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 8,
      padding: '6px 12px', background: 'var(--quote-bg)',
      borderTop: '0.5px solid var(--nav-border)',
    }}>
      <div style={{ width: 3, height: 28, borderRadius: 2, background: 'var(--quote-bar)', flexShrink: 0 }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--quote-bar)', marginBottom: 1 }}>
          {message.role === 'user' ? '你' : 'AI'}
        </div>
        <div style={{ fontSize: 12, color: 'var(--secondary-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {extractTextPreview(message.content, 60)}
        </div>
      </div>
      <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', padding: 4 }}>
        <IconClose size={16} />
      </button>
    </div>
  );
}
