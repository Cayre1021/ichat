const KEYS = {
  API_KEYS: 'ichat_api_keys',
  CHARACTERS: 'ichat_characters',
  SESSIONS: 'ichat_sessions',
  MESSAGES_PREFIX: 'ichat_messages_',
};

function get(key, fallback) {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : fallback;
  } catch { return fallback; }
}

function set(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function getApiKeys() { return get(KEYS.API_KEYS, []); }
export function saveApiKey(key) {
  const keys = getApiKeys();
  const idx = keys.findIndex(k => k.id === key.id);
  if (idx >= 0) keys[idx] = key; else keys.push(key);
  set(KEYS.API_KEYS, keys);
  return keys;
}
export function deleteApiKey(id) {
  const keys = getApiKeys().filter(k => k.id !== id);
  set(KEYS.API_KEYS, keys);
  return keys;
}

export function getCharacters() { return get(KEYS.CHARACTERS, []); }
export function saveCharacter(char) {
  const chars = getCharacters();
  const idx = chars.findIndex(c => c.id === char.id);
  if (idx >= 0) chars[idx] = char; else chars.push(char);
  set(KEYS.CHARACTERS, chars);
  return chars;
}
export function deleteCharacter(id) {
  const chars = getCharacters().filter(c => c.id !== id);
  set(KEYS.CHARACTERS, chars);
  const sessions = getSessions().filter(s => s.characterId !== id);
  set(KEYS.SESSIONS, sessions);
  return chars;
}

export function getSessions() { return get(KEYS.SESSIONS, []); }
export function getSession(id) { return get(KEYS.SESSIONS, []).find(s => s.id === id); }
export function saveSession(session) {
  const sessions = getSessions();
  const idx = sessions.findIndex(s => s.id === session.id);
  if (idx >= 0) sessions[idx] = session; else sessions.push(session);
  session.updatedAt = Date.now();
  set(KEYS.SESSIONS, sessions);
  return sessions;
}
export function deleteSession(id) {
  const sessions = getSessions().filter(s => s.id !== id);
  set(KEYS.SESSIONS, sessions);
  localStorage.removeItem(KEYS.MESSAGES_PREFIX + id);
  return sessions;
}

export function getMessages(sessionId) {
  return get(KEYS.MESSAGES_PREFIX + sessionId, []);
}
export function saveMessage(sessionId, message) {
  const messages = getMessages(sessionId);
  const idx = messages.findIndex(m => m.id === message.id);
  if (idx >= 0) messages[idx] = { ...messages[idx], ...message };
  else messages.push(message);
  set(KEYS.MESSAGES_PREFIX + sessionId, messages);
  return messages;
}
export function deleteMessage(sessionId, messageId) {
  const messages = getMessages(sessionId).filter(m => m.id !== messageId);
  set(KEYS.MESSAGES_PREFIX + sessionId, messages);
  return messages;
}
export function clearSessionMessages(sessionId) {
  localStorage.removeItem(KEYS.MESSAGES_PREFIX + sessionId);
}
