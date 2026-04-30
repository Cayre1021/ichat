import React from 'react';
import { useTheme } from '../context/ThemeContext';
import { themes } from '../themes';
import './ThemePicker.css';

export default function ThemePicker() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="theme-picker">
      {themes.map(t => (
        <div
          key={t.id}
          className={`theme-card ${theme === t.id ? 'active' : ''}`}
          onClick={() => setTheme(t.id)}
        >
          <div className="theme-preview" style={{ background: t.colors.headerBg }} />
          <div className="theme-name">{t.name}</div>
        </div>
      ))}
    </div>
  );
}
