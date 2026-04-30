import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useSettings } from '../context/SettingsContext';
import { getMessages, saveMessage, deleteMessage } from '../services/storage';
import { streamChat } from '../services/api';
import { extractTextPreview } from '../utils/markdown';
import { IconBack, IconCopy, IconEdit, IconDelete, IconQuote, IconForward } from '../utils/icons';
import MessageBubble from '../components/MessageBubble';
import MessageInput from '../components/MessageInput';
import QuoteReplyBar from '../components/QuoteReplyBar';
import ActionSheet from '../components/ActionSheet';
import ConfirmDialog from '../components/ConfirmDialog';
import { useToast } from '../context/ToastContext';
import './ChatPage.css';

export default function ChatPage() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { sessions, addSession, characters, apiKeys } = useSettings();

  const session = sessions.find(s => s.id === sessionId);
  const character = characters.find(c => c.id === session?.characterId);
  const { showToast } = useToast();

  const [messages, setMessages] = useState([]);
  const [streamingContent, setStreamingContent] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [editMessage, setEditMessage] = useState(null);
  const [replyQuote, setReplyQuote] = useState(null);
  const [actionTarget, setActionTarget] = useState(null);
  const [showActionSheet, setShowActionSheet] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const messagesEndRef = useRef(null);
  const abortRef = useRef(null);

  useEffect(() => {
    if (!session && sessions.length > 0) {
      navigate('/', { replace: true });
    }
  }, [session, sessions, navigate]);

  useEffect(() => {
    if (sessionId) {
      setMessages(getMessages(sessionId));
    }
  }, [sessionId]);

  const scrollToBottom = useCallback(() => {
    setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
  }, []);

  useEffect(() => { scrollToBottom(); }, [messages, streamingContent]);

  useEffect(() => {
    return () => abortRef.current?.abort();
  }, []);

  const handleSend = async (text, editMsg) => {
    if (editMsg) {
      saveMessage(sessionId, { ...editMsg, content: text, edited: true });
      setMessages(getMessages(sessionId));
      setEditMessage(null);
      showToast('消息已编辑', 'success');
      return;
    }

    const userMsg = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text,
      createdAt: Date.now(),
      quote: replyQuote ? { content: replyQuote.content, role: replyQuote.role } : undefined,
    };
    saveMessage(sessionId, userMsg);
    setMessages(getMessages(sessionId));
    setReplyQuote(null);

    if (session) {
      addSession({ ...session, lastMessage: extractTextPreview(text), updatedAt: Date.now() });
    }

    const apiKeyConfig = character?.apiKeyId
      ? apiKeys.find(k => k.id === character.apiKeyId)
      : apiKeys.find(k => k.provider === character?.provider);

    if (!apiKeyConfig) {
      showToast('未找到可用的 API 密钥，请在设置中配置', 'warning');
      return;
    }

    setIsLoading(true);
    let fullResponse = '';
    abortRef.current = new AbortController();

    const history = getMessages(sessionId).map(m => ({ role: m.role, content: m.content }));

    await streamChat({
      provider: apiKeyConfig.provider,
      apiKey: atob(apiKeyConfig.apiKey),
      baseUrl: character?.baseUrl || apiKeyConfig.baseUrl,
      model: character?.model || apiKeyConfig.model,
      systemPrompt: character?.systemPrompt,
      messages: history,
      onChunk: (chunk) => {
        fullResponse += chunk;
        setStreamingContent(fullResponse);
      },
      onDone: () => {
        const aiMsg = {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: fullResponse,
          createdAt: Date.now(),
        };
        saveMessage(sessionId, aiMsg);
        setMessages(getMessages(sessionId));
        setStreamingContent('');
        setIsLoading(false);
      },
      onError: (err) => {
        showToast(err?.message || '请求失败，请重试', 'error');
        setIsLoading(false);
        setStreamingContent('');
      },
      signal: abortRef.current.signal,
    });
  };

  const handleLongPress = (msg) => {
    setActionTarget(msg);
    setShowActionSheet(true);
  };

  const handleActionSelect = (action) => {
    setShowActionSheet(false);
    const msg = actionTarget;
    if (!msg) return;

    switch (action) {
      case 'reply':
        setReplyQuote(msg);
        setEditMessage(null);
        break;
      case 'copy':
        navigator.clipboard.writeText(msg.content).then(() => {
          showToast('已复制到剪贴板', 'success');
        }).catch(() => {});
        break;
      case 'edit':
        setEditMessage(msg);
        setReplyQuote(null);
        break;
      case 'delete':
        setShowDeleteConfirm(msg);
        break;
    }
    setActionTarget(null);
  };

  const chatTitle = character?.name || session?.characterName || '聊天';
  const chatAvatar = character?.avatar || session?.characterName?.[0] || '?';
  const chatColor = character?.avatarColor || session?.avatarColor || '#6C5CE7';
  const chatColor2 = character?.avatarColor2 || session?.avatarColor2 || '#a29bfe';

  return (
    <div className="chat-page">
      <div className="chat-header">
        <button className="chat-back" onClick={() => navigate('/')}><IconBack size={22} color="white" /></button>
        <div className="chat-avatar" style={{ background: `linear-gradient(135deg, ${chatColor}, ${chatColor2})` }}>
          {chatAvatar}
        </div>
        <div className="chat-header-info">
          <div className="chat-name">{chatTitle}</div>
          <div className="chat-status">
            {isLoading ? '输入中...' : character ? character.model || '在线' : '在线'}
          </div>
        </div>
      </div>

      <div className="chat-messages">
        {messages.map(msg => (
          <MessageBubble key={msg.id} message={msg} onLongPress={handleLongPress} />
        ))}
        {streamingContent && (
          <MessageBubble
            message={{ role: 'assistant', content: streamingContent, id: 'streaming' }}
            onLongPress={() => {}}
          />
        )}
        {isLoading && !streamingContent && (
          <div className="typing-indicator">
            <span className="typing-dot" />
            <span className="typing-dot" />
            <span className="typing-dot" />
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <QuoteReplyBar message={replyQuote} onClose={() => setReplyQuote(null)} />
      <MessageInput
        onSend={handleSend}
        editMessage={editMessage}
        onCancelEdit={() => setEditMessage(null)}
      />

      {showActionSheet && actionTarget && (
        <ActionSheet
          options={[
            ...(actionTarget.role === 'user' ? [{ icon: <IconEdit size={18} color="var(--tab-active)" />, label: '编辑', value: 'edit' }] : []),
            { icon: <IconQuote size={18} color="var(--tab-active)" />, label: '回复', value: 'reply' },
            { icon: <IconCopy size={18} color="var(--tab-active)" />, label: '复制', value: 'copy' },
            { icon: <IconForward size={18} color="var(--tab-active)" />, label: '转发', value: 'forward' },
            ...(actionTarget.role === 'user' ? [{ icon: <IconDelete size={18} />, label: '删除', value: 'delete', danger: true }] : []),
          ]}
          onSelect={handleActionSelect}
          onClose={() => { setShowActionSheet(false); setActionTarget(null); }}
        />
      )}

      {showDeleteConfirm && (
        <ConfirmDialog
          title="删除消息"
          message="确定要删除这条消息吗？"
          destructive
          confirmText="删除"
          onCancel={() => setShowDeleteConfirm(null)}
          onConfirm={() => {
            deleteMessage(sessionId, showDeleteConfirm.id);
            setMessages(getMessages(sessionId));
            setShowDeleteConfirm(null);
          }}
        />
      )}
    </div>
  );
}
