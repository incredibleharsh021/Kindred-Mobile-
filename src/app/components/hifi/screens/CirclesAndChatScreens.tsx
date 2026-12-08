import { SafetySheet } from '../SafetySheet';
import { Button, Card, Skeleton, EmptyState, BottomSheet, Avatar, AnonymousAvatar, Chip, Badge, IconButton, Header } from '../HiFiComponents';
import { Users, MessageCircle, Send, Smile, Lock, ChevronLeft, MoreVertical, Image as ImageIcon, Clock, X, Sparkles, ChevronRight, Zap, TrendingUp, Info } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import { useAppContext } from '../../../context/AppContext';
import {
  AvatarScheme,
  BASE_CIRCLES,
  ChatMessage,
  getDemoReply,
  INITIAL_CHAT_PARTNERS,
} from '../../../data/campusData';
import {
  postLiveChat,
  postLiveChatSeen,
  postLiveSilence,
} from '../../../lib/liveSync';

// ─── Helper: Triangle avatar cluster ─────────────────────────────────────────

function TriangleAvatars({ users }: { users: { name: string; scheme: AvatarScheme }[] }) {
  return (
    <div className="relative w-[88px] h-[80px] flex-shrink-0">
      {/* connecting SVG lines behind avatars */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 88 80" aria-hidden="true">
        <line x1="44" y1="20" x2="20" y2="60" stroke="#7c3aed" strokeWidth="1.5" strokeOpacity="0.3" strokeDasharray="4 3" />
        <line x1="44" y1="20" x2="68" y2="60" stroke="#0891b2" strokeWidth="1.5" strokeOpacity="0.3" strokeDasharray="4 3" />
        <line x1="20" y1="60" x2="68" y2="60" stroke="#7c3aed" strokeWidth="1.5" strokeOpacity="0.3" strokeDasharray="4 3" />
      </svg>
      {/* top-center */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2">
        <div className="w-10 h-10 rounded-full border-2 border-white shadow-md overflow-hidden">
          <AnonymousAvatar size="sm" colorScheme={users[0].scheme} />
        </div>
      </div>
      {/* bottom-left */}
      <div className="absolute bottom-0 left-0">
        <div className="w-10 h-10 rounded-full border-2 border-white shadow-md overflow-hidden">
          <AnonymousAvatar size="sm" colorScheme={users[1].scheme} />
        </div>
      </div>
      {/* bottom-right */}
      <div className="absolute bottom-0 right-0">
        <div className="w-10 h-10 rounded-full border-2 border-white shadow-md overflow-hidden">
          <AnonymousAvatar size="sm" colorScheme={users[2].scheme} />
        </div>
      </div>
    </div>
  );
}

// ─── Detail Modal ─────────────────────────────────────────────────────────────

interface SuggestionDetailProps {
  suggestion: {
    id: number;
    circleId: string;
    users: { name: string; scheme: AvatarScheme }[];
    reason: string;
    interactions: number;
    tags: string[];
    suggestedName: string;
  };
  onClose: () => void;
  onAccept: () => void;
}

function SuggestionDetailSheet({ suggestion, onClose, onAccept }: SuggestionDetailProps) {
  return (
    <div className="absolute inset-0 bg-black/50 flex items-end z-50" onClick={onClose}>
      <div
        className="bg-white rounded-t-3xl w-full p-6 space-y-5"
        onClick={e => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-neutral-200 rounded-full mx-auto" />

        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-neutral-900">Why this group?</h2>
          <IconButton aria-label="Close" icon={<X className="w-5 h-5" />} onClick={onClose} />
        </div>

        {/* Users */}
        <div className="flex items-center gap-3">
          {suggestion.users.map((u, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <div className="w-14 h-14 rounded-full border-2 border-violet-200 shadow-md overflow-hidden">
                <AnonymousAvatar size="md" colorScheme={u.scheme} />
              </div>
              <span className="text-xs font-semibold text-neutral-600">{u.name}</span>
            </div>
          ))}
          <div className="flex-1" />
          <div className="flex flex-col items-center bg-violet-50 rounded-2xl px-4 py-3 border border-violet-100">
            <span className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-cyan-600 bg-clip-text text-transparent">{suggestion.interactions}</span>
            <span className="text-xs text-neutral-500 font-medium">interactions</span>
          </div>
        </div>

        {/* Reason */}
        <div className="bg-gradient-to-br from-violet-50 to-cyan-50 border border-violet-100 rounded-2xl p-4 space-y-2">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-violet-600" />
            <p className="text-sm font-bold text-violet-900">Interaction pattern detected</p>
          </div>
          <p className="text-sm text-neutral-700 leading-relaxed">{suggestion.reason}</p>
        </div>

        {/* Shared interests */}
        <div>
          <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-2">Shared interests</p>
          <div className="flex flex-wrap gap-2">
            {suggestion.tags.map(tag => (
              <Chip key={tag} label={tag} selected variant="primary" size="sm" />
            ))}
          </div>
        </div>

        <div className="flex gap-3">
          <Button variant="ghost" size="md" fullWidth onClick={onClose}>Maybe Later</Button>
          <Button variant="primary" size="md" fullWidth onClick={onAccept}>
            <Sparkles className="w-4 h-4 mr-1" /> Create Circle
          </Button>
        </div>
      </div>
    </div>
  );
}

// ─── CIRCLES HOME SCREEN ──────────────────────────────────────────────────────

export function CirclesHomeScreen() {
  const { navigateTo, appState, updateAppState, showToast } = useAppContext();
  const [detailId, setDetailId] = useState<number | null>(null);

  const suggestions = [
    {
      id: 1,
      circleId: 'sci-fi-squad',
      users: [
        { name: 'stargazer_23', scheme: 'teal'   as AvatarScheme },
        { name: 'nova_pulse',   scheme: 'violet' as AvatarScheme },
        { name: 'you',          scheme: 'cyan'   as AvatarScheme },
      ],
      headline: 'You three seem to vibe well together 👀',
      reason:
        'You and stargazer_23 have exchanged 8 messages this week. nova_pulse has replied to both of you multiple times in the last 48 hours. The three of you share strong engagement patterns — a classic friend-group triangle.',
      interactions: 24,
      tags: ['Sci-Fi', 'Gaming', 'Coffee'],
      suggestedName: 'Sci-Fi Squad',
    },
    {
      id: 2,
      circleId: 'page-turners',
      users: [
        { name: 'bookworm_99', scheme: 'indigo' as AvatarScheme },
        { name: 'ink_dreamer', scheme: 'violet' as AvatarScheme },
        { name: 'you',         scheme: 'cyan'   as AvatarScheme },
      ],
      headline: 'A quiet book club waiting to happen 📚',
      reason:
        'bookworm_99 and ink_dreamer both responded to your mood post about late-night reading. You\'ve all reacted to each other\'s posts within the same 2-hour windows multiple times — strong mutual affinity signal.',
      interactions: 17,
      tags: ['Books', 'Music', 'Late Night'],
      suggestedName: 'Page Turners',
    },
  ];

  const myCircleIds = ['sci-fi', 'night-owls', ...appState.createdCircleIds];
  const activeCircleCount = myCircleIds.filter(id => {
    const def = BASE_CIRCLES[id];
    return def && !appState.leftCircles.includes(def.name);
  }).length;

  const activeSuggestions = suggestions.filter(
    s => !appState.dismissedSuggestionIds.includes(s.id) && !appState.createdCircleIds.includes(s.circleId)
  );
  const detailSuggestion = suggestions.find(s => s.id === detailId) ?? null;

  const handleAccept = (s: typeof suggestions[number]) => {
    updateAppState({
      createdCircleIds: [...new Set([...appState.createdCircleIds, s.circleId])],
      activeCircleId: s.circleId,
    });
    setDetailId(null);
    showToast(`Created "${s.suggestedName}" circle`);
    setTimeout(() => navigateTo('circ-02'), 250);
  };

  return (
    <div className="h-full bg-gradient-to-br from-violet-50 to-neutral-50 overflow-y-auto pb-24 relative">

      {/* ── Header ─────────────────────────────────────────── */}
      <div className="bg-gradient-to-br from-violet-600 via-violet-700 to-cyan-600 px-6 pt-14 pb-10 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -mr-20 -mt-20" />
        <div className="absolute bottom-0 left-0 w-28 h-28 bg-white/10 rounded-full -ml-14 -mb-14" />
        <div className="relative">
          <h1 className="text-3xl font-bold drop-shadow-sm mb-1">Circles</h1>
          <p className="text-white/80 text-sm">AI-suggested groups, naturally formed</p>
        </div>
      </div>

      <div className="px-5 -mt-5 space-y-7 pb-6">

        {/* ── Your Circles ────────────────────────────────── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-neutral-900 text-base">Your Circles</h3>
            <span className="text-xs text-neutral-500 font-semibold">{activeCircleCount} active</span>
          </div>

          <div className="space-y-3">
            {myCircleIds.map(circleId => {
              const circle = BASE_CIRCLES[circleId];
              if (!circle) return null;
              const isLeft = appState.leftCircles.includes(circle.name);

              if (isLeft) {
                return (
                  <div key={circleId} className="rounded-2xl border border-dashed border-neutral-300 p-4 text-center bg-white/70">
                    <p className="text-sm text-neutral-600 mb-2">You left {circle.name}.</p>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => updateAppState({ leftCircles: appState.leftCircles.filter(c => c !== circle.name) })}
                    >
                      Rejoin
                    </Button>
                  </div>
                );
              }

              const msgCount = (appState.circleMessages[circleId]?.length ?? circle.initialMessages.length);
              return (
                <Card
                  key={circleId}
                  variant="interactive"
                  padding="md"
                  className={`relative overflow-hidden ${circle.anonymous ? 'bg-gradient-to-r from-white to-indigo-50/40 border-indigo-100' : 'border-violet-100 bg-gradient-to-r from-white to-violet-50/40'}`}
                  onClick={() => {
                    updateAppState({ activeCircleId: circleId });
                    navigateTo('circ-02');
                  }}
                >
                  <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-violet-400/15 to-transparent rounded-bl-full pointer-events-none" />
                  <div className="flex items-center gap-3 relative">
                    <div className={`w-12 h-12 bg-gradient-to-br ${circle.anonymous ? 'from-indigo-400 to-indigo-600 shadow-indigo-500/20' : 'from-violet-400 to-violet-600 shadow-violet-500/20'} rounded-2xl flex items-center justify-center shadow-md flex-shrink-0`}>
                      {circle.anonymous ? <Lock className="w-6 h-6 text-white" /> : <Users className="w-6 h-6 text-white" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <h4 className="font-bold text-neutral-900 text-sm">{circle.name}</h4>
                        {circle.anonymous && (
                          <span className="text-[10px] font-bold bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded-full">Anonymous</span>
                        )}
                      </div>
                      <p className="text-xs text-neutral-500">
                        {circle.members.length} members · {msgCount} messages
                      </p>
                      <div className="flex gap-1 mt-1.5 flex-wrap">
                        {circle.tags.map(tag => (
                          <Chip key={tag} label={tag} selected size="sm" variant="primary" />
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      <Badge count={circle.unread} variant="primary" />
                      <ChevronRight className="w-4 h-4 text-neutral-400" />
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>

        {/* ── Suggested Circles ───────────────────────────── */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="flex items-center gap-1.5">
              <div className="w-5 h-5 bg-gradient-to-br from-violet-500 to-cyan-500 rounded-md flex items-center justify-center">
                <Sparkles className="w-3 h-3 text-white" />
              </div>
              <h3 className="font-bold text-neutral-900 text-base">Suggested Circles</h3>
            </div>
            <span className="text-[10px] font-bold bg-gradient-to-r from-violet-500 to-cyan-500 text-white px-2 py-0.5 rounded-full">
              AI · {activeSuggestions.length}
            </span>
          </div>
          <p className="text-xs text-neutral-500 mb-4 leading-relaxed">
            Based on your real interaction patterns — people you naturally gravitate toward.
          </p>

          {activeSuggestions.length === 0 && (
            <Card padding="md" className="text-center py-8">
              <div className="w-12 h-12 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <TrendingUp className="w-6 h-6 text-neutral-400" />
              </div>
              <p className="text-sm font-semibold text-neutral-700 mb-1">All caught up!</p>
              <p className="text-xs text-neutral-500">Keep interacting — new suggestions will appear as patterns emerge.</p>
            </Card>
          )}

          <div className="space-y-4">
            {activeSuggestions.map(suggestion => (
              <div
                key={suggestion.id}
                className="rounded-3xl overflow-hidden border border-violet-100 shadow-lg shadow-violet-500/8 bg-white"
              >
                <div className="h-1.5 bg-gradient-to-r from-violet-500 via-violet-400 to-cyan-500" />

                <div className="p-5 space-y-4">
                  <div className="flex items-start gap-3">
                    <TriangleAvatars users={suggestion.users} />

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <Zap className="w-3.5 h-3.5 text-violet-500 flex-shrink-0" />
                        <span className="text-[10px] font-bold text-violet-600 uppercase tracking-wider">Pattern detected</span>
                      </div>
                      <p className="font-bold text-neutral-900 text-sm leading-snug">{suggestion.headline}</p>
                    </div>
                  </div>

                  {/* User names row */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {suggestion.users.map((u, i) => (
                      <span key={i} className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                        u.name === 'you'
                          ? 'bg-gradient-to-r from-violet-500 to-cyan-500 text-white'
                          : 'bg-neutral-100 text-neutral-700'
                      }`}>
                        {u.name === 'you' ? 'You' : u.name}
                      </span>
                    ))}
                    <span className="text-xs text-neutral-400 font-medium ml-auto">
                      {suggestion.interactions} interactions
                    </span>
                  </div>

                  {/* Mutual interaction bar */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-neutral-500 font-medium">Group affinity</span>
                      <span className="text-xs font-bold text-violet-600">
                        {Math.round((suggestion.interactions / 30) * 100)}%
                      </span>
                    </div>
                    <div className="h-2 bg-neutral-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-violet-500 to-cyan-500 rounded-full transition-all duration-700"
                        style={{ width: `${Math.round((suggestion.interactions / 30) * 100)}%` }}
                      />
                    </div>
                  </div>

                  {/* Tags */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {suggestion.tags.map(tag => (
                      <Chip key={tag} label={tag} size="sm" selected variant="primary" />
                    ))}
                  </div>

                  {/* Suggested circle name */}
                  <div className="flex items-center gap-2 bg-violet-50 rounded-xl px-3 py-2 border border-violet-100">
                    <Sparkles className="w-3.5 h-3.5 text-violet-500 flex-shrink-0" />
                    <span className="text-xs text-neutral-600">Suggested name: </span>
                    <span className="text-xs font-bold text-violet-700">"{suggestion.suggestedName}"</span>
                  </div>

                  {/* Action row */}
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      aria-label={`Dismiss ${suggestion.suggestedName}`}
                      onClick={() => updateAppState({ dismissedSuggestionIds: [...appState.dismissedSuggestionIds, suggestion.id] })}
                      className="w-10 h-10 rounded-xl bg-neutral-100 hover:bg-neutral-200 flex items-center justify-center transition-colors flex-shrink-0"
                    >
                      <X className="w-4 h-4 text-neutral-500" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setDetailId(suggestion.id)}
                      className="flex items-center gap-1.5 h-10 px-4 rounded-xl border border-neutral-200 bg-white hover:bg-neutral-50 transition-colors text-xs font-semibold text-neutral-700 flex-shrink-0"
                    >
                      <Info className="w-3.5 h-3.5" />
                      Why?
                    </button>

                    <button
                      type="button"
                      onClick={() => handleAccept(suggestion)}
                      className="flex-1 h-10 bg-gradient-to-r from-violet-600 to-cyan-600 hover:from-violet-700 hover:to-cyan-700 active:scale-95 rounded-xl flex items-center justify-center gap-1.5 text-white text-sm font-bold shadow-md shadow-violet-500/25 transition-all"
                    >
                      <Users className="w-4 h-4" />
                      Create Circle
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {activeSuggestions.length > 0 && (
            <div className="mt-4 flex items-start gap-2.5 bg-gradient-to-br from-violet-50 to-cyan-50 border border-violet-100 rounded-2xl px-4 py-3">
              <Sparkles className="w-4 h-4 text-violet-500 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-violet-800 leading-relaxed">
                Suggestions are based on mutual interactions — messages, reactions, and shared moods — never shared without consent.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ── Detail sheet modal ─────────────────────────────── */}
      {detailSuggestion && (
        <SuggestionDetailSheet
          suggestion={detailSuggestion}
          onClose={() => setDetailId(null)}
          onAccept={() => handleAccept(detailSuggestion)}
        />
      )}
    </div>
  );
}

const QUICK_EMOJIS = ['😊', '🙌', '🎬', '☕', '✨', '🎧', '📚', '💡'];

export function CircleRoomScreen() {
  const { navigateTo, appState, updateAppState, showToast } = useAppContext();
  const [showLeave, setShowLeave] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showMediaSheet, setShowMediaSheet] = useState(false);
  const [safetyMember, setSafetyMember] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'Chat' | 'Prompts' | 'Members'>('Chat');
  const [messageText, setMessageText] = useState('');

  const circle = BASE_CIRCLES[appState.activeCircleId] ?? BASE_CIRCLES['sci-fi'];
  const messages = appState.circleMessages[circle.id] ?? circle.initialMessages;
  const bottomRef = useRef<HTMLDivElement>(null);

  const appendCircleMessage = (text: string) => {
    const next = [
      ...messages,
      { id: Date.now(), user: 'You', text, time: 'Just now' },
    ];
    updateAppState({
      circleMessages: { ...appState.circleMessages, [circle.id]: next },
    });
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
  };

  const sendMessage = () => {
    if (!messageText.trim()) return;
    appendCircleMessage(messageText.trim());
    setMessageText('');
    setShowEmojiPicker(false);
  };

  const visibleMembers = circle.members.filter(m => !appState.blockedUsers.includes(m.name));

  return (
    <div className="h-full bg-white flex flex-col relative">
      <SafetySheet
        open={Boolean(safetyMember)}
        onClose={() => setSafetyMember(null)}
        user={safetyMember ?? ''}
      />
      <Header
        title={circle.name}
        subtitle={`${visibleMembers.length} members`}
        leftAction={<IconButton aria-label="Back" icon={<ChevronLeft className="w-5 h-5" />} onClick={() => navigateTo('circ-01')} />}
        rightAction={<IconButton aria-label="Circle options" icon={<MoreVertical className="w-5 h-5" />} onClick={() => setShowLeave(true)} />}
      />
      <BottomSheet open={showLeave} onClose={() => setShowLeave(false)} title="Circle options">
        <h2 className="text-xl font-bold text-neutral-900">{circle.name}</h2>
        <p className="text-sm text-neutral-600">Circle rules: {circle.rules}</p>
        <div className="flex gap-3">
          <Button variant="ghost" fullWidth onClick={() => setShowLeave(false)}>Stay</Button>
          <Button
            variant="danger"
            fullWidth
            onClick={() => {
              updateAppState({ leftCircles: [...new Set([...appState.leftCircles, circle.name])] });
              setShowLeave(false);
              showToast(`You left ${circle.name}`);
              navigateTo('circ-01');
            }}
          >
            Leave circle
          </Button>
        </div>
      </BottomSheet>

      <BottomSheet open={showMediaSheet} onClose={() => setShowMediaSheet(false)} title="Share a recommendation">
        <h2 className="text-xl font-bold text-neutral-900">Share a quick card</h2>
        <p className="text-sm text-neutral-600">Low-pressure circles focus on ideas instead of personal photos. Pick a card to drop in chat:</p>
        <div className="space-y-2">
          {[
            '🎧 Currently listening: Lo-fi Study Beats',
            '📖 Currently reading: Project Hail Mary',
            '🎬 Weekend rewatch: Arrival (2016)',
            '☕ At the campus coffee corner — say hi!',
          ].map(item => (
            <button
              key={item}
              type="button"
              onClick={() => {
                appendCircleMessage(item);
                setShowMediaSheet(false);
                showToast('Shared card in circle');
              }}
              className="w-full text-left px-4 py-3 rounded-xl border border-neutral-200 hover:border-violet-300 hover:bg-violet-50 text-sm text-neutral-800 font-medium transition-colors"
            >
              {item}
            </button>
          ))}
        </div>
        <Button variant="ghost" fullWidth onClick={() => setShowMediaSheet(false)}>Cancel</Button>
      </BottomSheet>

      {/* Tab Navigation */}
      <div className="flex border-b border-neutral-200 bg-white px-2">
        {(['Chat', 'Prompts', 'Members'] as const).map(tab => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`flex-1 py-3 px-4 font-semibold text-sm transition-colors ${
              activeTab === tab
                ? 'border-b-2 border-primary-600 text-primary-600'
                : 'text-neutral-600 hover:text-neutral-800'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'Chat' && (
        <>
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-neutral-50">
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.user === 'You' ? 'justify-end' : 'justify-start'}`}>
                {msg.user !== 'You' && (
                  <div className="mr-2">
                    <Avatar size="sm" fallback={msg.user[0].toUpperCase()} />
                  </div>
                )}
                <div className={`max-w-[75%] ${msg.user === 'You' ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                  {msg.user !== 'You' && (
                    <span className="text-xs text-neutral-500 px-1">{msg.user}</span>
                  )}
                  <div className={`px-4 py-2.5 rounded-2xl text-sm ${
                    msg.user === 'You'
                      ? 'bg-violet-600 text-white rounded-tr-sm'
                      : 'bg-white border border-neutral-200 text-neutral-900 rounded-tl-sm shadow-sm'
                  }`}>
                    {msg.text}
                  </div>
                  <span className="text-xs text-neutral-400 px-1">{msg.time}</span>
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          {showEmojiPicker && (
            <div className="px-4 py-2 bg-white border-t border-neutral-100 flex items-center gap-2 overflow-x-auto">
              {QUICK_EMOJIS.map(e => (
                <button
                  key={e}
                  type="button"
                  onClick={() => setMessageText(prev => `${prev}${e}`)}
                  className="w-9 h-9 rounded-xl bg-neutral-100 hover:bg-violet-100 flex items-center justify-center text-lg flex-shrink-0"
                >
                  {e}
                </button>
              ))}
            </div>
          )}

          <div className="p-4 bg-white border-t border-neutral-200">
            <div className="flex items-center gap-2">
              <IconButton aria-label="Share card" icon={<ImageIcon className="w-5 h-5" />} variant="ghost" onClick={() => setShowMediaSheet(true)} />
              <IconButton aria-label="Emoji" icon={<Smile className="w-5 h-5" />} variant="ghost" onClick={() => setShowEmojiPicker(s => !s)} />
              <input
                type="text"
                placeholder="Type a message..."
                value={messageText}
                onChange={e => setMessageText(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && sendMessage()}
                className="flex-1 h-10 px-4 bg-neutral-100 rounded-full text-sm text-neutral-900 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-opacity-20"
              />
              <IconButton aria-label="Send message"
                icon={<Send className="w-5 h-5" />}
                variant="solid"
                onClick={sendMessage}
                className={`${messageText.trim() ? 'bg-violet-600 text-white hover:bg-violet-700' : ''}`}
              />
            </div>
          </div>
        </>
      )}

      {activeTab === 'Prompts' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-neutral-50">
          <p className="text-sm text-neutral-500 text-center py-2">Tap a prompt to share it in chat</p>
          {circle.prompts.map((prompt, i) => (
            <Card
              key={i}
              variant="interactive"
              padding="md"
              onClick={() => {
                setMessageText(prompt.text);
                setActiveTab('Chat');
              }}
            >
              <div className="flex items-start gap-3">
                <span className="text-2xl">{prompt.emoji}</span>
                <p className="text-sm text-neutral-800 font-medium flex-1">{prompt.text}</p>
              </div>
            </Card>
          ))}
        </div>
      )}

      {activeTab === 'Members' && (
        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-neutral-50">
          <p className="text-sm text-neutral-500">{visibleMembers.length} members in this circle · tap a member for safety options</p>
          {visibleMembers.map(member => (
            <Card
              key={member.id}
              variant={member.name === 'You' ? 'default' : 'interactive'}
              padding="md"
              onClick={member.name === 'You' ? undefined : () => setSafetyMember(member.name)}
              className="flex items-center gap-3"
            >
              <AnonymousAvatar size="md" colorScheme={member.scheme} />
              <div className="flex-1">
                <h4 className="font-semibold text-neutral-900">{member.name}</h4>
                <p className="text-sm text-neutral-500">{member.role}</p>
              </div>
              {member.role === 'Admin' && (
                <span className="text-xs bg-violet-100 text-violet-700 font-semibold px-2 py-0.5 rounded-full">Admin</span>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// CHAT SCREENS

export function ChatListScreen() {
  const { navigateTo, appState, updateAppState, liveState } = useAppContext();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 350);
    return () => clearTimeout(t);
  }, []);

  const livePartnerNames = Array.from(new Set([
    ...Object.keys(liveState.threads),
    ...liveState.matches.map(m => m.partner),
  ])).filter(name => !appState.blockedUsers.includes(name));

  const liveChats = livePartnerNames.map(name => {
    const liveThread = liveState.threads[name]?.messages ?? [];
    const last = liveThread[liveThread.length - 1];
    const unread = liveThread.filter(
      m => m.sender !== appState.username && !m.seenBy.includes(appState.username)
    ).length;
    const peer = liveState.peers.find(p => p.username === name);
    const matchInfo = liveState.matches.find(m => m.partner === name);
    const tags = peer?.interests.slice(0, 2) ?? matchInfo?.partnerInterests.slice(0, 2) ?? ['Live Match'];
    return {
      name,
      preview: last?.text ?? last?.iceBreaker ?? 'Matched! Say hello whenever you feel ready.',
      tags,
      time: 'Live',
      scheme: 'cyan' as AvatarScheme,
      unread,
      online: peer?.online ?? true,
      isLive: true,
    };
  });

  const partnerKeys = Array.from(new Set([
    'username_42',
    'night_reader',
    'cosmo_vibes',
    ...Object.keys(appState.chatThreads),
  ])).filter(name => INITIAL_CHAT_PARTNERS[name] && !appState.blockedUsers.includes(name) && !livePartnerNames.includes(name));

  const simChats = partnerKeys.map(name => {
    const meta = INITIAL_CHAT_PARTNERS[name];
    const thread = appState.chatThreads[name] ?? [];
    const last = thread[thread.length - 1];
    const preview = last?.text ?? last?.iceBreaker ?? 'Start a low-pressure chat';
    const unread = appState.readChats.includes(name) ? 0 : meta.unread;
    return {
      name,
      preview,
      tags: meta.tags,
      time: last ? (Date.now() - last.at < 3600000 ? 'Just now' : meta.lastTimeLabel) : meta.lastTimeLabel,
      scheme: meta.scheme,
      unread,
      online: meta.online,
      isLive: false,
    };
  });

  const chats = [...liveChats, ...simChats];

  const studyBlocked = appState.blockedUsers.includes('study_buddy');

  return (
    <div className="h-full bg-white flex flex-col pb-24">
      <div className="px-6 py-6 border-b border-neutral-200">
        <h1 className="text-3xl font-bold text-neutral-900 mb-2">Chats</h1>
        <p className="text-neutral-600 mx-[0px] mt-[-6px] mb-[-8px]">Your conversations</p>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Active Chats */}
        <div className="px-6 py-4">
          <h3 className="text-sm font-semibold text-neutral-500 uppercase tracking-wide mb-3">Active ({loading ? '…' : chats.length})</h3>

          {loading ? (
            <div className="space-y-3" role="status" aria-label="Loading chats">
              {[0, 1, 2].map((i) => <Skeleton key={i} className="h-24 w-full" />)}
            </div>
          ) : chats.length === 0 ? (
            <EmptyState
              icon={<MessageCircle className="w-full h-full" />}
              title="No conversations yet"
              description="Answer an ice breaker in Discovery to start your first anonymous chat."
              action={<Button variant="primary" onClick={() => navigateTo('disc-01')}>Go to Discovery</Button>}
            />
          ) : (
            <div className="space-y-2">
              {chats.map((chat, idx) => (
                <Card
                  key={chat.name}
                  variant="interactive"
                  padding="md"
                  className={chat.isLive || (idx === 0 && chat.unread) ? 'border-l-4 border-l-primary-600' : ''}
                  onClick={() => {
                    updateAppState({
                      activeChatPartner: chat.name,
                      readChats: [...new Set([...appState.readChats, chat.name])],
                    });
                    if (chat.isLive && appState.username) {
                      postLiveChatSeen(appState.username, chat.name);
                    }
                    navigateTo('chat-02');
                  }}
                >
                  <div className="flex items-center gap-3">
                    <AnonymousAvatar size="md" colorScheme={chat.scheme} status={chat.online ? 'online' : undefined} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1 gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <h4 className="font-semibold text-neutral-900 truncate">{chat.name}</h4>
                          {chat.isLive && (
                            <span className="text-[10px] font-bold bg-cyan-100 text-cyan-700 px-1.5 py-0.5 rounded-full">LIVE</span>
                          )}
                        </div>
                        <span className="text-xs text-neutral-500 flex-shrink-0">{chat.time}</span>
                      </div>
                      <p className="text-sm text-neutral-600 truncate">{chat.preview}</p>
                      <div className="flex gap-1 mt-2 flex-wrap">
                        {chat.tags.map((tag) => <Chip key={tag} label={tag} size="sm" />)}
                      </div>
                    </div>
                    {chat.unread > 0 && <Badge count={chat.unread} variant="danger" />}
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Silence Mode */}
        {!studyBlocked && (
          <div className="px-6 py-4 border-t border-neutral-200">
            <h3 className="text-sm font-semibold text-neutral-500 uppercase tracking-wide mb-3 flex items-center gap-2">
              Shared Silence (1)
              <div className="w-2 h-2 bg-cyan-500 rounded-full animate-pulse" />
            </h3>

            <Card
              variant="interactive"
              padding="md"
              className="bg-purple-50 border-purple-200"
              onClick={() => {
                updateAppState({ activeChatPartner: 'study_buddy' });
                navigateTo('chat-03');
              }}
            >
              <div className="flex items-center gap-3">
                <AnonymousAvatar size="md" colorScheme="indigo" status="online" />
                <div className="flex-1">
                  <h4 className="font-semibold text-neutral-900 mb-1">study_buddy</h4>
                  <p className="text-sm text-purple-700 flex items-center gap-1">
                    <Lock className="w-3 h-3" />
                    In silence mode
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-neutral-500">Active now</p>
                </div>
              </div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}

export function ChatThreadScreen() {
  const { navigateTo, goBack, appState, updateAppState, liveState, refreshLiveState } = useAppContext();
  const [showSafety, setShowSafety] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const requestedPartner = appState.activeChatPartner;
  const isLivePartner = Boolean(
    requestedPartner && (
      liveState.threads[requestedPartner] ||
      liveState.matches.some(m => m.partner === requestedPartner) ||
      liveState.peers.some(p => p.username === requestedPartner)
    )
  );

  const partner = isLivePartner
    ? requestedPartner
    : (INITIAL_CHAT_PARTNERS[requestedPartner] ? requestedPartner : 'username_42');

  const livePeer = liveState.peers.find(p => p.username === partner);
  const liveMatch = liveState.matches.find(m => m.partner === partner);

  const partnerMeta = INITIAL_CHAT_PARTNERS[partner] ?? {
    name: partner,
    tags: (livePeer?.interests.slice(0, 2) ?? liveMatch?.partnerInterests.slice(0, 2) ?? ['Campus', 'Match']),
    scheme: 'cyan' as AvatarScheme,
    online: livePeer?.online ?? true,
    unread: 0,
    lastTimeLabel: 'Now',
    replies: [],
  };

  const liveMessages: ChatMessage[] | null = isLivePartner
    ? (liveState.threads[partner]?.messages ?? []).map(m => ({
        id: m.id,
        sender: m.sender === appState.username ? ('me' as const) : ('them' as const),
        text: m.text,
        iceBreaker: m.iceBreaker,
        at: m.at,
        seen: m.seenBy.includes(partner),
      }))
    : null;

  const messages: ChatMessage[] = liveMessages ?? appState.chatThreads[partner] ?? [
    { id: 1, sender: 'them', text: null, iceBreaker: 'What got you interested in joining Kindred?', at: Date.now() - 300000 },
  ];

  const [messageText, setMessageText] = useState('');
  const [typing, setTyping] = useState(false);
  const [showSilencePrompt, setShowSilencePrompt] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const replyIndexRef = useRef(0);
  useEffect(() => () => timers.current.forEach(clearTimeout), [partner]);

  // Mark incoming live messages as seen when viewing this thread.
  useEffect(() => {
    if (!isLivePartner || !appState.username) return;
    const hasUnread = (liveState.threads[partner]?.messages ?? []).some(
      m => m.sender !== appState.username && !m.seenBy.includes(appState.username)
    );
    if (hasUnread) {
      postLiveChatSeen(appState.username, partner).then(() => refreshLiveState());
    }
  }, [isLivePartner, partner, appState.username, liveState.threads, refreshLiveState]);

  const scrollDown = () => setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 50);
  const fmt = (at: number) => {
    const mins = Math.floor((Date.now() - at) / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    return new Date(at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  };

  const sendText = async (text: string) => {
    const value = text.trim();
    if (!value) return;

    if (isLivePartner && appState.username) {
      setMessageText('');
      setShowEmojiPicker(false);
      await postLiveChat(appState.username, partner, value);
      await refreshLiveState();
      scrollDown();
      return;
    }

    const id = Date.now();
    const withMine: ChatMessage[] = [...messages, { id, sender: 'me', text: value, at: Date.now() }];
    updateAppState({
      chatThreads: { ...appState.chatThreads, [partner]: withMine },
    });
    setMessageText('');
    setShowEmojiPicker(false);
    scrollDown();

    const replyText = getDemoReply(partner, value, replyIndexRef.current);
    replyIndexRef.current += 1;

    timers.current.push(setTimeout(() => {
      updateAppState({
        chatThreads: {
          ...appState.chatThreads,
          [partner]: withMine.map(m => (m.id === id ? { ...m, seen: true } : m)),
        },
      });
    }, 650));

    timers.current.push(setTimeout(() => { setTyping(true); scrollDown(); }, 850));
    timers.current.push(setTimeout(() => {
      setTyping(false);
      const withReply: ChatMessage[] = [
        ...withMine.map(m => (m.id === id ? { ...m, seen: true } : m)),
        { id: Date.now() + 1, sender: 'them', text: replyText, at: Date.now() },
      ];
      updateAppState({
        chatThreads: { ...appState.chatThreads, [partner]: withReply },
      });
      scrollDown();
    }, 2400));
  };

  const sendMessage = () => sendText(messageText);
  const starters = ['What are you watching lately?', 'Any underrated recs?', 'Coffee or chai?'];
  const lastMineId = [...messages].reverse().find(m => m.sender === 'me')?.id;
  const isRevealed = appState.revealedTo.includes(partner);
  const partnerRevealedEmail = liveState.revealedToMe[partner];

  return (
    <div className="h-full bg-white flex flex-col relative">
      <SafetySheet open={showSafety} onClose={() => setShowSafety(false)} user={partner} onBlocked={() => navigateTo('chat-01')} />
      <Header
        leftAction={<IconButton aria-label="Back" icon={<ChevronLeft className="w-5 h-5" />} onClick={() => goBack('chat-01')} />}
        rightAction={<IconButton aria-label="Safety options" icon={<MoreVertical className="w-5 h-5" />} onClick={() => setShowSafety(true)} />}
      >
        <div className="flex items-center gap-3 m-[0px] p-[0px]">
          <AnonymousAvatar size="sm" colorScheme={partnerMeta.scheme} status={partnerMeta.online ? 'online' : undefined} />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h2 className="font-semibold text-neutral-900 truncate">{partner}</h2>
              {isLivePartner && (
                <span className="text-[10px] font-bold bg-cyan-100 text-cyan-700 px-1.5 py-0.5 rounded-full">Live</span>
              )}
              {isRevealed && (
                <span className="text-[10px] font-semibold bg-violet-100 text-violet-700 px-1.5 py-0.5 rounded-full">Identity shared</span>
              )}
            </div>
            {partnerRevealedEmail ? (
              <p className="text-[11px] font-medium text-cyan-700 truncate">{partnerRevealedEmail}</p>
            ) : (
              <div className="flex gap-1 mt-0.5">
                {partnerMeta.tags.map(tag => (
                  <Chip key={tag} label={tag} size="sm" />
                ))}
              </div>
            )}
          </div>
        </div>
      </Header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-neutral-50">
        {messages.map((msg) => (
          <div key={msg.id}>
            {msg.iceBreaker ? (
              <div className="bg-blue-50 border border-blue-200 rounded-2xl p-3 max-w-[85%] text-sm">
                <div className="flex items-center gap-2 mb-1 text-blue-700">
                  <span className="text-xl">🧊</span>
                  <span className="font-semibold text-xs uppercase">Ice Breaker</span>
                </div>
                <p className="text-blue-900 font-medium">{msg.iceBreaker}</p>
              </div>
            ) : msg.sender === 'me' ? (
              <div className="flex justify-end">
                <div className="bg-violet-600 text-white rounded-2xl rounded-tr-sm px-4 py-3 max-w-[85%]">
                  <p className="text-sm">{msg.text}</p>
                  <p className="text-xs text-violet-100 mt-1">
                    {fmt(msg.at)}{msg.id === lastMineId && <span> · {msg.seen ? 'Seen' : 'Sent'}</span>}
                  </p>
                </div>
              </div>
            ) : (
              <div className="flex justify-start">
                <div className="bg-white border border-neutral-200 rounded-2xl rounded-tl-sm px-4 py-3 max-w-[85%] shadow-sm">
                  <p className="text-sm text-neutral-900">{msg.text}</p>
                  <p className="text-xs text-neutral-500 mt-1">{fmt(msg.at)}</p>
                </div>
              </div>
            )}
          </div>
        ))}
        {typing && (
          <div className="flex justify-start" role="status" aria-label={`${partner} is typing`}>
            <div className="bg-white border border-neutral-200 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm flex gap-1">
              {[0, 150, 300].map(d => (
                <span key={d} className="w-2 h-2 rounded-full bg-violet-400 animate-bounce" style={{ animationDelay: `${d}ms` }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Conversation starters */}
      {messages.length < 8 && !messageText && (
        <div className="px-4 py-2 border-t border-neutral-100 bg-white flex gap-2 overflow-x-auto">
          {starters.map(st => (
            <Chip key={st} label={st} size="sm" variant="primary" onClick={() => sendText(st)} />
          ))}
        </div>
      )}

      {/* Silence Mode Suggestion */}
      {showSilencePrompt && (
        <div className="px-4 py-2 border-t border-neutral-200 bg-purple-50">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-purple-600" />
              <p className="text-sm text-purple-800">Want to study together in silence?</p>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => navigateTo('chat-03')}>
                Start
              </Button>
              <IconButton aria-label="Dismiss suggestion"
                icon={<X className="w-4 h-4" />}
                size="sm"
                variant="ghost"
                onClick={() => setShowSilencePrompt(false)}
              />
            </div>
          </div>
        </div>
      )}

      {showEmojiPicker && (
        <div className="px-4 py-2 bg-white border-t border-neutral-100 flex items-center gap-2 overflow-x-auto">
          {QUICK_EMOJIS.map(e => (
            <button
              key={e}
              type="button"
              onClick={() => setMessageText(prev => `${prev}${e}`)}
              className="w-9 h-9 rounded-xl bg-neutral-100 hover:bg-violet-100 flex items-center justify-center text-lg flex-shrink-0"
            >
              {e}
            </button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="p-4 bg-white border-t border-neutral-200">
        <div className="flex items-center gap-2">
          <IconButton aria-label="Emoji" icon={<Smile className="w-5 h-5" />} variant="ghost" onClick={() => setShowEmojiPicker(s => !s)} />
          <input
            type="text"
            placeholder="Type a message..."
            value={messageText}
            onChange={e => setMessageText(e.target.value)}
            aria-label="Message"
            maxLength={500}
            onKeyDown={e => e.key === 'Enter' && sendMessage()}
            className="flex-1 h-10 px-4 bg-neutral-100 rounded-full text-sm text-neutral-900 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-opacity-20"
          />
          <IconButton
            aria-label="Send message"
            icon={<Send className="w-5 h-5" />}
            variant="solid"
            onClick={sendMessage}
            className={messageText.trim() ? 'bg-violet-600 text-white hover:bg-violet-700' : ''}
          />
        </div>
      </div>
    </div>
  );
}

export function SilenceModeScreen() {
  const { navigateTo, goBack, appState, showToast, liveEnabled, liveState, refreshLiveState } = useAppContext();
  const [seconds, setSeconds] = useState(45 * 60 + 32);
  const [paused, setPaused] = useState(false);
  const [showOptions, setShowOptions] = useState(false);
  const [showSafety, setShowSafety] = useState(false);
  const [reactions, setReactions] = useState<{ emoji: string; id: number; left: number }[]>([]);
  const lastSeenReactionAt = useRef<number>(0);

  const partnerName = appState.activeChatPartner || 'study_buddy';
  const isLivePartner = Boolean(
    liveEnabled &&
    appState.username &&
    (liveState.peers.some(p => p.username === partnerName) || liveState.matches.some(m => m.partner === partnerName))
  );

  useEffect(() => {
    if (!isLivePartner || !appState.username) return;
    postLiveSilence(appState.username, partnerName, 'join').then(() => refreshLiveState());
    return () => {
      postLiveSilence(appState.username, partnerName, 'leave');
    };
  }, [isLivePartner, appState.username, partnerName, refreshLiveState]);

  useEffect(() => {
    const incoming = liveState.silence[partnerName]?.lastReaction;
    if (incoming && incoming.by !== appState.username && incoming.at > lastSeenReactionAt.current) {
      lastSeenReactionAt.current = incoming.at;
      const id = Date.now() + Math.random();
      const left = 20 + Math.random() * 60;
      setReactions(prev => [...prev, { emoji: incoming.emoji, id, left }]);
      setTimeout(() => {
        setReactions(prev => prev.filter(r => r.id !== id));
      }, 2000);
    }
  }, [liveState.silence, partnerName, appState.username]);

  useEffect(() => {
    if (paused) return;
    const interval = setInterval(() => setSeconds(s => s + 1), 1000);
    return () => clearInterval(interval);
  }, [paused]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  const sendReaction = (emoji: string) => {
    const id = Date.now() + Math.random();
    const left = 20 + Math.random() * 60;
    setReactions(prev => [...prev, { emoji, id, left }]);
    setTimeout(() => {
      setReactions(prev => prev.filter(r => r.id !== id));
    }, 2000);
    if (isLivePartner && appState.username) {
      postLiveSilence(appState.username, partnerName, 'react', emoji);
    }
  };

  return (
    <div className="h-full bg-gradient-to-br from-purple-500 to-indigo-600 flex flex-col relative">
      <SafetySheet
        open={showSafety}
        onClose={() => setShowSafety(false)}
        user={partnerName}
        onBlocked={() => navigateTo('chat-01')}
      />
      <Header
        transparent
        leftAction={<IconButton aria-label="Back" icon={<ChevronLeft className="w-5 h-5 text-white" />} onClick={() => goBack('chat-02')} />}
        rightAction={<IconButton aria-label="More options" icon={<MoreVertical className="w-5 h-5 text-white" />} onClick={() => setShowOptions(true)} />}
      />

      <BottomSheet open={showOptions} onClose={() => setShowOptions(false)} title="Silence session options">
        <h2 className="text-xl font-bold text-neutral-900">Shared Silence</h2>
        <p className="text-sm text-neutral-600">Quietly co-working with {partnerName}. No notifications or read receipts are sent.</p>
        <div className="space-y-2">
          <Button
            variant="secondary"
            fullWidth
            onClick={() => {
              setPaused(p => !p);
              setShowOptions(false);
              showToast(paused ? 'Timer resumed' : 'Timer paused');
            }}
          >
            {paused ? 'Resume timer' : 'Pause timer'}
          </Button>
          <Button
            variant="secondary"
            fullWidth
            onClick={() => {
              setSeconds(0);
              setShowOptions(false);
              showToast('Session timer reset to 00:00');
            }}
          >
            Reset timer
          </Button>
          <Button
            variant="ghost"
            fullWidth
            onClick={() => {
              setShowOptions(false);
              setShowSafety(true);
            }}
          >
            Report or block {partnerName}
          </Button>
        </div>
        <Button variant="ghost" fullWidth onClick={() => setShowOptions(false)}>Close</Button>
      </BottomSheet>

      {/* Floating reactions */}
      {reactions.map((r) => (
        <div
          key={r.id}
          className="absolute text-4xl animate-bounce pointer-events-none"
          style={{ bottom: '200px', left: `${r.left}%`, zIndex: 20 }}
        >
          {r.emoji}
        </div>
      ))}

      <div className="flex-1 flex flex-col justify-center items-center p-6 text-white">
        <div className="w-40 h-40 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mb-8 border-4 border-white/30 shadow-2xl">
          <Lock className="w-20 h-20 text-white" />
        </div>

        <h1 className="text-3xl font-bold mb-2">Shared Silence</h1>
        <p className="text-purple-100 mb-8 text-center max-w-sm">
          You're both here, studying in comfortable silence
        </p>

        <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl w-full max-w-xs p-[24px] mx-[0px] mt-[-12px] mb-[24px]">
          <div className="flex items-center gap-4 justify-center text-white">
            <Clock className="w-8 h-8 text-white/80" />
            <div>
              <div className="text-4xl font-bold tabular-nums">{formatTime(seconds)}</div>
              <div className="text-sm text-purple-200 text-center">
                {paused ? 'Paused' : 'Time together'}
              </div>
            </div>
          </div>
        </div>

        {/* Two participants */}
        <div className="flex items-center gap-6 mb-8">
          <div className="flex flex-col items-center gap-2">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
              <AnonymousAvatar size="sm" colorScheme="violet" />
            </div>
            <span className="text-xs text-white/80">You</span>
          </div>
          <div className="text-white/50 text-lg">•••</div>
          <div className="flex flex-col items-center gap-2">
            <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
              <AnonymousAvatar size="sm" colorScheme="indigo" />
            </div>
            <span className="text-xs text-white/80">{partnerName}</span>
          </div>
        </div>

        <div className="flex gap-4 mb-8">
          {['👍', '☕', '📚'].map(emoji => (
            <button
              key={emoji}
              type="button"
              onClick={() => sendReaction(emoji)}
              className="w-14 h-14 bg-white/20 hover:bg-white/30 active:scale-95 backdrop-blur-sm rounded-full flex items-center justify-center text-2xl transition-all"
            >
              {emoji}
            </button>
          ))}
        </div>

        <Button
          variant="secondary"
          size="lg"
          onClick={() => goBack('chat-02')}
        >
          End Session
        </Button>

        <p className="text-xs text-purple-200 text-center max-w-sm mx-[0px] mt-[18px] mb-[0px]">
          You can leave anytime. They'll see you disconnected but won't get a notification.
        </p>
      </div>
    </div>
  );
}
