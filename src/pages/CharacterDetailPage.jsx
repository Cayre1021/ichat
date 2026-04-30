import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import { IconBack } from '../utils/icons';

export default function CharacterDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { characters, apiKeys, addSession, removeCharacter } = useSettings();
  const char = characters.find(c => c.id === id);
  const apiKey = apiKeys.find(k => k.id === char?.apiKeyId);

  if (!char) {
    return (
      <div style={{flex:1,display:'flex',alignItems:'center',justifyContent:'center',background:'var(--chat-bg)',color:'var(--secondary-text)',fontSize:16}}>
        角色未找到
      </div>
    );
  }

  const handleStartChat = () => {
    const session = {
      id: crypto.randomUUID(),
      characterId: char.id,
      characterName: char.name,
      characterAvatar: char.avatar || char.name[0],
      avatarColor: char.avatarColor || '#6C5CE7',
      avatarColor2: char.avatarColor2 || '#a29bfe',
      lastMessage: '',
      updatedAt: Date.now(),
      createdAt: Date.now(),
    };
    addSession(session);
    navigate(`/chat/${session.id}`);
  };

  const handleDelete = () => {
    if (window.confirm(`确定删除角色"${char.name}"？`)) {
      removeCharacter(char.id);
      navigate('/characters');
    }
  };

  return (
    <div style={{flex:1,display:'flex',flexDirection:'column',background:'var(--chat-bg)',minHeight:0}}>
      <div style={{background:'var(--header-bg)',color:'var(--header-text)',padding:'8px 12px',display:'flex',alignItems:'center',gap:10,fontSize:18,fontWeight:600}}>
        <button onClick={() => navigate('/characters')} style={{background:'none',border:'none',cursor:'pointer',display:'flex',padding:4}}>
          <IconBack size={22} color="white" />
        </button>
        <span>角色详情</span>
      </div>
      <div style={{flex:1,overflowY:'auto',padding:'24px 16px',minHeight:0}}>
        <div style={{display:'flex',flexDirection:'column',alignItems:'center',marginBottom:24}}>
          <div style={{width:80,height:80,borderRadius:'50%',background:`linear-gradient(135deg,${char.avatarColor||'#6C5CE7'},${char.avatarColor2||'#a29bfe'})`,display:'flex',alignItems:'center',justifyContent:'center',color:'white',fontWeight:700,fontSize:32,marginBottom:12}}>
            {char.avatar || char.name[0]}
          </div>
          <div style={{fontSize:20,fontWeight:600,color:'var(--primary-text)'}}>{char.name}</div>
          <div style={{fontSize:13,color:'var(--secondary-text)',marginTop:4}}>{char.model}</div>
        </div>
        <div style={{background:'var(--nav-bg)',borderRadius:12,padding:16,marginBottom:16}}>
          <div style={{marginBottom:12}}>
            <div style={{fontSize:12,color:'var(--secondary-text)',marginBottom:2}}>API 提供商</div>
            <div style={{fontSize:14,color:'var(--primary-text)',fontWeight:500}}>{apiKey?.label || '未配置'}</div>
          </div>
          {char.style && char.style.length > 0 && (
            <div style={{marginBottom:12}}>
              <div style={{fontSize:12,color:'var(--secondary-text)',marginBottom:2}}>风格</div>
              <div style={{display:'flex',gap:4}}>
                {char.style.map(s => <span key={s} style={{padding:'3px 10px',borderRadius:12,fontSize:12,background:'var(--chat-bg)',color:'var(--secondary-text)'}}>{s}</span>)}
              </div>
            </div>
          )}
          <div style={{marginBottom:12}}>
            <div style={{fontSize:12,color:'var(--secondary-text)',marginBottom:2}}>创造力</div>
            <div style={{fontSize:14,color:'var(--primary-text)'}}>{char.temperature?.toFixed(1) ?? 0.7}</div>
          </div>
          <div>
            <div style={{fontSize:12,color:'var(--secondary-text)',marginBottom:2}}>多模态</div>
            <div style={{fontSize:14,color:'var(--primary-text)'}}>{char.multiModal ? '开启' : '关闭'}</div>
          </div>
        </div>
        {char.systemPrompt && (
          <div style={{background:'var(--nav-bg)',borderRadius:12,padding:16,marginBottom:16}}>
            <div style={{fontSize:12,color:'var(--secondary-text)',marginBottom:4}}>角色设定</div>
            <div style={{fontSize:14,color:'var(--primary-text)',lineHeight:1.6,whiteSpace:'pre-wrap'}}>{char.systemPrompt}</div>
          </div>
        )}
        <div onClick={handleStartChat} style={{textAlign:'center',padding:12,marginBottom:10,background:'var(--tab-active)',color:'white',borderRadius:10,fontWeight:600,fontSize:15,cursor:'pointer'}}>开始对话</div>
        <div style={{display:'flex',gap:10}}>
          <div onClick={() => navigate(`/characters/${char.id}/edit`)} style={{flex:1,textAlign:'center',padding:12,background:'var(--header-bg)',color:'white',borderRadius:10,fontWeight:500,fontSize:14,cursor:'pointer'}}>编辑角色</div>
          <div onClick={handleDelete} style={{flex:1,textAlign:'center',padding:12,background:'#e53935',color:'white',borderRadius:10,fontWeight:500,fontSize:14,cursor:'pointer'}}>删除角色</div>
        </div>
      </div>
    </div>
  );
}
