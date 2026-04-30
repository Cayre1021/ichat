import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import ThemePicker from '../components/ThemePicker';
import './SettingsPage.css';

export default function SettingsPage() {
  const navigate = useNavigate();
  const { apiKeys, characters } = useSettings();

  const providerIcon = (provider) => {
    const style = {width:28,height:28,borderRadius:14,display:'flex',alignItems:'center',justifyContent:'center'};
    switch(provider) {
      case 'deepseek': return <div style={{...style,background:'linear-gradient(135deg,#6C5CE7,#a29bfe)'}}><svg width="14" height="14" viewBox="0 0 24 24" fill="white"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg></div>;
      case 'openai': return <div style={{...style,background:'#000',color:'white',fontSize:14,fontWeight:'bold'}}>O</div>;
      case 'anthropic': return <div style={{...style,background:'#d4a574',color:'white',fontSize:14,fontWeight:'bold'}}>A</div>;
      default: return <div style={{...style,background:'linear-gradient(135deg,#ff9500,#ffcc02)',color:'white',fontSize:16}}>+</div>;
    }
  };

  return (
    <div className="settings-page">
      <div className="settings-header">设置</div>

      <div className="settings-section">
        <div className="settings-section-title">API 密钥</div>
        <div className="settings-card">
          {apiKeys.length === 0 ? (
            <div style={{padding:20,textAlign:'center',color:'var(--secondary-text)',fontSize:13}}>暂无 API 密钥，点击下方添加</div>
          ) : (
            apiKeys.map(k => (
              <div key={k.id} className="settings-item" onClick={() => navigate(`/settings/api-key/${k.id}`)}>
                {providerIcon(k.provider)}
                <div>
                  <div style={{fontWeight:500}}>{k.label}</div>
                  <div style={{fontSize:12,color:'var(--secondary-text)'}}>{k.apiKey?.slice(0,8)}••••{k.apiKey?.slice(-4)}</div>
                </div>
                <div className="settings-item-value">{k.model}</div>
              </div>
            ))
          )}
          <div className="settings-item" onClick={() => navigate('/settings/api-key/new')}>
            <span style={{fontSize:22,color:'var(--tab-active)'}}>+</span>
            <span style={{color:'var(--tab-active)',fontWeight:500}}>添加 API 密钥</span>
          </div>
        </div>
      </div>

      <div className="settings-section">
        <div className="settings-section-title">外观</div>
        <div className="settings-card" style={{padding:12}}>
          <ThemePicker />
        </div>
      </div>

      <div className="settings-section">
        <div className="settings-section-title">数据</div>
        <div className="settings-card">
          <div className="settings-item">
            <span>聊天记录</span>
            <span className="settings-item-value">本地存储 · {characters.length} 个角色</span>
          </div>
          <div className="settings-item settings-item-danger" onClick={() => {
            if (window.confirm('确定清除所有数据？此操作不可撤销！')) {
              localStorage.clear();
              window.location.reload();
            }
          }}>
            <span>清除全部数据</span>
          </div>
        </div>
      </div>

      <div className="settings-section">
        <div className="settings-section-title">关于</div>
        <div className="settings-card">
          <div className="settings-item" style={{cursor:'default'}}>
            <span>Ichat</span>
            <span className="settings-item-value">v1.0.0</span>
          </div>
        </div>
      </div>

      <div style={{height:20}} />
    </div>
  );
}
