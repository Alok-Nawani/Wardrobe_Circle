import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import api from '../services/api.js';
import useAuthStore from '../store/authStore.js';
import useSocketStore from '../store/socketStore.js';

// ── Icons ────────────────────────────────────────────────────
const SendIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
    <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
);
const ImageIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
    <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" />
    <polyline points="21 15 16 10 5 21" />
  </svg>
);
const BackIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
    <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
  </svg>
);
const CheckIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3 h-3">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

// ── Helpers ──────────────────────────────────────────────────
function formatTime(dateStr) {
  return new Date(dateStr).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
}
function formatDate(dateStr) {
  const d = new Date(dateStr);
  const today = new Date();
  const diff = today.setHours(0,0,0,0) - d.setHours(0,0,0,0);
  if (diff === 0) return 'Today';
  if (diff === 86400000) return 'Yesterday';
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
}

// ── Dummy conversations for demo ─────────────────────────────
const DUMMY_CONVOS = [
  {
    _id: 'conv1', rentalId: 'r1',
    rental: {
      listing: { title: 'Royal Blue Sherwani', images: [{ url: 'https://images.unsplash.com/photo-1614252369475-531eba835eb1?w=80&q=80' }] }
    },
    otherUser: { _id: 'u2', fullName: 'Priya Sharma', avatar: 'https://i.pravatar.cc/150?u=priya' },
    lastMessage: { content: 'Can I pick it up on Saturday?', createdAt: new Date(Date.now() - 300000).toISOString() },
    unreadCount: 2,
  },
  {
    _id: 'conv2', rentalId: 'r2',
    rental: {
      listing: { title: 'Sky Blue Kurta Set', images: [{ url: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=80&q=80' }] }
    },
    otherUser: { _id: 'u3', fullName: 'Rahul Mehta', avatar: 'https://i.pravatar.cc/150?u=rahul' },
    lastMessage: { content: 'Deposit paid! Ready when you are.', createdAt: new Date(Date.now() - 3600000).toISOString() },
    unreadCount: 0,
  },
  {
    _id: 'conv3', rentalId: 'r3',
    rental: {
      listing: { title: 'Pine Green Suit', images: [{ url: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=80&q=80' }] }
    },
    otherUser: { _id: 'u4', fullName: 'Ananya Singh', avatar: 'https://i.pravatar.cc/150?u=ananya' },
    lastMessage: { content: 'Thanks! Returned in perfect condition 😊', createdAt: new Date(Date.now() - 86400000).toISOString() },
    unreadCount: 0,
  },
];

const DUMMY_MESSAGES_BY_RENTAL = {
  r1: [
    { _id: 'm1', sender: { _id: 'u2', fullName: 'Priya Sharma', avatar: 'https://i.pravatar.cc/150?u=priya' }, content: 'Hi! I saw your Royal Blue Sherwani listing. Is it still available for 25th June?', createdAt: new Date(Date.now() - 7200000).toISOString(), isRead: true },
    { _id: 'm2', sender: { _id: 'me' }, content: 'Yes, it\'s available! What size are you looking for?', createdAt: new Date(Date.now() - 7100000).toISOString(), isRead: true },
    { _id: 'm3', sender: { _id: 'u2', fullName: 'Priya Sharma', avatar: 'https://i.pravatar.cc/150?u=priya' }, content: 'M size please. And what\'s the rental duration?', createdAt: new Date(Date.now() - 7000000).toISOString(), isRead: true },
    { _id: 'm4', sender: { _id: 'me' }, content: '3 days for ₹850/day. Includes dry cleaning!', createdAt: new Date(Date.now() - 6900000).toISOString(), isRead: true },
    { _id: 'm5', sender: { _id: 'u2', fullName: 'Priya Sharma', avatar: 'https://i.pravatar.cc/150?u=priya' }, content: 'Perfect! Can I pick it up on Saturday?', createdAt: new Date(Date.now() - 300000).toISOString(), isRead: false },
    { _id: 'm6', sender: { _id: 'u2', fullName: 'Priya Sharma', avatar: 'https://i.pravatar.cc/150?u=priya' }, content: 'I can also pay the deposit now through the app!', createdAt: new Date(Date.now() - 240000).toISOString(), isRead: false },
  ],
  r2: [
    { _id: 'n1', sender: { _id: 'me' }, content: 'Hi Rahul, the Sky Blue Kurta is ready for pickup tomorrow!', createdAt: new Date(Date.now() - 86400000).toISOString(), isRead: true },
    { _id: 'n2', sender: { _id: 'u3', fullName: 'Rahul Mehta', avatar: 'https://i.pravatar.cc/150?u=rahul' }, content: 'Deposit paid! Ready when you are.', createdAt: new Date(Date.now() - 3600000).toISOString(), isRead: true },
  ],
};

export default function ChatPage() {
  const { rentalId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { socket, joinRoom, leaveRoom } = useSocketStore();

  const [conversations, setConversations] = useState(DUMMY_CONVOS);
  const [activeConvo, setActiveConvo] = useState(null);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [otherTyping, setOtherTyping] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);

  const messagesEndRef = useRef(null);
  const typingTimer = useRef(null);
  const inputRef = useRef(null);

  // Select conversation on mount if rentalId in URL
  useEffect(() => {
    if (rentalId) {
      const convo = conversations.find(c => c.rentalId === rentalId);
      if (convo) selectConversation(convo);
    }
  }, [rentalId]);

  // Scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, otherTyping]);

  // Socket.io event listeners
  useEffect(() => {
    if (!socket || !activeConvo) return;

    const handleNewMessage = (msg) => {
      setMessages(prev => [...prev, msg]);
    };

    const handleUserTyping = () => setOtherTyping(true);
    const handleUserStoppedTyping = () => setOtherTyping(false);
    const handleMessagesRead = () => {
      setMessages(prev => prev.map(m => ({ ...m, isRead: true })));
    };

    socket.on('newMessage', handleNewMessage);
    socket.on('userTyping', handleUserTyping);
    socket.on('userStoppedTyping', handleUserStoppedTyping);
    socket.on('messagesRead', handleMessagesRead);

    return () => {
      socket.off('newMessage', handleNewMessage);
      socket.off('userTyping', handleUserTyping);
      socket.off('userStoppedTyping', handleUserStoppedTyping);
      socket.off('messagesRead', handleMessagesRead);
    };
  }, [socket, activeConvo]);

  const selectConversation = useCallback(async (convo) => {
    if (activeConvo?._id === convo._id) return;

    // Leave previous room
    if (activeConvo) leaveRoom(activeConvo.rentalId);

    setActiveConvo(convo);
    setLoadingMessages(true);

    // Load dummy messages or real API
    const dummyMsgs = DUMMY_MESSAGES_BY_RENTAL[convo.rentalId] || [];
    setMessages(dummyMsgs);
    setLoadingMessages(false);

    // Mark convo as read
    setConversations(prev =>
      prev.map(c => c._id === convo._id ? { ...c, unreadCount: 0 } : c)
    );

    // Join socket room
    joinRoom(convo.rentalId);
    navigate(`/messages/${convo.rentalId}`, { replace: true });
    setTimeout(() => inputRef.current?.focus(), 100);
  }, [activeConvo, joinRoom, leaveRoom, navigate]);

  const handleSend = useCallback(() => {
    if (!inputText.trim()) return;

    const newMsg = {
      _id: `temp-${Date.now()}`,
      sender: { _id: 'me', fullName: user?.fullName || 'You' },
      content: inputText.trim(),
      createdAt: new Date().toISOString(),
      isRead: false,
      _temp: true,
    };

    setMessages(prev => [...prev, newMsg]);
    setInputText('');

    // Emit via socket if connected
    if (socket?.connected && activeConvo) {
      socket.emit('sendMessage', {
        rentalId: activeConvo.rentalId,
        receiverId: activeConvo.otherUser._id,
        content: newMsg.content,
        type: 'text',
      });
    }
  }, [inputText, socket, activeConvo, user]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInputChange = (e) => {
    setInputText(e.target.value);

    // Typing indicator
    if (socket?.connected && activeConvo && !isTyping) {
      setIsTyping(true);
      socket.emit('typing', { rentalId: activeConvo.rentalId });
    }
    clearTimeout(typingTimer.current);
    typingTimer.current = setTimeout(() => {
      setIsTyping(false);
      socket?.emit('stopTyping', { rentalId: activeConvo?.rentalId });
    }, 1500);
  };

  // Group messages by date
  const groupedMessages = messages.reduce((acc, msg) => {
    const day = formatDate(msg.createdAt);
    if (!acc[day]) acc[day] = [];
    acc[day].push(msg);
    return acc;
  }, {});

  const isMine = (msg) => msg.sender._id === 'me' || msg.sender._id === user?._id;

  return (
    <div className="page-container py-0 h-[calc(100vh-8rem)] flex overflow-hidden" style={{ gap: 0 }}>
      {/* ── Conversation List ─────────────────────────────── */}
      <div
        className={`flex flex-col border-r border-white/10 bg-surface-900 transition-all duration-300 ${
          activeConvo ? 'w-0 md:w-80 overflow-hidden' : 'w-full md:w-80'
        }`}
        style={{ flexShrink: 0 }}
      >
        {/* Header */}
        <div className="p-4 border-b border-white/10">
          <h1 className="font-display font-bold text-xl">Messages</h1>
          <p className="text-white/40 text-xs mt-0.5">{conversations.length} conversations</p>
        </div>

        {/* Search */}
        <div className="px-4 py-3 border-b border-white/10">
          <input
            type="text"
            placeholder="Search conversations…"
            className="input-field text-sm py-2"
          />
        </div>

        {/* Conversations */}
        <div className="flex-1 overflow-y-auto">
          {conversations.map((convo) => (
            <button
              key={convo._id}
              onClick={() => selectConversation(convo)}
              className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors text-left border-b border-white/5 ${
                activeConvo?._id === convo._id ? 'bg-white/8' : ''
              }`}
            >
              {/* Listing thumbnail */}
              <div className="relative flex-shrink-0">
                <img
                  src={convo.rental.listing.images[0]?.url}
                  alt=""
                  className="w-12 h-12 rounded-xl object-cover"
                />
                <img
                  src={convo.otherUser.avatar}
                  alt={convo.otherUser.fullName}
                  className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-2 border-surface-900 object-cover"
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-sm truncate">{convo.otherUser.fullName}</span>
                  <span className="text-white/30 text-xs flex-shrink-0 ml-2">
                    {formatTime(convo.lastMessage.createdAt)}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-0.5">
                  <span className="text-white/40 text-xs truncate">{convo.lastMessage.content}</span>
                  {convo.unreadCount > 0 && (
                    <span className="ml-2 bg-brand-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0">
                      {convo.unreadCount}
                    </span>
                  )}
                </div>
                <p className="text-white/25 text-[10px] mt-0.5 truncate">📦 {convo.rental.listing.title}</p>
              </div>
            </button>
          ))}

          {conversations.length === 0 && (
            <div className="flex flex-col items-center justify-center h-40 text-white/30 text-sm gap-2">
              <span className="text-4xl">💬</span>
              <p>No conversations yet</p>
            </div>
          )}
        </div>
      </div>

      {/* ── Chat Window ───────────────────────────────────── */}
      <div className={`flex-1 flex flex-col ${activeConvo ? 'flex' : 'hidden md:flex'}`}>
        {activeConvo ? (
          <>
            {/* Chat Header */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-white/10 bg-surface-900">
              <button
                onClick={() => {
                  leaveRoom(activeConvo.rentalId);
                  setActiveConvo(null);
                  navigate('/messages', { replace: true });
                }}
                className="md:hidden btn-icon"
              >
                <BackIcon />
              </button>
              <img
                src={activeConvo.otherUser.avatar}
                alt={activeConvo.otherUser.fullName}
                className="w-10 h-10 rounded-full object-cover"
              />
              <div className="flex-1">
                <p className="font-semibold text-sm">{activeConvo.otherUser.fullName}</p>
                <p className="text-white/40 text-xs">
                  {otherTyping ? (
                    <span className="text-brand-400">Typing…</span>
                  ) : (
                    `Re: ${activeConvo.rental.listing.title}`
                  )}
                </p>
              </div>
              <img
                src={activeConvo.rental.listing.images[0]?.url}
                alt=""
                className="w-10 h-10 rounded-lg object-cover"
              />
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-1" style={{ background: 'var(--color-surface-950, #0a0a0f)' }}>
              {loadingMessages ? (
                <div className="flex items-center justify-center h-full">
                  <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
                </div>
              ) : (
                Object.entries(groupedMessages).map(([day, msgs]) => (
                  <div key={day}>
                    {/* Date separator */}
                    <div className="flex items-center gap-3 my-4">
                      <div className="flex-1 h-px bg-white/10" />
                      <span className="text-white/30 text-xs">{day}</span>
                      <div className="flex-1 h-px bg-white/10" />
                    </div>

                    {msgs.map((msg, idx) => {
                      const mine = isMine(msg);
                      const showAvatar = !mine && (idx === 0 || isMine(msgs[idx - 1]));
                      return (
                        <div
                          key={msg._id}
                          className={`flex items-end gap-2 mb-1 ${mine ? 'justify-end' : 'justify-start'}`}
                        >
                          {!mine && (
                            <div className="w-7 flex-shrink-0">
                              {showAvatar && (
                                <img
                                  src={activeConvo.otherUser.avatar}
                                  alt=""
                                  className="w-7 h-7 rounded-full object-cover"
                                />
                              )}
                            </div>
                          )}
                          <div
                            className={`max-w-[70%] px-3 py-2 rounded-2xl text-sm leading-relaxed ${
                              mine
                                ? 'bg-brand-600 text-white rounded-br-sm'
                                : 'bg-white/10 text-white rounded-bl-sm'
                            }`}
                          >
                            <p>{msg.content}</p>
                            <div className={`flex items-center gap-1 mt-1 ${mine ? 'justify-end' : 'justify-start'}`}>
                              <span className="text-[10px] opacity-60">{formatTime(msg.createdAt)}</span>
                              {mine && (
                                <span className={`opacity-60 ${msg.isRead ? 'text-blue-300' : ''}`}>
                                  <CheckIcon />
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))
              )}

              {/* Typing indicator */}
              {otherTyping && (
                <div className="flex items-end gap-2">
                  <img src={activeConvo.otherUser.avatar} alt="" className="w-7 h-7 rounded-full object-cover" />
                  <div className="bg-white/10 px-4 py-3 rounded-2xl rounded-bl-sm">
                    <div className="flex gap-1">
                      {[0, 1, 2].map(i => (
                        <div
                          key={i}
                          className="w-2 h-2 bg-white/60 rounded-full animate-bounce"
                          style={{ animationDelay: `${i * 0.15}s` }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="p-4 border-t border-white/10 bg-surface-900">
              <div className="flex items-end gap-2">
                <button className="btn-icon flex-shrink-0 text-white/50 hover:text-white">
                  <ImageIcon />
                </button>
                <div className="flex-1 relative">
                  <textarea
                    ref={inputRef}
                    value={inputText}
                    onChange={handleInputChange}
                    onKeyDown={handleKeyDown}
                    placeholder="Type a message…"
                    rows={1}
                    className="input-field resize-none pr-12 text-sm py-2.5 max-h-32"
                    style={{ lineHeight: '1.5' }}
                  />
                </div>
                <button
                  onClick={handleSend}
                  disabled={!inputText.trim()}
                  className="btn-primary flex-shrink-0 p-2.5 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <SendIcon />
                </button>
              </div>
              <p className="text-white/20 text-[10px] mt-1.5 text-center">
                Messages are end-to-end encrypted · Press Enter to send
              </p>
            </div>
          </>
        ) : (
          // Empty state when no conversation selected
          <div className="flex-1 flex flex-col items-center justify-center text-white/30 gap-4">
            <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center text-4xl">
              💬
            </div>
            <div className="text-center">
              <p className="text-lg font-medium text-white/50">Your Messages</p>
              <p className="text-sm mt-1">Select a conversation to start chatting</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
