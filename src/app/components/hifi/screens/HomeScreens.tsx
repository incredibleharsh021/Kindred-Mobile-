import { Button, Card, AnonymousAvatar, Chip, Badge, Alert, BottomSheet, Textarea } from '../HiFiComponents';
import { MessageCircle, Users, Sparkles, ChevronRight, Plus } from 'lucide-react';
import { useState } from 'react';
import { useAppContext } from '../../../context/AppContext';
import {
  BASE_CIRCLES,
  DISCOVERY_CANDIDATES,
  INITIAL_CHAT_PARTNERS,
  MOOD_BOARD_POSTS,
  MoodPost,
} from '../../../data/campusData';

// Inline SVG mood faces for the home header (compact)
function HomeMoodFace({ type }: { type: string }) {
  switch (type) {
    case 'Happy':
      return (
        <svg viewBox="0 0 28 28" fill="none" className="w-7 h-7">
          <circle cx="14" cy="14" r="12" fill="white" fillOpacity="0.2" />
          <circle cx="10" cy="11.5" r="1.8" fill="white" />
          <circle cx="18" cy="11.5" r="1.8" fill="white" />
          <path d="M8 16.5 Q14 21 20 16.5" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'Calm':
      return (
        <svg viewBox="0 0 28 28" fill="none" className="w-7 h-7">
          <circle cx="14" cy="14" r="12" fill="white" fillOpacity="0.2" />
          <path d="M8 11.5 Q10 9.5 12 11.5" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M16 11.5 Q18 9.5 20 11.5" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M9.5 17 Q14 20 18.5 17" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'Down':
      return (
        <svg viewBox="0 0 28 28" fill="none" className="w-7 h-7">
          <circle cx="14" cy="14" r="12" fill="white" fillOpacity="0.2" />
          <circle cx="10" cy="12" r="1.8" fill="white" />
          <circle cx="18" cy="12" r="1.8" fill="white" />
          <path d="M9 19.5 Q14 16 19 19.5" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'Anxious':
      return (
        <svg viewBox="0 0 28 28" fill="none" className="w-7 h-7">
          <circle cx="14" cy="14" r="12" fill="white" fillOpacity="0.2" />
          <circle cx="10" cy="12" r="2.2" stroke="white" strokeWidth="1.5" fill="none" />
          <circle cx="10" cy="12" r="1" fill="white" />
          <circle cx="18" cy="12" r="2.2" stroke="white" strokeWidth="1.5" fill="none" />
          <circle cx="18" cy="12" r="1" fill="white" />
          <path d="M8.5 18 Q10.5 16.5 12.5 18 Q14.5 19.5 16.5 18 Q18.5 16.5 19.5 18" stroke="white" strokeWidth="1.5" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'Thoughtful':
      return (
        <svg viewBox="0 0 28 28" fill="none" className="w-7 h-7">
          <circle cx="14" cy="14" r="12" fill="white" fillOpacity="0.2" />
          <circle cx="10" cy="12" r="1.8" fill="white" />
          <circle cx="18" cy="12" r="2" fill="white" />
          <path d="M9 17.5 Q14 19.5 19 17.5" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      );
    default:
      return null;
  }
}

export function HomeScreen() {
  const { navigateTo, appState, updateAppState, liveState } = useAppContext();

  const moods: { label: 'Happy' | 'Calm' | 'Down' | 'Anxious' | 'Thoughtful'; color: string }[] = [
    { label: 'Happy',      color: 'from-yellow-400/40 to-yellow-500/40' },
    { label: 'Calm',       color: 'from-sky-400/40 to-sky-500/40' },
    { label: 'Down',       color: 'from-slate-400/40 to-slate-500/40' },
    { label: 'Anxious',    color: 'from-amber-400/40 to-amber-500/40' },
    { label: 'Thoughtful', color: 'from-violet-400/40 to-violet-500/40' },
  ];

  const liveMatchCards = liveState.matches.map(m => {
    const overlap = m.partnerInterests.filter(i => appState.selectedInterests.includes(i));
    return {
      id: `live:${m.partner}`,
      username: m.partner,
      score: Math.min(96, 80 + overlap.length * 4),
      sharedInterests: overlap.length > 0 ? overlap : (m.partnerInterests.length > 0 ? m.partnerInterests.slice(0, 3) : ['Movies', 'Music']),
      scheme: 'cyan' as const,
      status: m.bothAnswered ? ('new' as const) : ('ice-breaker' as const),
      targetScreen: m.bothAnswered ? 'disc-09' : m.myAnswer ? 'disc-08' : 'disc-07',
      isLive: true,
    };
  });

  const simMatchCards = DISCOVERY_CANDIDATES.slice(0, 2)
    .filter(c => !appState.blockedUsers.includes(c.username) && !liveMatchCards.some(lm => lm.username === c.username))
    .map((c, idx) => {
      const overlap = c.interests.filter(i => appState.selectedInterests.includes(i));
      const sharedInterests = overlap.length > 0 ? overlap : c.interests.slice(0, 3);
      return {
        id: c.id,
        username: c.username,
        score: Math.min(95, c.baseScore + overlap.length * 4),
        sharedInterests,
        scheme: c.scheme,
        status: idx === 0 ? ('ice-breaker' as const) : ('new' as const),
        targetScreen: idx === 0 ? 'disc-07' : 'disc-04',
        isLive: false,
      };
    });

  const recentMatches = [...liveMatchCards, ...simMatchCards].slice(0, 3);

  const liveChatCards = Object.values(liveState.threads)
    .filter(t => !appState.blockedUsers.includes(t.partner))
    .map(t => {
      const last = t.messages[t.messages.length - 1];
      const unseen = t.messages.filter(m => m.sender !== appState.username && !m.seenBy.includes(appState.username)).length;
      const peer = liveState.peers.find(p => p.username === t.partner);
      return {
        name: t.partner,
        preview: last?.text ?? last?.iceBreaker ?? 'Start chatting',
        tags: (peer?.interests.slice(0, 2) ?? ['Campus', 'Match']),
        time: 'Live',
        unread: unseen,
        scheme: 'cyan' as const,
        online: peer?.online ?? true,
        isLive: true,
      };
    });

  const simChatCards = ['username_42', 'night_reader']
    .filter(name => !appState.blockedUsers.includes(name) && !liveChatCards.some(lc => lc.name === name))
    .map(name => {
      const meta = INITIAL_CHAT_PARTNERS[name];
      const thread = appState.chatThreads[name] ?? [];
      const last = thread[thread.length - 1];
      const preview = last?.text ?? last?.iceBreaker ?? 'Start a low-pressure chat';
      const unread = appState.readChats.includes(name) ? 0 : meta.unread;
      return {
        name,
        preview,
        tags: meta.tags,
        time: meta.lastTimeLabel,
        unread,
        scheme: meta.scheme,
        online: meta.online,
        isLive: false,
      };
    });

  const activeChats = [...liveChatCards, ...simChatCards].slice(0, 3);

  const activeCircleIds = ['sci-fi', 'night-owls', ...appState.createdCircleIds].filter(id => {
    const circle = BASE_CIRCLES[id];
    return circle && !appState.leftCircles.includes(circle.name);
  });
  const featuredCircle = activeCircleIds.length > 0 ? BASE_CIRCLES[activeCircleIds[0]] : null;

  const username = appState.username || 'night_owl';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="h-full bg-gradient-to-br from-violet-50 to-neutral-50 overflow-y-auto pb-24">
      {/* Header */}
      <div className="bg-gradient-to-br from-violet-600 via-violet-700 to-cyan-600 px-6 pt-14 pb-10 text-white shadow-lg">
        <div className="flex items-center justify-between mb-6">
          <div className="flex-1">
            <h1 className="text-3xl font-bold mb-2 drop-shadow-sm">{greeting}, {username}</h1>
            <p className="text-white/90 text-base font-medium">
              {appState.selectedMood ? `Feeling ${appState.selectedMood} today — tap to update` : 'How are you feeling today?'}
            </p>
          </div>
        </div>

        {/* Mood pills */}
        <div className="flex gap-2.5 mt-4 overflow-x-auto pb-2 -mx-2 px-2">
          {moods.map((mood) => {
            const isActive = appState.selectedMood === mood.label;
            return (
              <button
                key={mood.label}
                type="button"
                onClick={() => {
                  updateAppState({ selectedMood: mood.label, moodBoardFilter: mood.label });
                  navigateTo('home-02');
                }}
                className={`flex-shrink-0 w-[64px] h-[64px] bg-gradient-to-br ${mood.color} hover:bg-white/30 backdrop-blur-md rounded-2xl flex flex-col items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95 border shadow-lg gap-1 ${
                  isActive ? 'border-white ring-2 ring-white/70 scale-105' : 'border-white/20'
                }`}
              >
                <HomeMoodFace type={mood.label} />
                <span className="text-[9px] font-semibold text-white/95 uppercase tracking-wide">{mood.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-6 -mt-6 space-y-6 pb-6">
        {/* Primary CTA Card */}
        <Card padding="lg" className="shadow-xl bg-gradient-to-br from-white via-violet-50/30 to-cyan-50/30 border-violet-100 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-violet-400/10 to-transparent rounded-full -mr-16 -mt-16" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-gradient-to-br from-cyan-400/10 to-transparent rounded-full -ml-12 -mb-12" />

          <div className="text-center space-y-5 relative">
            <div className="w-20 h-20 mx-auto bg-gradient-to-br from-violet-400 to-cyan-500 rounded-3xl flex items-center justify-center shadow-lg shadow-violet-500/30">
              <Sparkles className="w-10 h-10 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-neutral-900 mb-2">Find Someone Like You</h2>
              <p className="text-neutral-600 text-base">Match based on shared interests</p>
            </div>
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={() => navigateTo('disc-01')}
              className="shadow-lg shadow-primary-500/30"
            >
              Start Matching
            </Button>
          </div>
        </Card>

        {/* ── Your Matches ───────────────────────────────── */}
        {recentMatches.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold text-neutral-900">Your Matches</h3>
                <span className="text-xs font-bold bg-gradient-to-r from-violet-500 to-cyan-500 text-white px-2 py-0.5 rounded-full">
                  {recentMatches.length}
                </span>
              </div>
              <button
                type="button"
                onClick={() => navigateTo('disc-06')}
                className="text-sm font-semibold text-primary-600 hover:text-primary-700 flex items-center gap-1 transition-colors"
              >
                See all
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              {recentMatches.map((match) => (
                <Card
                  key={match.id}
                  variant="interactive"
                  padding="md"
                  onClick={() => {
                    updateAppState({ activeMatchId: match.id });
                    navigateTo(match.targetScreen);
                  }}
                  className="border-l-4 border-l-violet-400 bg-gradient-to-r from-violet-50/50 to-white relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-violet-400/5 to-transparent rounded-full -mr-10 -mt-10 pointer-events-none" />

                  <div className="flex items-center gap-3 relative">
                    <div className="relative">
                      <AnonymousAvatar size="md" colorScheme={match.scheme} />
                      {match.status === 'new' && (
                        <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-cyan-500 border-2 border-white rounded-full" />
                      )}
                      {match.status === 'ice-breaker' && (
                        <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-violet-500 border-2 border-white rounded-full animate-pulse" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <h4 className="font-semibold text-neutral-900 text-sm">{match.username}</h4>
                      </div>
                      <div className="flex items-center gap-1 flex-wrap">
                        {match.sharedInterests.slice(0, 2).map(tag => (
                          <Chip key={tag} label={tag} size="sm" selected variant="primary" />
                        ))}
                        {match.sharedInterests.length > 2 && (
                          <span className="text-xs text-neutral-400">+{match.sharedInterests.length - 2}</span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                      <div className={`flex items-center gap-1 rounded-full text-xs font-semibold ${match.status === 'ice-breaker' ? 'bg-violet-100 text-violet-700' : 'bg-cyan-100 text-cyan-700'} px-[8px] py-[4px] mx-[0px] mt-[0px] mb-[12px]`}>
                        {match.status === 'ice-breaker' ? (
                          <><Sparkles className="w-3 h-3" /> Break ice</>
                        ) : (
                          <><MessageCircle className="w-3 h-3" fill="currentColor" /> New</>
                        )}
                      </div>
                      <ChevronRight className="w-4 h-4 text-neutral-400" />
                    </div>
                  </div>

                  {/* Mini match bar */}
                  <div className="mt-3 flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-neutral-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-violet-500 to-cyan-500 rounded-full"
                        style={{ width: `${match.score}%` }}
                      />
                    </div>
                    <span className="text-xs text-neutral-400 font-medium flex-shrink-0">Compatibility</span>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Active Chats */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-neutral-900">Active Chats</h3>
            <button
              type="button"
              onClick={() => navigateTo('chat-01')}
              className="text-sm font-semibold text-primary-600 hover:text-primary-700 flex items-center gap-1 transition-colors"
            >
              See all
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {activeChats.length === 0 ? (
            <Card padding="md" className="text-center">
              <p className="text-sm text-neutral-600 mb-3">No active conversations yet.</p>
              <Button variant="secondary" size="sm" onClick={() => navigateTo('disc-01')}>Discover someone new</Button>
            </Card>
          ) : (
            <div className="space-y-3">
              {activeChats.map((chat) => (
                <Card
                  key={chat.name}
                  variant="interactive"
                  padding="md"
                  onClick={() => {
                    updateAppState({
                      activeChatPartner: chat.name,
                      readChats: [...new Set([...appState.readChats, chat.name])],
                    });
                    navigateTo('chat-02');
                  }}
                  className={chat.unread > 0 ? 'border-l-4 border-l-primary-500' : ''}
                >
                  <div className="flex items-center gap-3">
                    <AnonymousAvatar
                      size="md"
                      colorScheme={chat.scheme}
                      status={chat.online ? 'online' : undefined}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-semibold text-neutral-900">{chat.name}</h4>
                        {chat.unread > 0 && <Badge count={chat.unread} variant="danger" />}
                      </div>
                      <p className="text-sm text-neutral-600 truncate">{chat.preview}</p>
                      <div className="flex gap-1 mt-2">
                        {chat.tags.map((tag) => (
                          <Chip key={tag} label={tag} size="sm" />
                        ))}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="text-xs text-neutral-400 font-medium">{chat.time}</span>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Your Circles */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-neutral-900">Your Circles</h3>
            <button
              type="button"
              onClick={() => navigateTo('circ-01')}
              className="text-sm font-semibold text-primary-600 hover:text-primary-700 flex items-center gap-1 transition-colors"
            >
              Explore
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {featuredCircle ? (
            <Card
              variant="interactive"
              padding="md"
              onClick={() => {
                updateAppState({ activeCircleId: featuredCircle.id });
                navigateTo('circ-02');
              }}
              className="bg-gradient-to-br from-white to-violet-50/30 border-violet-100 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-violet-400/10 to-transparent rounded-full -mr-12 -mt-12" />
              <div className="space-y-3 relative">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h4 className="font-bold text-neutral-900 mb-1 text-base">{featuredCircle.name}</h4>
                    <div className="flex items-center gap-2 text-sm text-neutral-600">
                      <Users className="w-4 h-4" />
                      <span>{featuredCircle.members.length} members</span>
                      <span>•</span>
                      <MessageCircle className="w-4 h-4" />
                      <span>{featuredCircle.unread} new</span>
                    </div>
                  </div>
                  <Badge count={featuredCircle.unread} variant="primary" />
                </div>
                <div className="flex gap-2">
                  {featuredCircle.tags.map(tag => (
                    <Chip key={tag} label={tag} size="sm" selected variant="primary" />
                  ))}
                </div>
              </div>
            </Card>
          ) : (
            <Card variant="interactive" padding="md" onClick={() => navigateTo('circ-01')} className="text-center">
              <p className="text-sm text-neutral-600">You left your circles. Tap to explore or rejoin.</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

const MOOD_FILTERS: { id: 'All' | 'Happy' | 'Calm' | 'Down' | 'Anxious' | 'Thoughtful'; label: string; emoji: string; gradient: string }[] = [
  { id: 'All',        label: 'All',            emoji: '✨', gradient: 'from-violet-400 to-cyan-500' },
  { id: 'Happy',      label: '😊 Happy',      emoji: '😊', gradient: 'from-yellow-400 to-yellow-500' },
  { id: 'Calm',       label: '😌 Calm',       emoji: '😌', gradient: 'from-sky-400 to-sky-500' },
  { id: 'Down',       label: '😔 Down',       emoji: '😔', gradient: 'from-slate-400 to-slate-500' },
  { id: 'Anxious',    label: '😰 Anxious',    emoji: '😰', gradient: 'from-amber-400 to-amber-500' },
  { id: 'Thoughtful', label: '🤔 Thoughtful', emoji: '🤔', gradient: 'from-violet-400 to-violet-500' },
];

export function MoodBoardScreen() {
  const { navigateTo, appState, updateAppState, showToast } = useAppContext();
  const [showCompose, setShowCompose] = useState(false);
  const [noteText, setNoteText] = useState('');

  const activeFilter = appState.moodBoardFilter || 'Happy';
  const allPosts: MoodPost[] = [...appState.userMoodPosts, ...MOOD_BOARD_POSTS];
  const visiblePosts = activeFilter === 'All'
    ? allPosts
    : allPosts.filter(p => p.mood === activeFilter);

  const activeMoodMeta = MOOD_FILTERS.find(m => m.id === activeFilter) ?? MOOD_FILTERS[1];

  const handlePublishNote = () => {
    const trimmed = noteText.trim();
    if (trimmed.length < 5) return;
    const moodForNote = (activeFilter === 'All'
      ? (appState.selectedMood as MoodPost['mood'] | null) ?? 'Thoughtful'
      : activeFilter) as MoodPost['mood'];
    const emoji = MOOD_FILTERS.find(m => m.id === moodForNote)?.emoji ?? '✨';
    const newPost: MoodPost = {
      id: `user-${Date.now()}`,
      mood: moodForNote,
      emoji,
      time: 'Just now',
      text: trimmed,
      tags: appState.selectedInterests.slice(0, 3),
    };
    updateAppState({
      userMoodPosts: [newPost, ...appState.userMoodPosts],
      selectedMood: moodForNote,
      moodBoardFilter: moodForNote,
    });
    setNoteText('');
    setShowCompose(false);
    showToast('Shared anonymously on the Feeling Board');
  };

  return (
    <div className="h-full bg-white flex flex-col relative">
      {/* Header */}
      <div className="px-6 py-6 bg-gradient-to-br from-purple-50 to-white border-b border-neutral-200 flex items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-neutral-900 mb-1">Feeling Board</h1>
          <p className="text-neutral-600 text-sm">See who shares similar feelings today</p>
        </div>
        <Button size="sm" variant="secondary" icon={<Plus className="w-4 h-4" />} onClick={() => setShowCompose(true)}>
          Share
        </Button>
      </div>

      {/* Mood Filter */}
      <div className="px-6 py-4 border-b border-neutral-200 bg-white">
        <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-3">Filter by mood</p>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-0.5 px-0.5">
          {MOOD_FILTERS.map((mood) => (
            <Chip
              key={mood.id}
              label={mood.label}
              selected={activeFilter === mood.id}
              onClick={() => updateAppState({ moodBoardFilter: mood.id })}
              variant="primary"
            />
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto space-y-4 px-[24px] pt-[24px] pb-[96px]">
        <div className="flex items-center gap-2 text-sm text-neutral-600">
          <Users className="w-5 h-5 text-primary-600" />
          <span>
            {visiblePosts.length} {visiblePosts.length === 1 ? 'person' : 'people'} feeling {activeFilter === 'All' ? 'open to connect' : activeFilter.toLowerCase()} (Anonymous)
          </span>
        </div>

        {visiblePosts.map((post) => {
          const postMeta = MOOD_FILTERS.find(m => m.id === post.mood) ?? activeMoodMeta;
          return (
            <Card
              key={post.id}
              variant="interactive"
              padding="md"
              onClick={() => navigateTo('disc-01')}
            >
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 bg-gradient-to-br ${postMeta.gradient} rounded-full flex items-center justify-center text-xl shadow-sm`}>
                    {post.emoji}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-neutral-900">Anonymous Student</h4>
                    <p className="text-xs text-neutral-500">{post.time} · {post.mood}</p>
                  </div>
                </div>
                <p className="text-sm text-neutral-700 leading-relaxed">
                  "{post.text}"
                </p>
                <div className="flex flex-wrap gap-2">
                  {post.tags.map(tag => (
                    <Chip key={tag} label={tag} size="sm" />
                  ))}
                </div>
              </div>
            </Card>
          );
        })}

        <Alert variant="info">
          <p className="text-sm">
            All users on the feeling board remain anonymous until you match. Your identity is always protected.
          </p>
        </Alert>
      </div>

      <BottomSheet open={showCompose} onClose={() => setShowCompose(false)} title="Share anonymously">
        <h2 className="text-xl font-bold text-neutral-900">Share how you feel</h2>
        <p className="text-sm text-neutral-600">Posted anonymously to your campus Feeling Board for 24 hours.</p>
        <Textarea
          label="Your note"
          placeholder="e.g., Taking a breather between lectures — anyone up for quiet tea talk?"
          value={noteText}
          onChange={e => setNoteText(e.target.value)}
          maxLength={200}
          helper={`${noteText.trim().length}/200 characters (min 5)`}
        />
        <div className="flex gap-3">
          <Button variant="ghost" fullWidth onClick={() => setShowCompose(false)}>Cancel</Button>
          <Button variant="primary" fullWidth disabled={noteText.trim().length < 5} onClick={handlePublishNote}>
            Post anonymously
          </Button>
        </div>
      </BottomSheet>
    </div>
  );
}

export function MoodReflectionScreen() {
  const { navigateTo, appState, updateAppState } = useAppContext();
  const mood = (appState.selectedMood as 'Happy' | 'Calm' | 'Down' | 'Anxious' | 'Thoughtful') || 'Happy';

  const moodConfig: Record<string, { color: string; emoji: string; count: number }> = {
    Happy:      { color: 'from-yellow-400 to-yellow-500', emoji: '😊', count: 12 },
    Calm:       { color: 'from-sky-400 to-sky-500',         emoji: '😌', count: 8  },
    Down:       { color: 'from-slate-400 to-slate-500',     emoji: '😔', count: 5  },
    Anxious:    { color: 'from-amber-400 to-amber-500',     emoji: '😰', count: 9  },
    Thoughtful: { color: 'from-violet-400 to-violet-500',   emoji: '🤔', count: 7  },
  };

  const config = moodConfig[mood] || moodConfig.Happy;

  return (
    <div className="h-full bg-gradient-to-br from-cyan-50 via-white to-blue-50 flex flex-col justify-center p-6">
      <div className="text-center space-y-6">
        {/* Selected mood display */}
        <div className={`w-32 h-32 mx-auto bg-gradient-to-br ${config.color} rounded-3xl flex flex-col items-center justify-center shadow-xl gap-2`}>
          <span className="text-5xl">{config.emoji}</span>
        </div>

        <div>
          <h1 className="text-2xl font-bold text-neutral-900 mb-2">You selected: {mood}</h1>
          <p className="text-neutral-600">Great! We found {config.count} people feeling similar today.</p>
        </div>

        <div className="bg-cyan-50 border border-cyan-200 rounded-xl px-4 py-3 mx-auto max-w-sm">
          <p className="text-sm text-cyan-800 text-center">
            Your mood is shared anonymously and never tied to your identity.
          </p>
        </div>

        <div className="space-y-3 max-w-sm mx-auto w-full">
          <Button
            variant="primary"
            size="lg"
            fullWidth
            onClick={() => {
              updateAppState({ moodBoardFilter: mood });
              navigateTo('home-02');
            }}
          >
            See Feeling Board
          </Button>
          <Button
            variant="secondary"
            size="lg"
            fullWidth
            onClick={() => navigateTo('disc-01')}
          >
            Continue to Matching
          </Button>
          <Button
            variant="ghost"
            size="lg"
            fullWidth
            onClick={() => navigateTo('home-01')}
          >
            Skip for now
          </Button>
        </div>
      </div>
    </div>
  );
}
