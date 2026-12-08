/** Client helpers for local multi-browser live sync via Vite dev middleware. */

export interface LivePeer {
  username: string;
  college: string | null;
  mood: string | null;
  interests: string[];
  online: boolean;
}

export interface LiveMatchView {
  id: string;
  partner: string;
  partnerMood: string | null;
  partnerInterests: string[];
  createdAt: number;
  questionIdx: number;
  myAnswer: string | null;
  partnerAnswered: boolean;
  partnerAnswer: string | null;
  bothAnswered: boolean;
}

export interface LiveChatMessage {
  id: number;
  sender: string;
  text: string | null;
  iceBreaker?: string;
  at: number;
  seenBy: string[];
}

export interface LiveSilenceView {
  activeUsers: string[];
  startedAt: number;
  lastReaction?: { by: string; emoji: string; at: number };
}

export interface LiveStateSnapshot {
  peers: LivePeer[];
  interestsSent: string[];
  skipped: string[];
  incomingInterests: string[];
  matches: LiveMatchView[];
  threads: Record<string, { partner: string; messages: LiveChatMessage[] }>;
  silence: Record<string, LiveSilenceView>;
  revealedToMe: Record<string, string>;
}

export const emptyLiveSnapshot: LiveStateSnapshot = {
  peers: [],
  interestsSent: [],
  skipped: [],
  incomingInterests: [],
  matches: [],
  threads: {},
  silence: {},
  revealedToMe: {},
};

async function postJson<T = { ok: boolean }>(path: string, body: unknown): Promise<T | null> {
  try {
    const res = await fetch(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function checkLiveAvailable(): Promise<boolean> {
  try {
    const res = await fetch('/api/live/health', { cache: 'no-store' });
    if (!res.ok) return false;
    const data = (await res.json()) as { mode?: string };
    return data.mode === 'local-sync';
  } catch {
    return false;
  }
}

export async function fetchLiveState(username: string): Promise<LiveStateSnapshot | null> {
  if (!username) return null;
  try {
    const res = await fetch(`/api/live/state?username=${encodeURIComponent(username)}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return (await res.json()) as LiveStateSnapshot;
  } catch {
    return null;
  }
}

export function upsertLiveUser(payload: {
  username: string;
  college: string | null;
  collegeEmail?: string;
  mood: string | null;
  interests: string[];
  showInDiscovery: boolean;
  collegeOnly: boolean;
}) {
  return postJson('/api/live/upsert-user', payload);
}

export function postLiveMatchAction(
  from: string,
  to: string,
  action: 'interest' | 'skip' | 'undo_skip',
) {
  return postJson<{ ok: boolean; mutual?: boolean; matchId?: string }>('/api/live/match-action', {
    from,
    to,
    action,
  });
}

export function postLiveIceBreaker(
  from: string,
  partner: string,
  questionIdx: number,
  answer: string,
) {
  return postJson<{ ok: boolean; bothAnswered?: boolean }>('/api/live/ice-breaker', {
    from,
    partner,
    questionIdx,
    answer,
  });
}

export function postLiveChat(
  from: string,
  to: string,
  text: string | null,
  iceBreaker?: string,
) {
  return postJson('/api/live/chat', { from, to, text, iceBreaker });
}

export function postLiveChatSeen(reader: string, partner: string) {
  return postJson('/api/live/chat/seen', { reader, partner });
}

export function postLiveSilence(
  from: string,
  partner: string,
  action: 'join' | 'leave' | 'react',
  emoji?: string,
) {
  return postJson('/api/live/silence', { from, partner, action, emoji });
}

export function postLiveSafety(
  from: string,
  target: string,
  action: 'block' | 'unblock' | 'reveal',
) {
  return postJson('/api/live/safety', { from, target, action });
}
