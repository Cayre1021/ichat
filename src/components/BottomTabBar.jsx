import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { IconChat, IconPeople, IconSettings } from '../utils/icons';
import './BottomTabBar.css';

const tabs = [
  { path: '/', icon: IconChat, label: '聊天' },
  { path: '/characters', icon: IconPeople, label: '角色' },
  { path: '/settings', icon: IconSettings, label: '设置' },
];

export default function BottomTabBar() {
  const location = useLocation();
  const navigate = useNavigate();

  const hidePaths = ['/chat/', '/characters/new', '/characters/', '/settings/api-key/'];
  const shouldHide = hidePaths.some(p => location.pathname.startsWith(p));

  if (shouldHide) return null;

  return (
    <div className="bottom-tab-bar">
      {tabs.map(tab => (
        <button
          key={tab.path}
          className={`tab-item ${location.pathname === tab.path ? 'active' : ''}`}
          onClick={() => navigate(tab.path)}
        >
          <tab.icon size={24} />
          <span>{tab.label}</span>
        </button>
      ))}
    </div>
  );
}
