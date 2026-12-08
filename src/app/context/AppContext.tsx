import { createContext, useContext } from 'react';
import {
  ChatMessage,
  CircleMessage,
  INITIAL_CHAT_THREADS,
  MoodPost,
} from '../data/campusData';
import { emptyLiveSnapshot, LiveStateSnapshot } from '../lib/liveSync';

export interface NotificationPrefs {
  newMatches: boolean;
  newMessages: boolean;
  circleActivity: boolean;
  dailyMood: boolean;
}

export interface VisibilityPrefs {
  showInDiscovery: boolean;
  showMoodPublicly: boolean;
  showOnlineStatus: boolean;
}

export interface DiscoveryFilters {
  year: 'Any' | '1st' | '2nd' | '3rd' | '4th+';
  sameMoodOnly: boolean;
  sharedInterestsMin: number;
}

export interface QuietHours {
  enabled: boolean;
  from: string;
  to: string;
}

export interface Report {
  user: string;
  reason: string;
  at: number;
}

export interface AppState {
  selectedCollege: string | null;
  isLoggedIn: boolean;
  /** Whether to remember the session across browser restarts. */
  keepLoggedIn: boolean;
  /** Last visited in-app screen so returning users can resume where they left off. */
  lastActiveScreenId: string;
  username: string;
  selectedInterests: string[];
  selectedMood: string | null;
  moodBoardFilter: 'All' | 'Happy' | 'Calm' | 'Down' | 'Anxious' | 'Thoughtful';
  userMoodPosts: MoodPost[];
  iceBreakerPromptIdx: number;
  iceBreakerAnswer?: string;
  /** Verified college email (never shown to other users). */
  collegeEmail?: string;
  collegeOnly: boolean;
  notifications: NotificationPrefs;
  visibility: VisibilityPrefs;
  /** Safety: usernames the user has blocked. */
  blockedUsers: string[];
  reports: Report[];
  discoveryFilters: DiscoveryFilters;
  quietHours: QuietHours;
  /** Circles the user has left (hidden from Circles). */
  leftCircles: string[];
  /** Suggested circle IDs the user has accepted & created. */
  createdCircleIds: string[];
  /** Suggested circle IDs the user has dismissed. */
  dismissedSuggestionIds: number[];
  /** Currently open circle room ID. */
  activeCircleId: string;
  /** Persisted messages per circle ID. */
  circleMessages: Record<string, CircleMessage[]>;
  /** Currently open match candidate ID in Discovery / Reveal / Ice Breaker. */
  activeMatchId: string;
  /** Candidate IDs the user sent interest to (waiting in Match Queue). */
  sentMatchIds: string[];
  /** Candidate IDs skipped in Discovery. */
  skippedMatchIds: string[];
  /** Incoming interested candidates dismissed in Match Queue. */
  dismissedIncomingIds: string[];
  /** Currently open chat partner username. */
  activeChatPartner: string;
  /** Persisted 1:1 chat histories keyed by partner username. */
  chatThreads: Record<string, ChatMessage[]>;
  /** Chat partners whose unread counts have been read. */
  readChats: string[];
  /** Usernames the user has chosen to reveal their identity to. */
  revealedTo: string[];
}

export const defaultAppState: AppState = {
  selectedCollege: null,
  isLoggedIn: false,
  keepLoggedIn: true,
  lastActiveScreenId: 'home-01',
  username: '',
  selectedInterests: [],
  selectedMood: null,
  moodBoardFilter: 'Happy',
  userMoodPosts: [],
  iceBreakerPromptIdx: 0,
  collegeOnly: true,
  notifications: { newMatches: true, newMessages: true, circleActivity: false, dailyMood: true },
  visibility: { showInDiscovery: true, showMoodPublicly: false, showOnlineStatus: false },
  blockedUsers: [],
  reports: [],
  discoveryFilters: { year: 'Any', sameMoodOnly: false, sharedInterestsMin: 1 },
  quietHours: { enabled: false, from: '23:00', to: '07:00' },
  leftCircles: [],
  createdCircleIds: [],
  dismissedSuggestionIds: [],
  activeCircleId: 'sci-fi',
  circleMessages: {},
  activeMatchId: 'cand-1',
  sentMatchIds: [],
  skippedMatchIds: [],
  dismissedIncomingIds: [],
  activeChatPartner: 'username_42',
  chatThreads: INITIAL_CHAT_THREADS,
  readChats: [],
  revealedTo: [],
};

interface AppContextType {
  navigateTo: (screenId: string) => void;
  /** Go to the previously visited screen (falls back to `fallback`). */
  goBack: (fallback?: string) => void;
  appState: AppState;
  updateAppState: (updates: Partial<AppState>) => void;
  /** Show a short confirmation toast inside the phone frame. */
  showToast: (message: string) => void;
  /** Clear persisted data and restart the prototype. */
  resetApp: () => void;
  /** Whether Vite local multi-browser sync server is active. */
  liveEnabled: boolean;
  /** Live cross-browser peers, matches, ice-breakers, chats, and silence state. */
  liveState: LiveStateSnapshot;
  /** Manually refresh live sync snapshot from server. */
  refreshLiveState: () => Promise<void>;
}

export const AppContext = createContext<AppContextType | null>(null);

export { emptyLiveSnapshot };

export function useAppContext(): AppContextType {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppContext must be used within AppContext.Provider');
  return ctx;
}
