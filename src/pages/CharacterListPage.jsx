import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import { IconAdd } from '../utils/icons';
import EmptyState from '../components/EmptyState';
import './CharacterListPage.css';

export default function CharacterListPage() {
  const navigate = useNavigate();
  const { characters } = useSettings();

  if (characters.length === 0) {
    return (
      <div className="char-list-page">
        <div className="char-list-header">
          <span>角色管理</span>
          <IconAdd size={20} color="white" style={{cursor:'pointer'}} onClick={() => navigate('/characters/new')} />
        </div>
        <EmptyState
          icon="people"
          title="还没有角色"
          description="创建你的第一个 AI 角色\n设定它的性格、模型和对话风格"
          cta="创建第一个角色"
          ctaColor="#7b1fa2"
          onCta={() => navigate('/characters/new')}
        />
      </div>
    );
  }

  return (
    <div className="char-list-page">
      <div className="char-list-header">
        <span>角色管理</span>
        <IconAdd size={20} color="white" style={{cursor:'pointer'}} onClick={() => navigate('/characters/new')} />
      </div>
      <div className="char-grid">
        {characters.map(char => (
          <div key={char.id} className="char-card" onClick={() => navigate(`/characters/${char.id}`)}>
            <div className="char-card-bg" style={{background: `linear-gradient(135deg, ${char.avatarColor || '#6C5CE7'}, ${char.avatarColor2 || '#a29bfe'})`}} />
            <div className="char-card-avatar" style={{background: `linear-gradient(135deg, ${char.avatarColor || '#6C5CE7'}, ${char.avatarColor2 || '#a29bfe'})`}}>
              {char.avatar || (char.name ? char.name[0] : '?')}
            </div>
            <div className="char-card-name">{char.name}</div>
            <div className="char-card-model">{char.model || '未知模型'}</div>
          </div>
        ))}
        <div className="char-card char-card-add" onClick={() => navigate('/characters/new')}>
          <div style={{fontSize:36,color:'var(--secondary-text)',marginBottom:8}}>+</div>
          <div style={{fontSize:13,color:'var(--secondary-text)'}}>创建新角色</div>
        </div>
      </div>
    </div>
  );
}
