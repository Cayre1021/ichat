import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import { IconBack } from '../utils/icons';
import './CharacterEditPage.css';

export default function CharacterEditPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { apiKeys, characters, addCharacter } = useSettings();
  const existing = id ? characters.find(c => c.id === id) : null;

  const [name, setName] = useState(existing?.name || '');
  const [apiKeyId, setApiKeyId] = useState(existing?.apiKeyId || (apiKeys[0]?.id || ''));
  const [model, setModel] = useState(existing?.model || '');
  const [temperature, setTemperature] = useState(existing?.temperature ?? 0.7);
  const [multiModal, setMultiModal] = useState(existing?.multiModal || false);
  const [systemPrompt, setSystemPrompt] = useState(existing?.systemPrompt || '');
  const [styles, setStyles] = useState(existing?.style || []);

  const selectedKey = apiKeys.find(k => k.id === apiKeyId);

  useEffect(() => {
    if (!existing && selectedKey && !model) setModel(selectedKey.model);
  }, [selectedKey, model, existing]);

  const toggleStyle = (s) => {
    setStyles(prev => prev.includes(s) ? prev.filter(x => x !== s) : [...prev, s]);
  };

  const handleSave = () => {
    if (!name.trim()) return;
    const char = {
      id: existing?.id || crypto.randomUUID(),
      name: name.trim(),
      apiKeyId,
      model: model || selectedKey?.model || '',
      systemPrompt: systemPrompt.trim(),
      style: styles,
      temperature,
      multiModal,
      avatar: name.trim()[0],
      avatarColor: existing?.avatarColor || ['#6C5CE7','#1565c0','#7b1fa2','#2e7d32','#e65100','#c62828'][Math.floor(Math.random()*6)],
      avatarColor2: existing?.avatarColor2 || ['#a29bfe','#42a5f5','#ce93d8','#66bb6a','#ffb74d','#ef5350'][Math.floor(Math.random()*6)],
      createdAt: existing?.createdAt || Date.now(),
      updatedAt: Date.now(),
    };
    addCharacter(char);
    navigate('/characters');
  };

  return (
    <div className="char-edit-page">
      <div className="char-edit-header">
        <button className="char-edit-back" onClick={() => navigate('/characters')}><IconBack size={22} color="white" /></button>
        <span>{existing ? '编辑角色' : '创建角色'}</span>
        <button className="char-edit-save-btn" onClick={handleSave} disabled={!name.trim()}>保存</button>
      </div>
      <div className="char-edit-body">
        <div className="form-group">
          <label>角色名称</label>
          <input value={name} onChange={e => setName(e.target.value)} placeholder="输入角色名称" />
        </div>
        <div className="form-group">
          <label>API 提供商</label>
          <select value={apiKeyId} onChange={e => setApiKeyId(e.target.value)}>
            {apiKeys.length === 0 && <option value="">请先在设置中添加 API 密钥</option>}
            {apiKeys.map(k => <option key={k.id} value={k.id}>{k.label} ({k.model})</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>模型名称</label>
          <input value={model} onChange={e => setModel(e.target.value)} placeholder={selectedKey?.model || '输入模型名称'} />
        </div>
        <div className="form-group">
          <label>角色设定 (System Prompt)</label>
          <textarea value={systemPrompt} onChange={e => setSystemPrompt(e.target.value)} placeholder="输入你希望角色如何与你对话..." rows={4} style={{width:'100%',padding:'10px 12px',border:'0.5px solid var(--input-border)',borderRadius:10,fontSize:14,background:'var(--nav-bg)',color:'var(--primary-text)',outline:'none',resize:'vertical',fontFamily:'inherit'}} />
        </div>
        <div className="form-group">
          <label>对话风格</label>
          <div className="style-tags">
            {['友好','专业','幽默','简洁','热情','严谨'].map(s => (
              <div key={s} className={`style-tag ${styles.includes(s) ? 'active' : ''}`} onClick={() => toggleStyle(s)}>{s}</div>
            ))}
          </div>
        </div>
        <div className="form-group">
          <label>创造力 (Temperature: {temperature.toFixed(1)})</label>
          <input type="range" min="0" max="1" step="0.1" value={temperature} onChange={e => setTemperature(Number(e.target.value))} style={{width:'100%'}} />
          <div style={{display:'flex',justifyContent:'space-between',fontSize:11,color:'var(--secondary-text)',marginTop:2}}><span>精确</span><span>创意</span></div>
        </div>
        <div className="form-group">
          <label style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
            <span>多模态（图片理解）</span>
            <label className="toggle" style={{position:'relative',display:'inline-block',width:44,height:24}}>
              <input type="checkbox" checked={multiModal} onChange={e => setMultiModal(e.target.checked)} style={{opacity:0,width:0,height:0}} />
              <span className={`toggle-slider ${multiModal ? 'on' : ''}`} style={{position:'absolute',cursor:'pointer',top:0,left:0,right:0,bottom:0,background:multiModal?'var(--tab-active)':'#ccc',borderRadius:12,transition:'0.3s'}}>
                <span style={{position:'absolute',height:20,width:20,left:multiModal?22:2,bottom:2,background:'white',borderRadius:'50%',transition:'0.3s'}} />
              </span>
            </label>
          </label>
        </div>
      </div>
    </div>
  );
}
