import React, { useRef, useEffect } from 'react';
import { IconSearch, IconClose } from '../utils/icons';
import './SearchBar.css';

export default function SearchBar({ value, onChange, results, currentIndex, onPrev, onNext, onClose }) {
  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <div className="search-bar">
      <IconSearch size={16} color="var(--secondary-text)" />
      <input
        ref={inputRef}
        className="search-input"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder="搜索消息..."
      />
      {value && (
        <>
          <span className="search-count">
            {results > 0 ? `${currentIndex + 1}/${results}` : '0/0'}
          </span>
          {results > 1 && (
            <>
              <button className="search-nav" onClick={onPrev} type="button">&#9650;</button>
              <button className="search-nav" onClick={onNext} type="button">&#9660;</button>
            </>
          )}
          <button className="search-close" onClick={onClose} type="button">
            <IconClose size={16} />
          </button>
        </>
      )}
    </div>
  );
}
