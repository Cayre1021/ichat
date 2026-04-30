import React from 'react';
import { Routes, Route } from 'react-router-dom';
import BottomTabBar from './components/BottomTabBar';
import ChatListPage from './pages/ChatListPage';
import ChatPage from './pages/ChatPage';
import CharacterListPage from './pages/CharacterListPage';
import CharacterEditPage from './pages/CharacterEditPage';
import CharacterDetailPage from './pages/CharacterDetailPage';
import SettingsPage from './pages/SettingsPage';
import ApiKeyFormPage from './pages/ApiKeyFormPage';

const NotFound = () => (
  <div style={{flex:1,display:'flex',alignItems:'center',justifyContent:'center',background:'var(--chat-bg)',color:'var(--secondary-text)',fontSize:16}}>
    页面未找到
  </div>
);

export default function AppRoutes() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        <Routes>
          <Route path="/" element={<ChatListPage />} />
          <Route path="/chat/:sessionId" element={<ChatPage />} />
          <Route path="/characters" element={<CharacterListPage />} />
          <Route path="/characters/new" element={<CharacterEditPage />} />
          <Route path="/characters/:id/edit" element={<CharacterEditPage />} />
          <Route path="/characters/:id" element={<CharacterDetailPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/settings/api-key/:id" element={<ApiKeyFormPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
      <BottomTabBar />
    </div>
  );
}
