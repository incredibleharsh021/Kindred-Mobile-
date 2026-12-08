import { useState, useEffect, useRef, useCallback, ReactElement } from 'react';
import { ChevronLeft, ChevronRight, Home as HomeIcon, Compass, Users, MessageCircle, User } from 'lucide-react';
import { BottomNav } from './components/hifi/HiFiComponents';
import { AppContext, AppState, defaultAppState, emptyLiveSnapshot } from './context/AppContext';
import { BASE_CIRCLES, INITIAL_CHAT_PARTNERS } from './data/campusData';
import { checkLiveAvailable, fetchLiveState, LiveStateSnapshot, upsertLiveUser } from './lib/liveSync';

const STORAGE_KEY = 'kindred-prototype-v2';

/** Read persisted state; fresh browsers start at Splash with clean auth, returning browsers ask to keep login. */
function loadSaved(): { screenId?: string; appState: AppState; isSameTabRefresh: boolean } {
  try {
    try { localStorage.removeItem('kindred-prototype-v1'); } catch { /* ignore */ }
    const tabRaw = sessionStorage.getItem(STORAGE_KEY);
    if (tabRaw) {
      const parsed = JSON.parse(tabRaw);
      return {
        screenId: parsed.screenId,
        appState: { ...defaultAppState, ...parsed.appState },
        isSameTabRefresh: true,
      };
    }

    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { appState: defaultAppState, isSameTabRefresh: false };
    const parsed = JSON.parse(raw);
    const merged: AppState = { ...defaultAppState, ...parsed.appState };

    // Only keep persisted context if the user is logged in and opted to stay logged in.
    if (merged.isLoggedIn && merged.keepLoggedIn) {
      const resumeId = parsed.screenId && !String(parsed.screenId).startsWith('onb-')
        ? parsed.screenId
        : (merged.lastActiveScreenId || 'home-01');
      return {
        screenId: 'onb-01',
        appState: { ...merged, lastActiveScreenId: resumeId },
        isSameTabRefresh: false,
      };
    }

    return { appState: defaultAppState, isSameTabRefresh: false };
  } catch {
    return { appState: defaultAppState, isSameTabRefresh: false };
  }
}

// Onboarding
import { SplashScreen, CollegeSelectScreen, LoginScreen, UsernameScreen, InterestSelectionScreen, MoodCheckScreen } from './components/hifi/screens/OnboardingScreens';

// Home
import { HomeScreen, MoodBoardScreen, MoodReflectionScreen } from './components/hifi/screens/HomeScreens';

// Discovery
import { DiscoveryHomeScreen, SoftMatchScreen, MatchWaitingScreen, MatchRevealScreen, NoMatchScreen, MatchQueueScreen, IceBreakerScreen, AnswerSubmittedScreen, AnswerRevealScreen } from './components/hifi/screens/DiscoveryScreens';

// Circles & Chat
import { CirclesHomeScreen, CircleRoomScreen, ChatListScreen, ChatThreadScreen, SilenceModeScreen } from './components/hifi/screens/CirclesAndChatScreens';

// Profile
import { ProfileHomeScreen, InterestPassportScreen, PreferencesScreen, PrivacyScreen } from './components/hifi/screens/ProfileScreens';

type ScreenConfig = {
  id: string;
  title: string;
  component: ReactElement;
  section?: string;
  showNav?: boolean;
};

export default function App() {
  const saved = useRef(loadSaved()).current;
  const [currentScreen, setCurrentScreen] = useState(0);
  const [activeTab, setActiveTab] = useState(0);
  const [appState, setAppState] = useState<AppState>(saved.appState);
  const [toast, setToast] = useState<string | null>(null);
  const history = useRef<number[]>([]);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [scale, setScale] = useState(1);
  const [liveEnabled, setLiveEnabled] = useState(false);
  const [liveState, setLiveState] = useState<LiveStateSnapshot>(emptyLiveSnapshot);

  const refreshLiveState = useCallback(async () => {
    if (!appState.username) return;
    const snap = await fetchLiveState(appState.username);
    if (snap) setLiveState(snap);
  }, [appState.username]);

  // Detect local multi-browser Vite sync middleware on mount.
  useEffect(() => {
    let active = true;
    checkLiveAvailable().then((ok) => {
      if (active) setLiveEnabled(ok);
    });
    return () => { active = false; };
  }, []);

  // Upsert active user into local sync server whenever profile/visibility changes.
  useEffect(() => {
    if (!liveEnabled || !appState.isLoggedIn || !appState.username) return;
    upsertLiveUser({
      username: appState.username,
      college: appState.selectedCollege,
      collegeEmail: appState.collegeEmail,
      mood: appState.selectedMood,
      interests: appState.selectedInterests,
      showInDiscovery: appState.visibility.showInDiscovery,
      collegeOnly: appState.collegeOnly,
    }).then(() => refreshLiveState());
  }, [
    liveEnabled,
    appState.isLoggedIn,
    appState.username,
    appState.selectedCollege,
    appState.collegeEmail,
    appState.selectedMood,
    appState.selectedInterests,
    appState.visibility.showInDiscovery,
    appState.collegeOnly,
    refreshLiveState,
  ]);

  // Subscribe to SSE sync events + lightweight fallback heartbeat.
  useEffect(() => {
    if (!liveEnabled || !appState.isLoggedIn || !appState.username) return;
    refreshLiveState();
    const es = new EventSource('/api/live/events');
    es.addEventListener('sync', () => {
      refreshLiveState();
    });
    const poll = setInterval(() => {
      refreshLiveState();
    }, 3000);
    return () => {
      es.close();
      clearInterval(poll);
    };
  }, [liveEnabled, appState.isLoggedIn, appState.username, refreshLiveState]);

  const isPrototypeMode = typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('prototype') === '1';

  // Fit the phone frame to small viewports when ?prototype=1 showcase mode is enabled.
  useEffect(() => {
    if (!isPrototypeMode) return;
    const fit = () => {
      const w = Math.min(1, (window.innerWidth - 24) / 393);
      const h = Math.min(1, (window.innerHeight - 260) / 852);
      setScale(Math.max(0.45, Math.min(w, h < 0.45 ? 1 : h)));
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [isPrototypeMode]);

  const screens: ScreenConfig[] = [
    // Onboarding
    { id: 'onb-01', title: 'Splash',             component: <SplashScreen />,            section: 'Onboarding' },
    { id: 'onb-02', title: 'College Selection',  component: <CollegeSelectScreen />,     section: 'Onboarding' },
    { id: 'onb-03', title: 'Login',              component: <LoginScreen />,             section: 'Onboarding' },
    { id: 'onb-04', title: 'Username',           component: <UsernameScreen />,          section: 'Onboarding' },
    { id: 'onb-05', title: 'Interest Selection', component: <InterestSelectionScreen />, section: 'Onboarding' },
    { id: 'onb-06', title: 'Mood Check',         component: <MoodCheckScreen />,         section: 'Onboarding' },

    // Home
    { id: 'home-01', title: 'Home',             component: <HomeScreen />,            section: 'Home', showNav: true },
    { id: 'home-02', title: 'Mood Board',       component: <MoodBoardScreen />,       section: 'Home', showNav: true },
    { id: 'home-03', title: 'Mood Reflection',  component: <MoodReflectionScreen />,  section: 'Home' },

    // Discovery
    { id: 'disc-01', title: 'Discovery Home',     component: <DiscoveryHomeScreen />,    section: 'Discovery', showNav: true },
    { id: 'disc-02', title: 'Soft Match',         component: <SoftMatchScreen />,        section: 'Discovery' },
    { id: 'disc-03', title: 'Match Waiting',      component: <MatchWaitingScreen />,     section: 'Discovery' },
    { id: 'disc-04', title: 'Match Reveal',       component: <MatchRevealScreen />,      section: 'Discovery' },
    { id: 'disc-05', title: 'No Match',           component: <NoMatchScreen />,          section: 'Discovery' },
    { id: 'disc-06', title: 'Match Queue',        component: <MatchQueueScreen />,       section: 'Discovery', showNav: true },
    { id: 'disc-07', title: 'Ice Breaker',        component: <IceBreakerScreen />,       section: 'Discovery' },
    { id: 'disc-08', title: 'Answer Submitted',   component: <AnswerSubmittedScreen />,  section: 'Discovery' },
    { id: 'disc-09', title: 'Answer Reveal',      component: <AnswerRevealScreen />,     section: 'Discovery' },

    // Circles
    { id: 'circ-01', title: 'Circles Home', component: <CirclesHomeScreen />, section: 'Circles', showNav: true },
    { id: 'circ-02', title: 'Circle Room',  component: <CircleRoomScreen />,  section: 'Circles' },

    // Chat
    { id: 'chat-01', title: 'Chat List',    component: <ChatListScreen />,    section: 'Chat', showNav: true },
    { id: 'chat-02', title: 'Chat Thread',  component: <ChatThreadScreen />,  section: 'Chat' },
    { id: 'chat-03', title: 'Silence Mode', component: <SilenceModeScreen />, section: 'Chat' },

    // Profile
    { id: 'prof-01', title: 'Profile',           component: <ProfileHomeScreen />,      section: 'Profile', showNav: true },
    { id: 'prof-02', title: 'Interest Passport', component: <InterestPassportScreen />, section: 'Profile' },
    { id: 'prof-03', title: 'Preferences',       component: <PreferencesScreen />,      section: 'Profile' },
    { id: 'prof-04', title: 'Privacy & Safety',  component: <PrivacyScreen />,          section: 'Profile' },
  ];

  // Build a quick ID → index map
  const screenIdToIndex: Record<string, number> = {};
  screens.forEach((s, idx) => { screenIdToIndex[s.id] = idx; });

  const syncTab = (idx: number) => {
    const screen = screens[idx];
    if      (screen.section === 'Home')      setActiveTab(0);
    else if (screen.section === 'Discovery') setActiveTab(1);
    else if (screen.section === 'Circles')   setActiveTab(2);
    else if (screen.section === 'Chat')      setActiveTab(3);
    else if (screen.section === 'Profile')   setActiveTab(4);
  };

  const navigateTo = (screenId: string) => {
    const idx = screenIdToIndex[screenId];
    if (idx === undefined) return;
    history.current.push(currentScreen);
    setCurrentScreen(idx);
    syncTab(idx);
    try {
      window.history.pushState({ screenId }, '');
    } catch { /* ignore */ }
  };

  const goBack = useCallback((fallback?: string) => {
    const prev = history.current.pop();
    if (prev !== undefined) {
      setCurrentScreen(prev);
      syncTab(prev);
    } else if (fallback) {
      const idx = screenIdToIndex[fallback];
      if (idx !== undefined) {
        setCurrentScreen(idx);
        syncTab(idx);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle Android/mobile system Back gesture inside the standalone PWA.
  useEffect(() => {
    const onPopState = () => {
      if (history.current.length > 0) {
        const prev = history.current.pop();
        if (prev !== undefined) {
          setCurrentScreen(prev);
          syncTab(prev);
        }
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showToast = useCallback((message: string) => {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const resetApp = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      sessionStorage.removeItem(STORAGE_KEY);
    } catch { /* ignore */ }
    history.current = [];
    setAppState(defaultAppState);
    setCurrentScreen(0);
    setActiveTab(0);
  };

  // Restore saved screen on same-tab refresh, or open Splash prompt for new browser/tab.
  useEffect(() => {
    if (saved.isSameTabRefresh && saved.screenId && screenIdToIndex[saved.screenId] !== undefined) {
      const idx = screenIdToIndex[saved.screenId];
      setCurrentScreen(idx);
      syncTab(idx);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist session to sessionStorage (current tab) and localStorage (only when logged in + keepLoggedIn).
  const hydrated = useRef(false);
  useEffect(() => {
    if (!hydrated.current) { hydrated.current = true; return; }
    const currentId = screens[currentScreen].id;
    const stateToSave: AppState = !currentId.startsWith('onb-')
      ? { ...appState, lastActiveScreenId: currentId }
      : appState;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ screenId: currentId, appState: stateToSave }));
      if (stateToSave.isLoggedIn && stateToSave.keepLoggedIn) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ screenId: currentId, appState: stateToSave }));
      } else {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch { /* storage unavailable: ignore */ }
  });

  const updateAppState = (updates: Partial<AppState>) => {
    setAppState(prev => ({ ...prev, ...updates }));
  };

  const currentScreenData = screens[currentScreen];

  const liveUnreadCount = Object.values(liveState.threads).reduce((sum, t) => {
    const unseen = t.messages.filter(
      m => m.sender !== appState.username && !m.seenBy.includes(appState.username)
    ).length;
    return sum + unseen;
  }, 0);

  const unreadChatsCount = liveUnreadCount + Object.values(INITIAL_CHAT_PARTNERS).filter(
    p => p.name !== 'study_buddy' && !appState.blockedUsers.includes(p.name) && !appState.readChats.includes(p.name) && p.unread > 0
  ).reduce((sum, p) => sum + p.unread, 0);

  const discoveryBadge = liveState.incomingInterests.length + liveState.matches.filter(m => !m.myAnswer).length;

  const circlesBadge = ['sci-fi', 'night-owls', ...appState.createdCircleIds].reduce((sum, id) => {
    const c = BASE_CIRCLES[id];
    if (!c || appState.leftCircles.includes(c.name)) return sum;
    return sum + c.unread;
  }, 0);

  const navItems = [
    { icon: <HomeIcon className="w-6 h-6" />,     label: 'Home',      active: activeTab === 0, badge: 0, onClick: () => { setActiveTab(0); navigateTo('home-01'); } },
    { icon: <Compass className="w-6 h-6" />,      label: 'Discovery', active: activeTab === 1, badge: discoveryBadge, onClick: () => { setActiveTab(1); navigateTo('disc-01'); } },
    { icon: <Users className="w-6 h-6" />,        label: 'Circles',   active: activeTab === 2, badge: circlesBadge, onClick: () => { setActiveTab(2); navigateTo('circ-01'); } },
    { icon: <MessageCircle className="w-6 h-6" />,label: 'Chat',      active: activeTab === 3, badge: unreadChatsCount, onClick: () => { setActiveTab(3); navigateTo('chat-01'); } },
    { icon: <User className="w-6 h-6" />,         label: 'Profile',   active: activeTab === 4, badge: 0, onClick: () => { setActiveTab(4); navigateTo('prof-01'); } },
  ];

  const appViewport = (
    <div className="h-full w-full bg-white overflow-hidden relative">
      <AppContext.Provider value={{ navigateTo, goBack, appState, updateAppState, showToast, resetApp, liveEnabled, liveState, refreshLiveState }}>
        {currentScreenData.component}

        {/* Toast */}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="absolute left-4 right-4 bottom-24 z-[60] bg-neutral-900 text-white text-sm rounded-2xl px-4 py-3 shadow-xl animate-in fade-in slide-in-from-bottom-2"
          >
            {toast}
          </div>
        )}

        {/* Bottom Navigation — only on main screens */}
        {currentScreenData.showNav && (
          <div className="absolute bottom-0 left-0 right-0 z-30">
            <BottomNav items={navItems} />
          </div>
        )}
      </AppContext.Provider>
    </div>
  );

  // Default Mobile PWA / App Mode: full-screen on phones, clean centered app viewport on desktop.
  if (!isPrototypeMode) {
    return (
      <div className="w-full h-[100dvh] bg-gradient-to-br from-violet-50 via-neutral-50 to-cyan-50 flex items-center justify-center sm:p-4 overflow-hidden">
        <div className="w-full h-[100dvh] sm:max-w-[430px] sm:h-[min(860px,95dvh)] sm:rounded-[32px] sm:shadow-2xl sm:border sm:border-neutral-200/80 overflow-hidden bg-white">
          {appViewport}
        </div>
      </div>
    );
  }

  return (
    <div className="size-full bg-neutral-100 flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-700 px-6 py-4 text-white shadow-lg">
        <div className="flex items-center justify-between max-w-[1200px] mx-auto">
          <div>
            <h1 className="text-2xl font-bold mb-1 text-white">Kindred — Hi-Fi Prototype</h1>
            <p className="text-sm text-primary-100">
              {currentScreenData.section && `${currentScreenData.section} → `}
              {currentScreenData.title}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {liveEnabled && (
              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold bg-cyan-500/25 border border-cyan-300/40 text-white px-2.5 py-1 rounded-full">
                <span className="w-2 h-2 rounded-full bg-cyan-300 animate-pulse" />
                Live Sync ({liveState.peers.length + (appState.isLoggedIn && appState.username ? 1 : 0)} online)
              </span>
            )}
            <span className="text-sm font-mono bg-white/20 text-white px-3 py-1 rounded-lg">
              {String(currentScreen + 1).padStart(2, '0')} / {screens.length}
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex items-center justify-center py-8 px-14 sm:p-8">
        <div className="relative" style={{ width: 393 * scale, height: 852 * scale }}>
         <div style={{ width: 393, height: 852, transform: `scale(${scale})`, transformOrigin: 'top left' }}>
          {/* Phone Frame */}
          <div
            className="bg-neutral-900 relative mx-auto shadow-2xl"
            style={{ width: '393px', height: '852px', borderRadius: '50px', padding: '12px' }}
          >
            {/* Phone notch */}
            <div
              className="absolute top-0 left-1/2 -translate-x-1/2 bg-neutral-900 z-10"
              style={{ width: '150px', height: '30px', borderRadius: '0 0 20px 20px' }}
            />

            {/* Screen Content */}
            <div className="h-full bg-white overflow-hidden relative" style={{ borderRadius: '40px' }}>
              {appViewport}
            </div>
          </div>

         </div>
          {/* Navigation Arrows */}
          <button
            onClick={() => { const next = Math.max(0, currentScreen - 1); setCurrentScreen(next); syncTab(next); }}
            disabled={currentScreen === 0}
            aria-label="Previous screen" className="absolute left-[-56px] sm:left-[-80px] top-1/2 -translate-y-1/2 w-10 h-10 sm:w-14 sm:h-14 rounded-full bg-white border-2 border-neutral-300 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed hover:bg-neutral-50 hover:scale-105 transition-all shadow-lg"
          >
            <ChevronLeft size={28} className="text-neutral-700" />
          </button>
          <button
            onClick={() => { const next = Math.min(screens.length - 1, currentScreen + 1); setCurrentScreen(next); syncTab(next); }}
            disabled={currentScreen === screens.length - 1}
            aria-label="Next screen" className="absolute right-[-56px] sm:right-[-80px] top-1/2 -translate-y-1/2 w-10 h-10 sm:w-14 sm:h-14 rounded-full bg-white border-2 border-neutral-300 flex items-center justify-center disabled:opacity-30 disabled:cursor-not-allowed hover:bg-neutral-50 hover:scale-105 transition-all shadow-lg"
          >
            <ChevronRight size={28} className="text-neutral-700" />
          </button>
        </div>
      </div>

      {/* Footer — Section Quick Nav */}
      <div className="bg-white border-t-2 border-neutral-200 px-6 py-4 shadow-lg">
        <div className="max-w-[1200px] mx-auto">
          <div className="flex items-center justify-center gap-2 mb-4 flex-wrap">
            {['Onboarding', 'Home', 'Discovery', 'Circles', 'Chat', 'Profile'].map((section) => {
              const sectionScreens = screens.filter((s) => s.section === section);
              const isActive = currentScreenData.section === section;
              const firstScreenIdx = screens.findIndex((s) => s.section === section);
              return (
                <button
                  key={section}
                  onClick={() => { if (firstScreenIdx !== -1) { setCurrentScreen(firstScreenIdx); syncTab(firstScreenIdx); } }}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all ${ isActive ? 'bg-primary-600 text-white shadow-md scale-105' : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200' }`}
                >
                  {section} ({sectionScreens.length})
                </button>
              );
            })}
          </div>

          {/* Screen Dots */}
          <div className="flex items-center justify-center gap-1.5 overflow-x-auto pb-2">
            {screens.map((screen, idx) => (
              <button
                key={screen.id}
                aria-label={`${screen.section}: ${screen.title}`}
                aria-current={currentScreen === idx ? 'true' : undefined}
                onClick={() => { setCurrentScreen(idx); syncTab(idx); }}
                className={`transition-all flex-shrink-0 ${currentScreen === idx ? 'scale-125' : 'hover:scale-110'}`}
                style={{
                  width: currentScreen === idx ? '32px' : '8px',
                  height: '8px',
                  borderRadius: '4px',
                  backgroundColor: currentScreen === idx ? '#8b5cf6' : '#d1d5db',
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}