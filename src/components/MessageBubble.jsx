import React, { useRef, useEffect } from 'react';
import { renderMarkdown } from '../utils/markdown';
import QuotePreview from './QuotePreview';
import './MessageBubble.css';

export default function MessageBubble({ message, onLongPress }) {
  const ref = useRef(null);
  const isUser = message.role === 'user';

  useEffect(() => {
    if (message.flash && ref.current) {
      ref.current.classList.add('flash-highlight');
    }
  }, [message.flash]);

  const handleContext = (e) => {
    e.preventDefault();
    onLongPress?.(message);
  };

  return (
    <div
      ref={ref}
      className={`message-bubble ${isUser ? 'message-user' : 'message-ai'} ${message.deleting ? 'shredding' : ''}`}
      onContextMenu={handleContext}
    >
      {message.quote && (
        <QuotePreview content={message.quote.content} sender={message.quote.role === 'user' ? '你' : 'AI'} />
      )}
      <div className="message-content" dangerouslySetInnerHTML={{ __html: renderMarkdown(message.content) }} />
      {message.edited && <span className="message-edited">已编辑</span>}
    </div>
  );
}
