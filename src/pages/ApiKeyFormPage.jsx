import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import { IconBack } from '../utils/icons';
import './ApiKeyFormPage.css';

const PROVIDERS = [
  { id: 'deepseek', label: 'Deepseek', defaultModel: 'deepseek-chat', defaultUrl: 'https://api.deepseek.com' },
  { id: 'openai', label: 'OpenAI', defaultModel: 'gpt-4o', defaultUrl: 'https://api.openai.com/v1' },
  { id: 'anthropic', label: 'Anthropic', defaultModel: 'claude-sonnet-4-20250514', defaultUrl: 'https://api.anthropic.com/v1' },
  { id: 'custom', label: '其他', defaultModel: '', defaultUrl: '' },
];

export default function ApiKeyFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { apiKeys, addApiKey } = useSettings();
  const existing = id && id !== 'new' ? apiKeys.find(k => k.id === id) : null;

  const [provider, setProvider] = useState(existing?.provider || 'deepseek');
  const [apiKey, setApiKey] = useState(existing?.apiKey ? atob(existing.apiKey) : '');
  const [baseUrl, setBaseUrl] = useState(existing?.baseUrl || '');
  const [model, setModel] = useState(existing?.model || '');
  const [label, setLabel] = useState(existing?.label || '');

  const currentProvider = PROVIDERS.find(p => p.id === provider);

  const handleProviderChange = (pid) => {
    setProvider(pid);
    const p = PROVIDERS.find(pr => pr.id === pid);
    if (!existing) {
      setBaseUrl(p.defaultUrl);
      setModel(p.defaultModel);
    }
  };

  const handleSave = () => {
    if (!apiKey.trim()) return;
    const keyData = {
      id: existing?.id || crypto.randomUUID(),
      provider,
      apiKey: btoa(apiKey),
      baseUrl: baseUrl || currentProvider.defaultUrl,
      model: model || currentProvider.defaultModel,
      label: label || currentProvider.label,
      createdAt: existing?.createdAt || Date.now(),
    };
    addApiKey(keyData);
    navigate('/settings');
  };

  return (
    <div className="apikey-page">
      <div className="apikey-header">
        <button className="apikey-back" onClick={() => navigate('/settings')}><IconBack size={22} color="white" /></button>
        <span>配置 API</span>
      </div>
      <div className="apikey-body">
        <div className="apikey-section">
          <label className="apikey-label">API 提供商</label>
          <div className="provider-grid">
            {PROVIDERS.map(p => (
              <div key={p.id} className={`provider-card ${provider === p.id ? 'active' : ''}`} onClick={() => handleProviderChange(p.id)}>
                <div style={{width:28,height:28,borderRadius:14,margin:'0 auto 4px',background:p.id==='deepseek'?'linear-gradient(135deg,#6C5CE7,#a29bfe)':p.id==='openai'?'#000':p.id==='anthropic'?'#d4a574':'linear-gradient(135deg,#ff9500,#ffcc02)',display:'flex',alignItems:'center',justifyContent:'center',color:'white',fontSize:p.id==='custom'?16:14,fontWeight:'bold'}}>
                  {p.id === 'deepseek' ? <svg width="14" height="14" viewBox="0 0 24 24" fill="white"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg> : p.id === 'custom' ? '+' : p.label[0]}
                </div>
                <div style={{fontSize:11,fontWeight:provider===p.id?600:400,color:provider===p.id?'var(--tab-active)':'var(--secondary-text)'}}>{p.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="apikey-section">
          <label className="apikey-label">名称</label>
          <input className="apikey-input" value={label} onChange={e => setLabel(e.target.value)} placeholder={currentProvider?.label || ''} />
        </div>
        <div className="apikey-section">
          <label className="apikey-label">API Key</label>
          <input className="apikey-input" type="password" value={apiKey} onChange={e => setApiKey(e.target.value)} placeholder="sk-..." />
        </div>
        <div className="apikey-section">
          <label className="apikey-label">API 地址 / Base URL</label>
          <input className="apikey-input" value={baseUrl} onChange={e => setBaseUrl(e.target.value)} placeholder={currentProvider?.defaultUrl || 'https://...'} />
          <div className="apikey-hint">可修改，如需使用中转 API 或本地部署</div>
        </div>
        <div className="apikey-section">
          <label className="apikey-label">默认模型</label>
          <input className="apikey-input" value={model} onChange={e => setModel(e.target.value)} placeholder={currentProvider?.defaultModel || '输入模型名称'} />
          <div className="apikey-hint">可修改为其他模型</div>
        </div>

        <button className="apikey-test" onClick={() => alert('测试连接功能将在后续版本实现')}>测试连接</button>
        <button className="apikey-save" onClick={handleSave} disabled={!apiKey.trim()}>保存配置</button>
      </div>
    </div>
  );
}
