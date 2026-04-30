import React, { useState, useRef, useEffect } from 'react';
import { IconAttach, IconSend } from '../utils/icons';
import './MessageInput.css';

export default function MessageInput({ onSend, editMessage, onCancelEdit, onAttachment }) {
  const [text, setText] = useState('');
  const textareaRef = useRef(null);

  useEffect(() => {
    if (editMessage) {
      setText(editMessage.content);
      textareaRef.current?.focus();
    }
  }, [editMessage]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 120) + 'px';
    }
  }, [text]);

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed) return;
    onSend(trimmed, editMessage);
    setText('');
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="message-input-bar">
      <button className="input-btn" onClick={() => onAttachment?.()} type="button">
        <IconAttach size={22} />
      </button>
      <div className="input-wrapper">
        {editMessage && (
          <div className="edit-notice">
            编辑消息
            <button onClick={() => { setText(''); onCancelEdit?.(); }} type="button">取消</button>
          </div>
        )}
        <textarea
          ref={textareaRef}
          className="input-textarea"
          value={text}
          onChange={e => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="输入消息..."
          rows={1}
        />
      </div>
      <button className="input-btn send-btn" onClick={handleSend} disabled={!text.trim()} type="button">
        <IconSend size={18} />
      </button>
    </div>
  );
}
