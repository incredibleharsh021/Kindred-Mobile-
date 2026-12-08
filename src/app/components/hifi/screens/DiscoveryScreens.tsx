import { Button, Card, AnonymousAvatar, Chip, Alert, IconButton, LoadingSpinner, Toggle, BottomSheet } from '../HiFiComponents';
import { Logo } from '../Logo';
import { MessageCircle, X, Sparkles, Clock, Check, TrendingUp, Users, Shield, RefreshCw, ChevronLeft, Send, Lock, SlidersHorizontal, Undo2, HelpCircle } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { useAppContext } from '../../../context/AppContext';
import {
  AvatarScheme,
  DISCOVERY_CANDIDATES,
  ICE_BREAKER_PROMPTS,
  INITIAL_CHAT_PARTNERS,
} from '../../../data/campusData';
import {
  postLiveChat,
  postLiveIceBreaker,
  postLiveMatchAction,
} from '../../../lib/liveSync';

export interface UnifiedCandidate {
  id: string;
  username: string;
  year: string;
  mood: string;
  scheme: AvatarScheme;
  interests: string[];
  activityNote: string;
  baseScore: number;
  isLive: boolean;
  online?: boolean;
}

function buildUnifiedCandidates(
  appState: ReturnType<typeof useAppContext>['appState'],
  liveState: ReturnType<typeof useAppContext>['liveState'],
  excludeSkipped = true,
): UnifiedCandidate[] {
  const liveUsernames = new Set(liveState.peers.map(p => p.username));
  const matchedPartners = new Set(liveState.matches.map(m => m.partner));

  const livePool: UnifiedCandidate[] = liveState.peers
    .filter(p => !matchedPartners.has(p.username))
    .map((p, idx) => ({
      id: `live:${p.username}`,
      username: p.username,
      year: 'Campus',
      mood: p.mood || 'Calm',
      scheme: (['cyan', 'violet', 'teal', 'indigo'] as AvatarScheme[])[idx % 4],
      interests: p.interests.length > 0 ? p.interests : ['Movies', 'Music', 'Coffee'],
      activityNote: p.online ? 'Active in another browser right now.' : 'On your campus right now.',
      baseScore: 78,
      isLive: true,
      online: p.online,
    }));

  const simPool: UnifiedCandidate[] = DISCOVERY_CANDIDATES
    .filter(c => !liveUsernames.has(c.username) && !matchedPartners.has(c.username))
    .map(c => ({ ...c, isLive: false }));

  const combined = [...livePool, ...simPool];
  const { discoveryFilters, blockedUsers, skippedMatchIds, selectedMood, selectedInterests } = appState;
  const userSet = new Set(selectedInterests.map(i => i.toLowerCase()));

  return combined.filter(c => {
    if (blockedUsers.includes(c.username)) return false;
    if (excludeSkipped && (skippedMatchIds.includes(c.id) || liveState.skipped.includes(c.username))) return false;
    if (!c.isLive && discoveryFilters.year !== 'Any' && c.year !== discoveryFilters.year) return false;
    if (discoveryFilters.sameMoodOnly && selectedMood && c.mood !== selectedMood) return false;
    const overlapCount = c.interests.filter(i => userSet.has(i.toLowerCase())).length;
    if (!c.isLive && discoveryFilters.sharedInterestsMin > 1 && overlapCount < discoveryFilters.sharedInterestsMin) return false;
    return true;
  });
}

function resolveCandidateById(
  id: string,
  liveState: ReturnType<typeof useAppContext>['liveState'],
): UnifiedCandidate {
  if (id.startsWith('live:')) {
    const uname = id.slice(5);
    const livePeer = liveState.peers.find(p => p.username === uname);
    const liveMatch = liveState.matches.find(m => m.partner === uname);
    if (livePeer || liveMatch) {
      return {
        id,
        username: uname,
        year: 'Campus',
        mood: livePeer?.mood || liveMatch?.partnerMood || 'Calm',
        scheme: 'cyan',
        interests: livePeer?.interests ?? liveMatch?.partnerInterests ?? ['Movies', 'Music', 'Coffee'],
        activityNote: 'Active in another browser right now.',
        baseScore: 80,
        isLive: true,
        online: livePeer?.online ?? true,
      };
    }
  }
  const sim = DISCOVERY_CANDIDATES.find(c => c.id === id) ?? DISCOVERY_CANDIDATES[0];
  return { ...sim, isLive: false };
}

function splitCandidateInterests(candidate: UnifiedCandidate, userInterests: string[]) {
  const userLower = new Set(userInterests.map(i => i.toLowerCase()));
  const shared = candidate.interests.filter(i => userLower.has(i.toLowerCase()));
  const effectiveShared = shared.length > 0 ? shared : candidate.interests.slice(0, 3);
  const unique = candidate.interests.filter(i => !effectiveShared.includes(i));
  const score = Math.min(96, candidate.baseScore + shared.length * 4);
  return { shared: effectiveShared, unique: unique.length > 0 ? unique : ['Photography', 'Hiking'], score };
}

export function DiscoveryHomeScreen() {
  const { navigateTo, appState, updateAppState, showToast, liveState } = useAppContext();
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const filters = appState.discoveryFilters;
  const setFilters = (f: Partial<typeof filters>) => updateAppState({ discoveryFilters: { ...filters, ...f } });
  const activeCount = (filters.year !== 'Any' ? 1 : 0) + (filters.sameMoodOnly ? 1 : 0) + (filters.sharedInterestsMin > 1 ? 1 : 0);

  const matchingPool = buildUnifiedCandidates(appState, liveState, true);

  const handleStart = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      const next = matchingPool[0] ?? resolveCandidateById(DISCOVERY_CANDIDATES[0].id, liveState);
      if (next) {
        updateAppState({ activeMatchId: next.id });
      } else {
        showToast('No matches available right now — try resetting filters');
      }
      navigateTo('disc-02');
    }, 650);
  };

  return (
    <div className="h-full relative bg-gradient-to-br from-violet-50 via-white to-cyan-50 flex flex-col justify-center px-[24px] pt-[24px] pb-[72px] overflow-y-auto">
      <button
        type="button"
        onClick={() => setShowFilters(true)}
        className="absolute top-4 right-4 flex items-center gap-1.5 h-9 px-3 rounded-full bg-white border border-violet-200 text-sm font-medium text-violet-700 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
      >
        <SlidersHorizontal className="w-4 h-4" /> Filters{activeCount > 0 && <span className="ml-1 bg-violet-600 text-white rounded-full text-xs w-5 h-5 flex items-center justify-center">{activeCount}</span>}
      </button>
      <BottomSheet open={showFilters} onClose={() => setShowFilters(false)} title="Discovery filters">
        <h2 className="text-xl font-bold text-neutral-900">Discovery filters</h2>
        <div>
          <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-2">Year of study</p>
          <div className="flex flex-wrap gap-2">
            {(['Any', '1st', '2nd', '3rd', '4th+'] as const).map(y => (
              <Chip key={y} label={y} variant="primary" selected={filters.year === y} onClick={() => setFilters({ year: y })} />
            ))}
          </div>
        </div>
        <div>
          <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide mb-2">Minimum shared interests</p>
          <div className="flex gap-2">
            {[1, 2, 3].map(n => (
              <Chip key={n} label={`${n}+`} variant="primary" selected={filters.sharedInterestsMin === n} onClick={() => setFilters({ sharedInterestsMin: n })} />
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-semibold text-sm text-neutral-900">Similar mood only</p>
            <p className="text-xs text-neutral-500">Match people feeling like you today</p>
          </div>
          <Toggle on={filters.sameMoodOnly} onToggle={() => setFilters({ sameMoodOnly: !filters.sameMoodOnly })} label="Similar mood only" />
        </div>
        <p className="text-xs text-neutral-500">
          {matchingPool.length} {matchingPool.length === 1 ? 'person' : 'people'} match your current filters
        </p>
        <div className="flex gap-3">
          <Button variant="ghost" fullWidth onClick={() => setFilters({ year: 'Any', sameMoodOnly: false, sharedInterestsMin: 1 })}>Reset</Button>
          <Button variant="primary" fullWidth onClick={() => setShowFilters(false)}>Apply</Button>
        </div>
      </BottomSheet>
      <div className="space-y-6 p-[0px]">
        <div className="text-center">
          <Logo size="lg" variant="icon" className="mx-auto mb-5" />
          <h1 className="text-4xl font-bold text-neutral-900 mb-2">
            Ready to Discover?
          </h1>
          <p className="text-neutral-600 max-w-sm mx-auto text-[16px]">
            We'll show you people who share your interests. No pressure to connect immediately.
          </p>
        </div>

        {liveState.peers.length > 0 && (
          <Alert variant="success">
            <span className="font-semibold">{liveState.peers.length} real campus {liveState.peers.length === 1 ? 'peer' : 'peers'}</span> online right now in another browser!
          </Alert>
        )}

        {!appState.visibility.showInDiscovery && (
          <Alert variant="info">
            Discovery visibility is paused in Privacy &amp; Safety. You can still browse privately.
          </Alert>
        )}

        <div className="space-y-3">
          <Card padding="md" className="bg-white shadow-sm border-violet-100">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-violet-400 to-violet-500 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-md shadow-violet-500/30">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold text-violet-600 bg-violet-100 px-2 py-0.5 rounded-full">STEP 1</span>
                </div>
                <h3 className="font-semibold text-neutral-900 mb-1">See shared interests</h3>
                <p className="text-sm text-neutral-600">Identity hidden for comfort</p>
              </div>
            </div>
          </Card>

          <Card padding="md" className="bg-white shadow-sm border-cyan-100">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-cyan-500 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-md shadow-cyan-500/30">
                <MessageCircle className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold text-cyan-600 bg-cyan-100 px-2 py-0.5 rounded-full">STEP 2</span>
                </div>
                <h3 className="font-semibold text-neutral-900 mb-1">Both say yes to reveal</h3>
                <p className="text-sm text-neutral-600">Mutual interest required</p>
              </div>
            </div>
          </Card>

          <Card padding="md" className="bg-white shadow-sm border-cyan-100">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-cyan-500 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-md shadow-cyan-500/30">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-bold text-cyan-600 bg-cyan-100 px-2 py-0.5 rounded-full">STEP 3</span>
                </div>
                <h3 className="font-semibold text-neutral-900 mb-1">Start chatting</h3>
                <p className="text-sm text-neutral-600">Ice breaker prompts included</p>
              </div>
            </div>
          </Card>
        </div>

        {loading ? (
          <div className="flex flex-col items-center gap-3 py-4" role="status">
            <LoadingSpinner size="md" />
            <p className="text-sm text-neutral-600 font-medium">Finding people nearby...</p>
          </div>
        ) : (
          <div className="space-y-2">
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={handleStart}
            >
              Start Discovery ({matchingPool.length} available)
            </Button>
            <Button
              variant="ghost"
              size="sm"
              fullWidth
              onClick={() => navigateTo('disc-06')}
            >
              View Match Queue{liveState.incomingInterests.length > 0 ? ` (${liveState.incomingInterests.length} interested!)` : ''}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export function SoftMatchScreen() {
  const { navigateTo, appState, updateAppState, showToast, liveState, refreshLiveState } = useAppContext();
  const [action, setAction] = useState<'interested' | 'skipped' | null>(null);
  const [showWhy, setShowWhy] = useState(false);
  const skipTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(skipTimer.current), []);

  const pool = buildUnifiedCandidates(appState, liveState, true).filter(
    c => !appState.sentMatchIds.includes(c.id) && !liveState.interestsSent.includes(c.username)
  );
  const candidate = pool.find(c => c.id === appState.activeMatchId) ?? pool[0] ?? null;

  const advanceNext = (excludeId: string) => {
    const remaining = pool.filter(c => c.id !== excludeId);
    if (remaining.length > 0) {
      updateAppState({ activeMatchId: remaining[0].id });
    }
  };

  if (!candidate) {
    return (
      <div className="h-full bg-gradient-to-br from-violet-50 via-white to-white flex flex-col justify-center items-center p-6 text-center space-y-5">
        <div className="w-20 h-20 rounded-full bg-violet-100 flex items-center justify-center">
          <Sparkles className="w-10 h-10 text-violet-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-neutral-900 mb-2">You've seen everyone for now</h2>
          <p className="text-sm text-neutral-600 max-w-xs mx-auto">
            No rush! Check your Match Queue or refresh to browse again.
          </p>
        </div>
        <div className="space-y-2.5 w-full max-w-xs">
          <Button
            variant="primary"
            fullWidth
            onClick={() => {
              updateAppState({
                skippedMatchIds: [],
                discoveryFilters: { year: 'Any', sameMoodOnly: false, sharedInterestsMin: 1 },
                activeMatchId: DISCOVERY_CANDIDATES[0].id,
              });
              showToast('Discovery pool refreshed');
            }}
          >
            Refresh Suggestions
          </Button>
          <Button variant="secondary" fullWidth onClick={() => navigateTo('disc-06')}>
            View Match Queue
          </Button>
          <Button variant="ghost" fullWidth onClick={() => navigateTo('home-01')}>
            Back to Home
          </Button>
        </div>
      </div>
    );
  }

  const { shared, unique, score } = splitCandidateInterests(candidate, appState.selectedInterests);

  const handleInterested = async () => {
    setAction('interested');
    updateAppState({
      activeMatchId: candidate.id,
      sentMatchIds: [...new Set([...appState.sentMatchIds, candidate.id])],
    });

    if (candidate.isLive && appState.username) {
      const res = await postLiveMatchAction(appState.username, candidate.username, 'interest');
      await refreshLiveState();
      setTimeout(() => {
        setAction(null);
        if (res?.mutual) {
          showToast("Mutual interest! It's a match 🎉");
          navigateTo('disc-04');
        } else {
          navigateTo('disc-03');
        }
      }, 500);
      return;
    }

    setTimeout(() => {
      setAction(null);
      navigateTo('disc-03');
    }, 600);
  };

  const handleSkip = () => {
    setAction('skipped');
    skipTimer.current = setTimeout(async () => {
      updateAppState({
        skippedMatchIds: [...new Set([...appState.skippedMatchIds, candidate.id])],
      });
      if (candidate.isLive && appState.username) {
        await postLiveMatchAction(appState.username, candidate.username, 'skip');
        await refreshLiveState();
      }
      advanceNext(candidate.id);
      setAction(null);
      navigateTo('disc-05');
    }, 3500);
  };
  const undoSkip = () => { clearTimeout(skipTimer.current); setAction(null); };

  return (
    <div className="h-full relative bg-gradient-to-br from-violet-50 via-white to-white flex flex-col">
      <div className="px-4 pt-3 flex items-center justify-between">
        <IconButton aria-label="Back to Discovery" icon={<ChevronLeft className="w-5 h-5" />} onClick={() => navigateTo('disc-01')} />
        <div className="flex items-center gap-2">
          {candidate.isLive && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold bg-cyan-50 text-cyan-700 border border-cyan-200 px-2 py-0.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />
              Live on campus
            </span>
          )}
          <span className="text-xs font-semibold text-neutral-500">
            {candidate.year} · {candidate.mood}
          </span>
        </div>
      </div>

      <BottomSheet open={showWhy} onClose={() => setShowWhy(false)} title="Why we matched you">
        <h2 className="text-xl font-bold text-neutral-900">Why we matched you</h2>
        <ul className="space-y-2 text-sm text-neutral-700">
          <li className="flex gap-2"><MessageCircle className="w-4 h-4 text-violet-600 mt-0.5 flex-shrink-0" /> You both picked {shared.slice(0, 3).join(', ')}.</li>
          <li className="flex gap-2"><MessageCircle className="w-4 h-4 text-violet-600 mt-0.5 flex-shrink-0" /> {candidate.activityNote}</li>
          <li className="flex gap-2"><Shield className="w-4 h-4 text-cyan-600 mt-0.5 flex-shrink-0" /> Same campus ({appState.selectedCollege || 'IIIT Hyderabad'}). Names and photos stay hidden until you both agree.</li>
        </ul>
        <Button variant="primary" fullWidth onClick={() => setShowWhy(false)}>Got it</Button>
      </BottomSheet>

      {/* Content */}
      <div className="flex-1 flex flex-col justify-center px-6 py-3 m-[0px] overflow-y-auto">
        <Card padding="md" className="shadow-2xl border-violet-100 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-violet-400/5 to-transparent rounded-full -mr-16 -mt-16" />

          <div className="text-center space-y-4 relative">
            {/* Anonymous Avatar */}
            <div className="relative inline-block">
              <div className="w-24 h-24 mx-auto bg-gradient-to-br from-violet-100 to-cyan-100 rounded-full flex items-center justify-center shadow-lg p-1">
                <AnonymousAvatar size="lg" colorScheme={candidate.scheme} status={candidate.online ? 'online' : undefined} />
              </div>
              <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-white px-3 py-0.5 rounded-full shadow-md border border-neutral-200">
                <span className="text-xs font-bold text-neutral-600">Anonymous</span>
              </div>
            </div>

            <div>
              <h2 className="text-neutral-900 mb-1 font-bold text-[20px]">You found a potential Match!</h2>
            </div>

            {/* Match Score */}
            <div className="bg-gradient-to-br from-violet-50 to-cyan-50 rounded-2xl p-3 space-y-2 border border-violet-100">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-neutral-700">Match Score</span>
                <span className="text-xl font-bold bg-gradient-to-r from-violet-600 to-cyan-600 bg-clip-text text-transparent">{score}%</span>
              </div>
              <div className="w-full bg-neutral-200 rounded-full h-3 overflow-hidden shadow-inner">
                <div
                  className="bg-gradient-to-r from-violet-500 to-cyan-500 h-full rounded-full transition-all duration-700 shadow-sm"
                  style={{ width: `${score}%` }}
                />
              </div>
              <div className="flex items-center justify-between">
                <p className="text-xs text-neutral-500">Compatibility</p>
                <button type="button" onClick={() => setShowWhy(true)} className="text-xs font-semibold text-violet-600 flex items-center gap-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded">
                  <HelpCircle className="w-3.5 h-3.5" /> Why this match?
                </button>
              </div>
            </div>

            {/* Shared Interests */}
            <div className="space-y-2 pt-1">
              <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide">Shared interests</p>
              <div className="flex flex-wrap gap-2 justify-center">
                {shared.slice(0, 3).map(tag => (
                  <Chip key={tag} label={tag} selected size="sm" icon={<MessageCircle className="w-3 h-3" fill="currentColor" />} />
                ))}
              </div>
            </div>

            {/* Their Unique Interests */}
            <div className="space-y-2 pt-1 border-t border-neutral-200">
              <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide">Their interests</p>
              <div className="flex flex-wrap gap-2 justify-center">
                {unique.slice(0, 3).map(tag => (
                  <Chip key={tag} label={tag} size="sm" />
                ))}
              </div>
            </div>
          </div>
        </Card>

        <Alert variant="info" className="mt-4">
          <p className="text-sm">They won't know if you skip. No pressure to decide right now.</p>
        </Alert>
      </div>

      {/* Actions */}
      <div className="p-6 bg-white border-t border-neutral-200 space-y-3">
        {action === 'skipped' && (
          <div role="status" className="flex items-center justify-between bg-neutral-900 text-white rounded-xl px-4 py-2 text-sm">
            <span>Skipped</span>
            <button type="button" onClick={undoSkip} className="flex items-center gap-1 font-semibold text-cyan-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 rounded">
              <Undo2 className="w-4 h-4" /> Undo
            </button>
          </div>
        )}
        <Button
          variant="primary"
          size="lg"
          fullWidth
          icon={<MessageCircle className="w-5 h-5" />}
          onClick={handleInterested}
          disabled={action !== null}
          className={action === 'interested' ? 'opacity-70 scale-95' : ''}
        >
          {action === 'interested' ? 'Interest sent! ✓' : "I'm interested"}
        </Button>
        <Button
          variant="secondary"
          size="lg"
          fullWidth
          icon={<X className="w-5 h-5" />}
          onClick={handleSkip}
          disabled={action !== null}
        >
          Skip
        </Button>
      </div>
    </div>
  );
}

export function MatchWaitingScreen() {
  const { navigateTo, appState, updateAppState, liveState, showToast } = useAppContext();
  const current = resolveCandidateById(appState.activeMatchId, liveState);

  // If this is a live peer and they just mutually matched with us, jump straight to Match Reveal!
  useEffect(() => {
    if (current.isLive && liveState.matches.some(m => m.partner === current.username)) {
      showToast("They said yes too! It's a match 🎉");
      navigateTo('disc-04');
    }
  }, [current.isLive, current.username, liveState.matches, navigateTo, showToast]);

  const handleKeepBrowsing = () => {
    const remaining = buildUnifiedCandidates(appState, liveState, true).filter(
      c => !appState.sentMatchIds.includes(c.id) && !liveState.interestsSent.includes(c.username) && c.id !== current.id
    );
    if (remaining.length > 0) {
      updateAppState({ activeMatchId: remaining[0].id });
    }
    navigateTo('disc-02');
  };

  return (
    <div className="h-full bg-gradient-to-br from-amber-50 via-white to-orange-50 flex flex-col justify-center p-6">
      <div className="text-center space-y-8">
        {/* Anonymous avatar pair */}
        <div className="flex items-center justify-center gap-4">
          <div className="flex flex-col items-center gap-2">
            <div className="relative">
              <AnonymousAvatar size="lg" colorScheme="violet" animated />
              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-primary-500 rounded-full border-2 border-white flex items-center justify-center">
                <Check className="w-3 h-3 text-white" />
              </div>
            </div>
            <span className="text-xs font-semibold text-neutral-500">You</span>
          </div>

          {/* Connecting line */}
          <div className="flex items-center gap-1.5 mb-5">
            <div className="w-2 h-2 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <div className="w-2 h-2 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <div className="w-2 h-2 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>

          <div className="flex flex-col items-center gap-2">
            <div className="relative">
              <AnonymousAvatar size="lg" colorScheme={current.scheme} animated />
              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-amber-400 rounded-full border-2 border-white flex items-center justify-center">
                <Clock className="w-3 h-3 text-white" />
              </div>
            </div>
            <span className="text-xs font-semibold text-neutral-500">Them</span>
          </div>
        </div>

        <div>
          <h1 className="text-2xl font-bold text-neutral-900 mb-3">Waiting for response...</h1>
          <p className="text-neutral-600 max-w-sm mx-auto">
            We've sent your interest to someone into {current.interests.slice(0, 2).join(' & ')}.{' '}
            {current.isLive
              ? 'As soon as they accept in their browser, this screen will reveal automatically!'
              : 'This might take up to 24 hours.'}
          </p>
        </div>

        <Card padding="md" className="bg-amber-50 border-amber-200 max-w-sm mx-auto">
          <div className="flex items-start gap-3">
            <Clock className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-amber-800">Sent just now. Most people respond within 12 hours — zero pressure.</p>
          </div>
        </Card>

        <div className="space-y-3 max-w-sm mx-auto w-full">
          <Button
            variant="primary"
            size="lg"
            fullWidth
            onClick={handleKeepBrowsing}
          >
            Keep Browsing
          </Button>
          <Button
            variant="secondary"
            size="lg"
            fullWidth
            onClick={() => navigateTo('disc-06')}
          >
            View Match Queue
          </Button>
          <Button
            variant="ghost"
            size="lg"
            fullWidth
            onClick={() => navigateTo('home-01')}
          >
            Go Home
          </Button>
        </div>
      </div>
    </div>
  );
}

export function MatchRevealScreen() {
  const { navigateTo, appState, liveState } = useAppContext();
  const match = resolveCandidateById(appState.activeMatchId, liveState);
  const { shared, score } = splitCandidateInterests(match, appState.selectedInterests);

  return (
    <div className="h-full bg-gradient-to-br from-violet-50 via-white to-cyan-50 flex flex-col">
      {/* Celebration Header */}
      <div className="px-6 py-10 text-center bg-gradient-to-br from-violet-600 via-violet-700 to-cyan-600 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full -ml-12 -mb-12" />

        <div className="relative">
          <div className="w-20 h-20 mx-auto mb-4 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center border-2 border-white/30">
            <MessageCircle className="w-10 h-10 text-white" fill="white" />
          </div>
          <h1 className="text-4xl font-bold mb-2 drop-shadow-sm">It's a Match!</h1>
          <p className="text-white/90 text-lg font-medium">You both said yes 🎉</p>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 py-8 space-y-6">
        <Card padding="lg" className="shadow-lg border-violet-100">
          <div className="text-center space-y-5">
            <div className="relative inline-block">
              <AnonymousAvatar size="xl" colorScheme={match.scheme} />
              <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-gradient-to-br from-violet-500 to-cyan-500 rounded-full flex items-center justify-center border-2 border-white shadow-md">
                <Check className="w-5 h-5 text-white" />
              </div>
            </div>

            <div>
              <h2 className="text-2xl font-bold text-neutral-900 mb-1">@{match.username}</h2>
            </div>

            {/* Match score */}
            <div className="bg-violet-50 rounded-xl px-4 py-3 border border-violet-100">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-neutral-700">Match Score</span>
                <span className="text-xl font-bold bg-gradient-to-r from-violet-600 to-cyan-600 bg-clip-text text-transparent">{score}%</span>
              </div>
              <div className="w-full bg-neutral-200 rounded-full h-3 overflow-hidden">
                <div className="bg-gradient-to-r from-violet-500 to-cyan-500 h-full rounded-full" style={{ width: `${score}%` }} />
              </div>
            </div>

            {/* Shared Interests */}
            <div className="pt-4 border-t border-neutral-200 space-y-3">
              <div className="flex items-center justify-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-br from-violet-400 to-violet-500 rounded-lg flex items-center justify-center">
                  <MessageCircle className="w-4 h-4 text-white" fill="white" />
                </div>
                <p className="text-sm font-semibold text-neutral-700">You both love</p>
              </div>
              <div className="flex flex-wrap gap-2 justify-center">
                {shared.slice(0, 3).map(tag => (
                  <Chip key={tag} label={tag} selected variant="primary" />
                ))}
              </div>
            </div>
          </div>
        </Card>

        <div className="bg-violet-50 border border-violet-100 rounded-2xl p-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-cyan-500 rounded-lg flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-sm font-semibold text-violet-900 mb-1">Great Match!</p>
              <p className="text-sm text-violet-800">You share {score}% compatibility. Start with an optional ice breaker.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="p-6 bg-white border-t border-neutral-200 space-y-3">
        <Button
          variant="primary"
          size="lg"
          fullWidth
          onClick={() => navigateTo('disc-07')}
        >
          Start Conversation
        </Button>
        <Button
          variant="secondary"
          size="lg"
          fullWidth
          onClick={() => navigateTo('disc-06')}
        >
          Save for Later
        </Button>
      </div>
    </div>
  );
}

export function NoMatchScreen() {
  const { navigateTo } = useAppContext();

  return (
    <div className="h-full bg-white flex flex-col justify-center p-6">
      <div className="text-center space-y-6">
        <div className="w-24 h-24 mx-auto bg-gradient-to-br from-neutral-200 to-neutral-300 rounded-full flex items-center justify-center">
          <TrendingUp className="w-12 h-12 text-neutral-500" />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-neutral-900 mb-2">Skipped quietly</h1>
          <p className="text-neutral-600 max-w-sm mx-auto">
            That's completely okay! There are plenty of other people on campus to connect with at your own pace.
          </p>
        </div>

        <div className="space-y-3 max-w-sm mx-auto">
          <Button
            variant="primary"
            size="lg"
            fullWidth
            onClick={() => navigateTo('disc-02')}
          >
            Continue Discovering
          </Button>
          <Button
            variant="ghost"
            size="lg"
            fullWidth
            onClick={() => navigateTo('home-01')}
          >
            Back to Home
          </Button>
        </div>

        <Alert variant="info">
          <p className="text-sm">We never share who said no. Your privacy is always protected.</p>
        </Alert>
      </div>
    </div>
  );
}

export function MatchQueueScreen() {
  const { navigateTo, appState, updateAppState, showToast, liveState, refreshLiveState } = useAppContext();

  // Real pending interests sent to live browser peers (excluding mutual matches)
  const matchedSet = new Set(liveState.matches.map(m => m.partner));
  const liveWaiting = liveState.interestsSent
    .filter(uname => !matchedSet.has(uname))
    .map(uname => {
      const peer = liveState.peers.find(p => p.username === uname);
      return {
        id: `live:${uname}`,
        label: peer?.interests.slice(0, 2).join(' & ') || 'shared interests',
        time: 'Just now',
        scheme: 'cyan' as AvatarScheme,
        isLive: true,
      };
    });

  const sentSim = appState.sentMatchIds
    .filter(id => !id.startsWith('live:'))
    .map(id => DISCOVERY_CANDIDATES.find(c => c.id === id))
    .filter((c): c is typeof DISCOVERY_CANDIDATES[number] => Boolean(c) && !appState.blockedUsers.includes(c!.username))
    .map(c => ({ id: c.id, label: c.interests.slice(0, 2).join(' & '), time: 'Just now', scheme: c.scheme, isLive: false }));

  const waitingItems = [
    ...liveWaiting,
    ...sentSim,
    { id: 'demo-wait-1', label: 'Books & Art', time: '5 hours', scheme: 'indigo' as AvatarScheme, isLive: false },
  ];

  // Real incoming interests from live browser peers + simulated incoming
  const liveIncoming = liveState.incomingInterests.map(uname => {
    const peer = liveState.peers.find(p => p.username === uname);
    const sharedCount = peer
      ? peer.interests.filter(i => appState.selectedInterests.includes(i)).length
      : 2;
    return {
      id: `live:${uname}`,
      username: uname,
      label: 'Someone online on campus',
      shared: `${Math.max(1, sharedCount)} shared interests`,
      scheme: 'cyan' as AvatarScheme,
      isLive: true,
    };
  });

  const simIncoming = [
    { id: 'cand-1', username: 'stargazer_23', label: 'Someone on campus', shared: '3 shared interests', scheme: 'teal' as AvatarScheme, isLive: false },
    { id: 'cand-2', username: 'bookworm_99', label: 'Quiet book reader', shared: '2 shared interests', scheme: 'violet' as AvatarScheme, isLive: false },
  ].filter(item => !appState.dismissedIncomingIds.includes(item.id) && !liveState.peers.some(p => p.username === item.username));

  const incomingItems = [...liveIncoming, ...simIncoming];

  return (
    <div className="h-full bg-white flex flex-col">
      {/* Header */}
      <div className="px-6 py-6 bg-gradient-to-br from-amber-50 to-white border-b border-neutral-200">
        <h1 className="text-2xl font-bold text-neutral-900 mb-2">Match Queue</h1>
        <p className="text-neutral-600">Track your pending connections</p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 pb-24">
        {/* Mutual Live Matches */}
        {liveState.matches.length > 0 && (
          <div className="space-y-3">
            <h3 className="font-semibold text-neutral-900 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-cyan-500" />
              Mutual Matches ({liveState.matches.length})
            </h3>
            {liveState.matches.map(m => (
              <Card key={m.id} variant="interactive" padding="md" className="border-2 border-cyan-200 bg-cyan-50/50">
                <div className="flex items-center gap-3">
                  <AnonymousAvatar size="md" colorScheme="cyan" status="online" />
                  <div className="flex-1 min-w-0">
                    <h4 className="font-semibold text-neutral-900">@{m.partner}</h4>
                    <p className="text-xs text-neutral-600">
                      {m.bothAnswered
                        ? 'Ice breaker revealed — ready to chat!'
                        : m.myAnswer
                          ? `Waiting for @${m.partner} to answer ice breaker`
                          : 'Answer the ice breaker to start chatting'}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => {
                      updateAppState({ activeMatchId: `live:${m.partner}`, activeChatPartner: m.partner });
                      navigateTo(m.bothAnswered ? 'disc-09' : m.myAnswer ? 'disc-08' : 'disc-07');
                    }}
                  >
                    {m.bothAnswered ? 'Open' : m.myAnswer ? 'Waiting' : 'Break Ice'}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Waiting for Response */}
        <div className="space-y-3">
          <h3 className="font-semibold text-neutral-900 flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-500" />
            Waiting for response ({waitingItems.length})
          </h3>

          {waitingItems.map((item) => (
            <Card key={item.id} variant="hover" padding="md">
              <div className="flex items-center gap-3">
                <AnonymousAvatar size="md" colorScheme={item.scheme} />
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-neutral-900">
                    Someone into {item.label}
                    {item.isLive && <span className="ml-2 text-[10px] font-bold text-cyan-700 bg-cyan-100 px-1.5 py-0.5 rounded-full">LIVE</span>}
                  </h4>
                  <p className="text-sm text-neutral-500">Sent {item.time} ago</p>
                </div>
                <div className="w-2 h-2 bg-amber-500 rounded-full animate-pulse flex-shrink-0" />
              </div>
            </Card>
          ))}
        </div>

        {/* Interested in You */}
        <div className="space-y-3">
          <h3 className="font-semibold text-neutral-900 flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-violet-500" fill="currentColor" />
            Interested in you ({incomingItems.length})
          </h3>

          {incomingItems.length === 0 ? (
            <Card padding="md" className="text-center">
              <p className="text-sm text-neutral-600 mb-3">You're all caught up on incoming interests.</p>
              <Button variant="secondary" size="sm" onClick={() => navigateTo('disc-02')}>Keep Discovering</Button>
            </Card>
          ) : (
            incomingItems.map((item) => (
              <Card key={item.id} variant="interactive" padding="md" className="border-2 border-primary-200 bg-primary-50">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <AnonymousAvatar size="md" colorScheme={item.scheme} status={item.isLive ? 'online' : undefined} />
                    <div className="flex-1">
                      <h4 className="font-semibold text-neutral-900">
                        {item.label}
                        {item.isLive && <span className="ml-2 text-[10px] font-bold text-cyan-700 bg-cyan-100 px-1.5 py-0.5 rounded-full">LIVE</span>}
                      </h4>
                      <p className="text-sm text-neutral-600">{item.shared}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      fullWidth
                      onClick={async () => {
                        if (item.isLive && appState.username) {
                          await postLiveMatchAction(appState.username, item.username, 'interest');
                          await refreshLiveState();
                        }
                        updateAppState({ activeMatchId: item.id });
                        navigateTo('disc-04');
                      }}
                    >
                      {item.isLive ? 'Accept & Reveal' : 'View Profile'}
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      fullWidth
                      onClick={async () => {
                        if (item.isLive && appState.username) {
                          await postLiveMatchAction(appState.username, item.username, 'skip');
                          await refreshLiveState();
                        } else {
                          updateAppState({
                            dismissedIncomingIds: [...appState.dismissedIncomingIds, item.id],
                          });
                        }
                        showToast('Passed quietly — they will not be notified');
                      }}
                    >
                      Skip
                    </Button>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

// ─── ICE BREAKER SCREEN ───────────────────────────────────────────────────────

export function IceBreakerScreen() {
  const { navigateTo, goBack, updateAppState, appState, liveState, refreshLiveState } = useAppContext();
  const match = resolveCandidateById(appState.activeMatchId, liveState);
  const liveMatch = liveState.matches.find(m => m.partner === match.username);
  const lockedByPartner = Boolean(liveMatch && liveMatch.partnerAnswered && !liveMatch.myAnswer);

  const [questionIndex, setQuestionIndex] = useState(
    lockedByPartner && liveMatch ? liveMatch.questionIdx : (appState.iceBreakerPromptIdx ?? 0)
  );
  const [swapsLeft, setSwapsLeft] = useState(lockedByPartner ? 0 : 2);
  const [answer, setAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (lockedByPartner && liveMatch) {
      setQuestionIndex(liveMatch.questionIdx);
      setSwapsLeft(0);
    }
  }, [lockedByPartner, liveMatch]);

  const { score } = splitCandidateInterests(match, appState.selectedInterests);
  const currentPrompt = ICE_BREAKER_PROMPTS[questionIndex % ICE_BREAKER_PROMPTS.length];
  const canSubmit = answer.trim().length >= 10;

  const handleSwap = () => {
    if (swapsLeft <= 0) return;
    const nextIdx = (questionIndex + 1) % ICE_BREAKER_PROMPTS.length;
    setSwapsLeft(s => s - 1);
    setQuestionIndex(nextIdx);
    setAnswer('');
  };

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);
    const trimmed = answer.trim();
    updateAppState({
      iceBreakerPromptIdx: questionIndex,
      iceBreakerAnswer: trimmed,
    });

    if (match.isLive && appState.username) {
      const res = await postLiveIceBreaker(appState.username, match.username, questionIndex, trimmed);
      await refreshLiveState();
      setSubmitting(false);
      navigateTo(res?.bothAnswered ? 'disc-09' : 'disc-08');
      return;
    }

    setTimeout(() => {
      setSubmitting(false);
      navigateTo('disc-08');
    }, 700);
  };

  return (
    <div className="h-full bg-white flex flex-col">
      {/* Header strip */}
      <div className="bg-gradient-to-br from-violet-600 to-cyan-600 px-6 pt-10 pb-8">
        <div className="flex items-center gap-3 mb-5">
          <IconButton
            aria-label="Back"
            icon={<ChevronLeft className="w-5 h-5 text-white" />}
            onClick={() => goBack('disc-04')}
            className="hover:bg-white/20 text-white -ml-2"
          />
          <div className="w-11 h-11 rounded-full bg-white/20 border-2 border-white/40 flex items-center justify-center overflow-hidden">
            <AnonymousAvatar size="sm" colorScheme={match.scheme} />
          </div>
          <div>
            <p className="font-bold text-white text-sm">{match.username}</p>
            <p className="text-white/70 text-xs">Ice breaker question</p>
          </div>
          <div className="ml-auto flex items-center gap-1.5 bg-white/20 rounded-full px-3 py-1">
            <MessageCircle className="w-3.5 h-3.5 text-violet-200" fill="currentColor" />
            <span className="text-xs font-semibold text-white">{score}% match</span>
          </div>
        </div>

        <h1 className="text-3xl font-bold text-white drop-shadow-sm">Ice Breaker</h1>
        <p className="text-white/80 text-sm mt-1">
          {lockedByPartner
            ? `${match.username} already answered — reply to unlock both!`
            : "Answer honestly — there's no wrong answer."}
        </p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-5">
        <div className="relative">
          <div className="border-2 border-dashed border-violet-300 bg-violet-50/60 rounded-2xl p-5">
            <div className="flex items-start gap-2 mb-3">
              <div className="w-6 h-6 bg-gradient-to-br from-violet-500 to-cyan-500 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                <Sparkles className="w-3.5 h-3.5 text-white" />
              </div>
              <p className="text-xs font-bold text-violet-600 uppercase tracking-wider">Question</p>
            </div>
            <p className="text-neutral-800 leading-relaxed font-medium text-[15px]">
              "{currentPrompt.question}"
            </p>
          </div>

          <button
            type="button"
            onClick={handleSwap}
            disabled={swapsLeft <= 0}
            className={`mt-3 flex items-center gap-2 text-sm font-semibold transition-all ${
              swapsLeft > 0
                ? 'text-violet-600 hover:text-violet-700 active:scale-95'
                : 'text-neutral-400 cursor-not-allowed'
            }`}
          >
            <RefreshCw className="w-4 h-4" />
            Swap question
            <span className={`text-xs px-2 py-0.5 rounded-full font-bold ${
              swapsLeft > 0 ? 'bg-violet-100 text-violet-700' : 'bg-neutral-100 text-neutral-500'
            }`}>
              {lockedByPartner ? 'Locked by match' : `${swapsLeft} left`}
            </span>
          </button>
        </div>

        <div>
          <label className="block text-sm font-semibold text-neutral-700 mb-2">
            Your answer:
          </label>
          <textarea
            ref={textareaRef}
            value={answer}
            onChange={e => setAnswer(e.target.value)}
            placeholder="Take your time…"
            rows={6}
            className="w-full px-4 py-3.5 bg-neutral-50 border-2 border-neutral-200 focus:border-violet-400 focus:ring-0 rounded-2xl text-base text-neutral-900 placeholder-neutral-400 focus:outline-none transition-all duration-200 resize-none leading-relaxed"
          />
          <div className="flex items-center justify-between mt-1.5 px-1">
            <p className="text-xs text-neutral-400">
              {answer.trim().length > 0 && answer.trim().length < 10 ? 'Keep going (min 10 chars)…' : answer.trim().length >= 10 ? '✓ Looks good!' : ''}
            </p>
            <p className="text-xs text-neutral-400">{answer.length} chars</p>
          </div>
        </div>

        <div className="flex items-start gap-2.5 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
          <Lock className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-amber-800 leading-relaxed">
            They won't see your answer until you both respond. Answers reveal simultaneously.
          </p>
        </div>
      </div>

      {/* Submit */}
      <div className="px-6 py-5 bg-white border-t border-neutral-100">
        <Button
          variant="primary"
          size="lg"
          fullWidth
          disabled={!canSubmit || submitting}
          onClick={handleSubmit}
          className={`shadow-lg shadow-violet-500/25 transition-all ${canSubmit ? '' : 'opacity-50'}`}
        >
          {submitting ? (
            <span className="flex items-center gap-2">
              <LoadingSpinner size="sm" />
              Submitting…
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <Send className="w-5 h-5" />
              Submit answer
            </span>
          )}
        </Button>
      </div>
    </div>
  );
}

// ─── ANSWER SUBMITTED / WAITING SCREEN ───────────────────────────────────────

export function AnswerSubmittedScreen() {
  const { navigateTo, appState, liveState } = useAppContext();
  const match = resolveCandidateById(appState.activeMatchId, liveState);
  const liveMatch = liveState.matches.find(m => m.partner === match.username);
  const isLiveSession = match.isLive || Boolean(liveMatch);

  const [simProgress, setSimProgress] = useState(0);
  const [simDone, setSimDone] = useState(false);

  // Only simulate a bot reply when not paired with a real live browser peer.
  useEffect(() => {
    if (isLiveSession) return;
    const start = Date.now();
    const duration = 3200;
    let frame: number;

    const animate = () => {
      const elapsed = Date.now() - start;
      const pct = Math.min((elapsed / duration) * 100, 100);
      setSimProgress(pct);
      if (pct < 100) {
        frame = requestAnimationFrame(animate);
      } else {
        setSimDone(true);
      }
    };

    const timer = setTimeout(() => {
      frame = requestAnimationFrame(animate);
    }, 800);

    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [isLiveSession]);

  const theirDone = isLiveSession ? Boolean(liveMatch?.bothAnswered) : simDone;
  const theirProgress = isLiveSession ? (theirDone ? 100 : 35) : simProgress;

  return (
    <div className="h-full bg-gradient-to-br from-violet-50 via-white to-cyan-50 flex flex-col justify-center items-center p-6">
      <div className="w-full max-w-sm space-y-10 text-center">

        {/* Avatar */}
        <div className="relative inline-flex items-center justify-center">
          <div className="w-28 h-28 rounded-full bg-gradient-to-br from-violet-200 to-cyan-200 flex items-center justify-center shadow-xl shadow-violet-500/20">
            <AnonymousAvatar size="xl" colorScheme={match.scheme} />
          </div>
          {theirDone && (
            <div className="absolute -bottom-1 -right-1 w-9 h-9 bg-gradient-to-br from-violet-500 to-cyan-500 rounded-full flex items-center justify-center border-2 border-white shadow-lg animate-in zoom-in duration-300">
              <Check className="w-5 h-5 text-white" strokeWidth={2.5} />
            </div>
          )}
        </div>

        {/* Text */}
        <div>
          <h1 className="text-3xl font-bold text-neutral-900 mb-3">
            {theirDone ? 'They responded! 🎉' : 'Answer submitted'}
          </h1>
          <p className="text-neutral-500 leading-relaxed">
            {theirDone
              ? 'Both answers are ready. See what they said!'
              : `Waiting for ${match.username} to respond.\nYou'll both see answers at the same time.`}
          </p>
        </div>

        {/* Progress card */}
        <div className="bg-white border border-neutral-200 rounded-2xl p-5 shadow-sm space-y-4 text-left">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-gradient-to-br from-violet-400 to-violet-500 flex items-center justify-center">
                  <Check className="w-3 h-3 text-white" strokeWidth={3} />
                </div>
                <span className="text-sm font-semibold text-neutral-700">You</span>
              </div>
              <span className="text-xs font-bold text-cyan-600">Answered ✓</span>
            </div>
            <div className="h-2.5 bg-neutral-100 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-violet-500 to-cyan-500 rounded-full w-full" />
            </div>
          </div>

          <div className="h-px bg-neutral-100" />

          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center transition-all duration-500 ${
                  theirDone
                    ? 'bg-gradient-to-br from-violet-500 to-cyan-500'
                    : 'bg-neutral-200'
                }`}>
                  {theirDone
                    ? <Check className="w-3 h-3 text-white" strokeWidth={3} />
                    : <div className="w-1.5 h-1.5 rounded-full bg-neutral-400 animate-pulse" />
                  }
                </div>
                <span className="text-sm font-semibold text-neutral-700">{match.username}</span>
              </div>
              <span className={`text-xs font-bold transition-colors ${theirDone ? 'text-violet-600' : 'text-amber-500'}`}>
                {theirDone ? 'Answered ✓' : isLiveSession ? 'Waiting in their browser…' : 'Typing…'}
              </span>
            </div>
            <div className="h-2.5 bg-neutral-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  theirDone
                    ? 'bg-gradient-to-r from-violet-500 to-cyan-500'
                    : 'bg-gradient-to-r from-amber-400 to-amber-500'
                }`}
                style={{ width: `${theirProgress}%` }}
              />
            </div>
          </div>
        </div>

        {/* CTA */}
        {theirDone ? (
          <Button
            variant="primary"
            size="lg"
            fullWidth
            onClick={() => navigateTo('disc-09')}
            className="shadow-lg shadow-violet-500/30 animate-in fade-in slide-in-from-bottom-4 duration-400"
          >
            <Sparkles className="w-5 h-5" />
            See both answers
          </Button>
        ) : (
          <div className="space-y-2">
            <p className="text-xs text-neutral-400 animate-pulse">
              Waiting for {match.username} to respond…
            </p>
            <Button variant="ghost" size="sm" onClick={() => navigateTo('home-01')}>
              Go Home while waiting
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── ANSWER REVEAL SCREEN ─────────────────────────────────────────────────────

export function AnswerRevealScreen() {
  const { navigateTo, appState, updateAppState, liveState, refreshLiveState } = useAppContext();
  const match = resolveCandidateById(appState.activeMatchId, liveState);
  const liveMatch = liveState.matches.find(m => m.partner === match.username);
  const promptIdx = liveMatch ? liveMatch.questionIdx : (appState.iceBreakerPromptIdx ?? 0);
  const prompt = ICE_BREAKER_PROMPTS[promptIdx % ICE_BREAKER_PROMPTS.length];

  const userAnswer = liveMatch?.myAnswer || appState.iceBreakerAnswer || "Arrival, hands down. The way it handles language and time is beautiful.";
  const partnerAnswer = liveMatch?.partnerAnswer || prompt.partnerAnswer;
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setRevealed(true), 250);
    return () => clearTimeout(t);
  }, []);

  const handleStartConversation = async () => {
    if (liveMatch && appState.username) {
      const existingLive = liveState.threads[match.username]?.messages;
      if (!existingLive || existingLive.length === 0) {
        await postLiveChat(appState.username, match.username, null, prompt.question);
        await postLiveChat(match.username, appState.username, partnerAnswer);
        await postLiveChat(appState.username, match.username, userAnswer);
        await refreshLiveState();
      }
      updateAppState({ activeChatPartner: match.username });
      navigateTo('chat-02');
      return;
    }

    const partnerName = INITIAL_CHAT_PARTNERS[match.username] ? match.username : 'stargazer_23';
    const existing = appState.chatThreads[partnerName];
    const now = Date.now();
    const seeded = existing && existing.length > 0
      ? existing
      : [
          { id: 1, sender: 'them' as const, text: null, iceBreaker: prompt.question, at: now - 120000 },
          { id: 2, sender: 'them' as const, text: partnerAnswer, at: now - 60000 },
          { id: 3, sender: 'me' as const, text: userAnswer, at: now - 30000, seen: true },
        ];
    updateAppState({
      activeChatPartner: partnerName,
      chatThreads: {
        ...appState.chatThreads,
        [partnerName]: seeded,
      },
    });
    navigateTo('chat-02');
  };

  return (
    <div className="h-full bg-white flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-br from-violet-600 via-violet-700 to-cyan-600 px-6 pt-12 pb-8 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16" />
        <div className="absolute bottom-0 left-0 w-20 h-20 bg-white/10 rounded-full -ml-10 -mb-10" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-8 h-8 bg-white/20 rounded-xl flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="text-sm font-semibold text-white/80 uppercase tracking-wider">Both answered</span>
          </div>
          <h1 className="text-3xl font-bold drop-shadow-sm">Both answers revealed</h1>
          <p className="text-white/85 text-sm mt-1.5 leading-snug">
            "{prompt.question}"
          </p>
        </div>
      </div>

      {/* Answers */}
      <div className="flex-1 overflow-y-auto px-6 py-7 space-y-5">

        {/* Their answer */}
        <div className={`space-y-3 transition-all duration-500 ${revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center shadow-md">
              <AnonymousAvatar size="xs" colorScheme={match.scheme} />
            </div>
            <div>
              <p className="font-bold text-neutral-900 text-sm">{match.username}</p>
              <p className="text-xs text-neutral-400">Their answer</p>
            </div>
            <div className="ml-auto w-7 h-7 bg-cyan-50 border border-cyan-200 rounded-full flex items-center justify-center">
              <Check className="w-3.5 h-3.5 text-cyan-600" strokeWidth={2.5} />
            </div>
          </div>
          <div className="bg-neutral-50 border border-neutral-200 rounded-2xl rounded-tl-sm px-5 py-4 shadow-sm">
            <p className="text-neutral-800 leading-relaxed text-[15px]">
              {partnerAnswer}
            </p>
          </div>
        </div>

        {/* Your answer */}
        <div className={`space-y-3 transition-all duration-500 delay-200 ${revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-400 to-violet-600 flex items-center justify-center shadow-md">
              <svg viewBox="0 0 20 20" fill="none" className="w-5 h-5">
                <circle cx="10" cy="7" r="3.5" fill="white" fillOpacity="0.9" />
                <path d="M2 20 C2 14 18 14 18 20" fill="white" fillOpacity="0.9" />
              </svg>
            </div>
            <div>
              <p className="font-bold text-neutral-900 text-sm">You</p>
              <p className="text-xs text-neutral-400">Your answer</p>
            </div>
            <div className="ml-auto w-7 h-7 bg-violet-50 border border-violet-200 rounded-full flex items-center justify-center">
              <Check className="w-3.5 h-3.5 text-violet-600" strokeWidth={2.5} />
            </div>
          </div>
          <div className="bg-violet-50 border border-violet-200 rounded-2xl rounded-tl-sm px-5 py-4 shadow-sm">
            <p className="text-neutral-800 leading-relaxed text-[15px]">{userAnswer}</p>
          </div>
        </div>

        {/* Connection nudge */}
        <div className={`transition-all duration-500 delay-400 ${revealed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <div className="bg-gradient-to-br from-violet-50 to-cyan-50 border border-violet-100 rounded-2xl p-4 flex items-start gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-cyan-500 rounded-xl flex items-center justify-center flex-shrink-0">
              <MessageCircle className="w-4 h-4 text-white" fill="white" />
            </div>
            <div>
              <p className="text-sm font-semibold text-violet-900 mb-0.5">Great conversation starter!</p>
              <p className="text-xs text-violet-700 leading-relaxed">
                {prompt.nudge}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="px-6 py-5 bg-white border-t border-neutral-100 space-y-3">
        <Button
          variant="primary"
          size="lg"
          fullWidth
          onClick={handleStartConversation}
          className="shadow-lg shadow-violet-500/30"
        >
          <MessageCircleIcon />
          Start conversation
        </Button>
        <Button
          variant="ghost"
          size="sm"
          fullWidth
          onClick={() => navigateTo('disc-01')}
          className="text-neutral-500"
        >
          Back to Discovery
        </Button>
      </div>
    </div>
  );
}

function MessageCircleIcon() {
  return (
    <svg className="w-5 h-5 mr-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}
