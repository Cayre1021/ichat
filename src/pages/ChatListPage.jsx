import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import EmptyState from '../components/EmptyState';
import { extractTextPreview } from '../utils/markdown';
import './ChatListPage.css';

function formatTime(ts) {
  const diff = Date.now() - ts;
  if (diff < 60000) return '刚刚';
  if (diff < 3600000) return Math.floor(diff / 60000) + '分钟前';
  if (diff < 86400000) return Math.floor(diff / 3600000) + '小时前';
  const d = new Date(ts);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

export default function ChatListPage() {
  const navigate = useNavigate();
  const { sessions } = useSettings();

  const sorted = [...sessions].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

  if (sorted.length === 0) {
    return (
      <div className="chatlist-page">
        <div className="chatlist-header">
          <span>Ichat</span>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" style={{cursor:'pointer'}} onClick={() => navigate('/characters')}>
            <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
          </svg>
        </div>
        <EmptyState
          icon="chat"
          title="还没有聊天记录"
          description="先去「角色」页面创建一个 AI 角色\n然后就可以开始对话了"
          cta="去创建角色"
          ctaColor="var(--header-bg)"
          onCta={() => navigate('/characters')}
        />
      </div>
    );
  }

  return (
    <div className="chatlist-page">
      <div className="chatlist-header">
        <span>Ichat</span>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="white" style={{cursor:'pointer'}} onClick={() => navigate('/characters')}>
          <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z"/>
        </svg>
      </div>
      <div className="chatlist-body">
        {sorted.map(session => (
          <div
            key={session.id}
            className="chatlist-item"
            onClick={() => navigate(`/chat/${session.id}`)}
          >
            <div
              className="chatlist-avatar"
              style={{ background: `linear-gradient(135deg, ${session.avatarColor || '#6C5CE7'}, ${session.avatarColor2 || '#a29bfe'})` }}
            >
              {session.avatar || session.characterName?.[0] || '?'}
            </div>
            <div className="chatlist-info">
              <div className="chatlist-top">
                <span className="chatlist-name">{session.characterName || '未知角色'}</span>
                <span className="chatlist-time">{session.updatedAt ? formatTime(session.updatedAt) : ''}</span>
              </div>
              <div className="chatlist-preview">{extractTextPreview(session.lastMessage || '点击开始对话', 40)}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
