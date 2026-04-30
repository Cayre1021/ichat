import React from 'react';
import { extractTextPreview } from '../utils/markdown';

export default function QuotePreview({ content, sender }) {
  return (
    <div style={{
      borderLeft: '3px solid var(--quote-bar)', paddingLeft: 8,
      marginBottom: 4, fontSize: 12, opacity: 0.8, color: 'inherit',
    }}>
      <div style={{ fontWeight: 600, fontSize: 11, marginBottom: 2 }}>{sender}</div>
      <div style={{ wordBreak: 'break-word' }}>{extractTextPreview(content, 100)}</div>
    </div>
  );
}
