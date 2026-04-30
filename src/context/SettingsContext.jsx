import React, { createContext, useContext } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

const SettingsContext = createContext();

export function SettingsProvider({ children }) {
  const [apiKeys, setApiKeys] = useLocalStorage('ichat_api_keys', []);
  const [characters, setCharacters] = useLocalStorage('ichat_characters', []);
  const [sessions, setSessions] = useLocalStorage('ichat_sessions', []);

  const addApiKey = (key) => setApiKeys(prev => {
    const idx = prev.findIndex(k => k.id === key.id);
    if (idx >= 0) { const n = [...prev]; n[idx] = key; return n; }
    return [...prev, key];
  });
  const removeApiKey = (id) => setApiKeys(prev => prev.filter(k => k.id !== id));

  const addCharacter = (char) => setCharacters(prev => {
    const idx = prev.findIndex(c => c.id === char.id);
    if (idx >= 0) { const n = [...prev]; n[idx] = char; return n; }
    return [...prev, char];
  });
  const removeCharacter = (id) => setCharacters(prev => prev.filter(c => c.id !== id));

  const addSession = (session) => setSessions(prev => {
    const idx = prev.findIndex(s => s.id === session.id);
    if (idx >= 0) { const n = [...prev]; n[idx] = session; return n; }
    return [...prev, session];
  });
  const removeSession = (id) => setSessions(prev => prev.filter(s => s.id !== id));

  return (
    <SettingsContext.Provider value={{
      apiKeys, addApiKey, removeApiKey,
      characters, addCharacter, removeCharacter,
      sessions, addSession, removeSession,
    }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
