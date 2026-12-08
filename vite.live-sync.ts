import type { IncomingMessage, ServerResponse } from 'node:http';
import type { Plugin } from 'vite';

interface LiveUser {
  username: string;
  college: string | null;
  collegeEmail?: string;
  mood: string | null;
  interests: string[];
  showInDiscovery: boolean;
  collegeOnly: boolean;
  updatedAt: number;
}

interface LiveMatch {
  id: string; // sorted pair key u1::u2
  users: [string, string];
  createdAt: number;
  questionIdx: number;
  answers: Record<string, string>;
}

interface LiveMessage {
  id: number;
  sender: string;
  text: string | null;
  iceBreaker?: string;
  at: number;
  seenBy: string[];
}

interface LiveSilence {
  activeUsers: string[];
  startedAt: number;
  lastReaction?: { by: string; emoji: string; at: number };
}

function pairId(a: string, b: string): string {
  return [a, b].sort().join('::');
}

function readJsonBody(req: IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk: Buffer) => {
      raw += chunk.toString('utf8');
      if (raw.length > 100_000) reject(new Error('Body too large'));
    });
    req.on('end', () => {
      try {
        resolve(raw ? (JSON.parse(raw) as Record<string, unknown>) : {});
      } catch {
        resolve({});
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res: ServerResponse, status: number, payload: unknown) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(payload));
}

/**
 * Local multi-browser sync plugin for Vite dev server.
 * Enables two browsers on the same machine/LAN to discover each other,
 * mutually match, answer ice-breakers simultaneously, and chat live.
 */
export function kindredLiveSyncPlugin(): Plugin {
  const users = new Map<string, LiveUser>();
  const interestEdges = new Map<string, Set<string>>(); // from -> Set<to>
  const skipEdges = new Map<string, Set<string>>(); // from -> Set<to>
  const blockEdges = new Map<string, Set<string>>(); // from -> Set<to>
  const revealEdges = new Map<string, Set<string>>(); // from -> Set<to>
  const matches = new Map<string, LiveMatch>(); // pairId -> match
  const threads = new Map<string, LiveMessage[]>(); // pairId -> messages
  const silenceMap = new Map<string, LiveSilence>(); // pairId -> silence
  const sseClients = new Set<ServerResponse>();

  const broadcast = (reason: string) => {
    const data = `event: sync\ndata: ${JSON.stringify({ reason, ts: Date.now() })}\n\n`;
    for (const client of sseClients) {
      try {
        client.write(data);
      } catch {
        sseClients.delete(client);
      }
    }
  };

  const addEdge = (map: Map<string, Set<string>>, from: string, to: string) => {
    let set = map.get(from);
    if (!set) {
      set = new Set();
      map.set(from, set);
    }
    set.add(to);
  };

  const removeEdge = (map: Map<string, Set<string>>, from: string, to: string) => {
    map.get(from)?.delete(to);
  };

  const isBlockedEither = (a: string, b: string) =>
    Boolean(blockEdges.get(a)?.has(b) || blockEdges.get(b)?.has(a));

  return {
    name: 'kindred-local-live-sync',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url || '';
        if (!url.startsWith('/api/live')) return next();

        const parsed = new URL(url, 'http://localhost');
        const pathname = parsed.pathname;

        if (req.method === 'GET' && pathname === '/api/live/health') {
          return sendJson(res, 200, { ok: true, mode: 'local-sync', onlineUsers: users.size });
        }

        if (req.method === 'GET' && pathname === '/api/live/events') {
          res.writeHead(200, {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache',
            Connection: 'keep-alive',
          });
          res.write(`event: sync\ndata: ${JSON.stringify({ reason: 'connected', ts: Date.now() })}\n\n`);
          sseClients.add(res);
          req.on('close', () => sseClients.delete(res));
          return;
        }

        if (req.method === 'POST' && pathname === '/api/live/upsert-user') {
          const body = await readJsonBody(req);
          const username = String(body.username || '').trim();
          if (!username) return sendJson(res, 400, { error: 'username required' });
          const existing = users.get(username);
          users.set(username, {
            username,
            college: typeof body.college === 'string' ? body.college : (existing?.college ?? null),
            collegeEmail: typeof body.collegeEmail === 'string' ? body.collegeEmail : existing?.collegeEmail,
            mood: typeof body.mood === 'string' ? body.mood : (body.mood === null ? null : (existing?.mood ?? null)),
            interests: Array.isArray(body.interests) ? body.interests.map(String) : (existing?.interests ?? []),
            showInDiscovery: body.showInDiscovery !== false,
            collegeOnly: body.collegeOnly !== false,
            updatedAt: Date.now(),
          });
          broadcast('user_updated');
          return sendJson(res, 200, { ok: true });
        }

        if (req.method === 'GET' && pathname === '/api/live/state') {
          const meName = (parsed.searchParams.get('username') || '').trim();
          const me = users.get(meName);

          const peers = Array.from(users.values())
            .filter(u => {
              if (!meName || u.username === meName) return false;
              if (!u.showInDiscovery) return false;
              if (isBlockedEither(meName, u.username)) return false;
              if (me?.collegeOnly && me.college && u.college && me.college !== u.college) return false;
              if (u.collegeOnly && me?.college && u.college && me.college !== u.college) return false;
              return true;
            })
            .map(u => ({
              username: u.username,
              college: u.college,
              mood: u.mood,
              interests: u.interests,
              online: Date.now() - u.updatedAt < 120_000,
            }));

          const interestsSent = Array.from(interestEdges.get(meName) ?? []).filter(
            other => !isBlockedEither(meName, other)
          );
          const skipped = Array.from(skipEdges.get(meName) ?? []);

          const incomingInterests: string[] = [];
          for (const [from, targets] of interestEdges.entries()) {
            if (
              from !== meName &&
              targets.has(meName) &&
              !isBlockedEither(meName, from) &&
              !skipEdges.get(meName)?.has(from) &&
              !matches.has(pairId(meName, from))
            ) {
              incomingInterests.push(from);
            }
          }

          const myMatches = Array.from(matches.values())
            .filter(m => m.users.includes(meName) && !isBlockedEither(m.users[0], m.users[1]))
            .map(m => {
              const partner = m.users[0] === meName ? m.users[1] : m.users[0];
              const myAnswer = m.answers[meName];
              const partnerHasAnswered = Boolean(m.answers[partner]);
              const bothAnswered = Boolean(myAnswer && partnerHasAnswered);
              const partnerProfile = users.get(partner);
              return {
                id: m.id,
                partner,
                partnerMood: partnerProfile?.mood ?? null,
                partnerInterests: partnerProfile?.interests ?? [],
                createdAt: m.createdAt,
                questionIdx: m.questionIdx,
                myAnswer: myAnswer ?? null,
                partnerAnswered: partnerHasAnswered,
                partnerAnswer: bothAnswered ? m.answers[partner] : null,
                bothAnswered,
              };
            });

          const myThreads: Record<string, { partner: string; messages: LiveMessage[] }> = {};
          for (const [pid, msgs] of threads.entries()) {
            const [u1, u2] = pid.split('::');
            if (u1 !== meName && u2 !== meName) continue;
            const partner = u1 === meName ? u2 : u1;
            if (isBlockedEither(meName, partner)) continue;
            myThreads[partner] = { partner, messages: msgs };
          }

          const mySilence: Record<string, LiveSilence> = {};
          for (const [pid, s] of silenceMap.entries()) {
            const [u1, u2] = pid.split('::');
            if (u1 !== meName && u2 !== meName) continue;
            const partner = u1 === meName ? u2 : u1;
            if (!isBlockedEither(meName, partner)) {
              mySilence[partner] = s;
            }
          }

          const revealedToMe: Record<string, string> = {};
          for (const [from, targets] of revealEdges.entries()) {
            if (targets.has(meName)) {
              revealedToMe[from] = users.get(from)?.collegeEmail || `${from}@campus.edu`;
            }
          }

          return sendJson(res, 200, {
            peers,
            interestsSent,
            skipped,
            incomingInterests,
            matches: myMatches,
            threads: myThreads,
            silence: mySilence,
            revealedToMe,
          });
        }

        if (req.method === 'POST' && pathname === '/api/live/match-action') {
          const body = await readJsonBody(req);
          const from = String(body.from || '').trim();
          const to = String(body.to || '').trim();
          const action = String(body.action || '');
          if (!from || !to) return sendJson(res, 400, { error: 'from and to required' });

          if (action === 'skip') {
            addEdge(skipEdges, from, to);
            removeEdge(interestEdges, from, to);
            broadcast('match_skip');
            return sendJson(res, 200, { ok: true, mutual: false });
          }

          if (action === 'undo_skip') {
            removeEdge(skipEdges, from, to);
            broadcast('match_undo_skip');
            return sendJson(res, 200, { ok: true });
          }

          if (action === 'interest') {
            removeEdge(skipEdges, from, to);
            addEdge(interestEdges, from, to);
            const isMutual = Boolean(interestEdges.get(to)?.has(from));
            const pid = pairId(from, to);
            if (isMutual && !matches.has(pid)) {
              const sorted = [from, to].sort() as [string, string];
              matches.set(pid, {
                id: pid,
                users: sorted,
                createdAt: Date.now(),
                questionIdx: 0,
                answers: {},
              });
            }
            broadcast(isMutual ? 'mutual_match' : 'interest_sent');
            return sendJson(res, 200, { ok: true, mutual: isMutual, matchId: pid });
          }

          return sendJson(res, 400, { error: 'unknown action' });
        }

        if (req.method === 'POST' && pathname === '/api/live/ice-breaker') {
          const body = await readJsonBody(req);
          const from = String(body.from || '').trim();
          const partner = String(body.partner || '').trim();
          const answer = String(body.answer || '').trim();
          const questionIdx = Number(body.questionIdx ?? 0);
          if (!from || !partner || !answer) return sendJson(res, 400, { error: 'missing fields' });

          const pid = pairId(from, partner);
          let m = matches.get(pid);
          if (!m) {
            const sorted = [from, partner].sort() as [string, string];
            m = { id: pid, users: sorted, createdAt: Date.now(), questionIdx, answers: {} };
            matches.set(pid, m);
          }
          // Keep the first locked questionIdx if partner already answered, else set current
          if (Object.keys(m.answers).length === 0) {
            m.questionIdx = questionIdx;
          }
          m.answers[from] = answer;
          broadcast('ice_breaker_answered');
          return sendJson(res, 200, {
            ok: true,
            bothAnswered: Boolean(m.answers[from] && m.answers[partner]),
          });
        }

        if (req.method === 'POST' && pathname === '/api/live/chat') {
          const body = await readJsonBody(req);
          const from = String(body.from || '').trim();
          const to = String(body.to || '').trim();
          const text = body.text === null ? null : String(body.text || '').trim();
          const iceBreaker = typeof body.iceBreaker === 'string' ? body.iceBreaker : undefined;
          if (!from || !to || (!text && !iceBreaker)) {
            return sendJson(res, 400, { error: 'invalid chat payload' });
          }
          if (isBlockedEither(from, to)) return sendJson(res, 403, { error: 'blocked' });

          const pid = pairId(from, to);
          const list = threads.get(pid) ?? [];
          list.push({
            id: Date.now() + Math.floor(Math.random() * 1000),
            sender: from,
            text,
            iceBreaker,
            at: Date.now(),
            seenBy: [from],
          });
          threads.set(pid, list);
          broadcast('chat_message');
          return sendJson(res, 200, { ok: true });
        }

        if (req.method === 'POST' && pathname === '/api/live/chat/seen') {
          const body = await readJsonBody(req);
          const reader = String(body.reader || '').trim();
          const partner = String(body.partner || '').trim();
          if (!reader || !partner) return sendJson(res, 400, { error: 'reader and partner required' });
          const pid = pairId(reader, partner);
          const list = threads.get(pid);
          let changed = false;
          if (list) {
            for (const msg of list) {
              if (!msg.seenBy.includes(reader)) {
                msg.seenBy.push(reader);
                changed = true;
              }
            }
          }
          if (changed) broadcast('chat_seen');
          return sendJson(res, 200, { ok: true });
        }

        if (req.method === 'POST' && pathname === '/api/live/silence') {
          const body = await readJsonBody(req);
          const from = String(body.from || '').trim();
          const partner = String(body.partner || '').trim();
          const action = String(body.action || '');
          const emoji = typeof body.emoji === 'string' ? body.emoji : undefined;
          if (!from || !partner) return sendJson(res, 400, { error: 'missing fields' });

          const pid = pairId(from, partner);
          const current = silenceMap.get(pid) ?? { activeUsers: [], startedAt: Date.now() };
          if (action === 'join') {
            if (!current.activeUsers.includes(from)) current.activeUsers.push(from);
            if (current.activeUsers.length === 1) current.startedAt = Date.now();
          } else if (action === 'leave') {
            current.activeUsers = current.activeUsers.filter(u => u !== from);
          } else if (action === 'react' && emoji) {
            current.lastReaction = { by: from, emoji, at: Date.now() };
          }
          silenceMap.set(pid, current);
          broadcast('silence_update');
          return sendJson(res, 200, { ok: true });
        }

        if (req.method === 'POST' && pathname === '/api/live/safety') {
          const body = await readJsonBody(req);
          const from = String(body.from || '').trim();
          const target = String(body.target || '').trim();
          const action = String(body.action || '');
          if (!from || !target) return sendJson(res, 400, { error: 'missing fields' });
          if (action === 'block') addEdge(blockEdges, from, target);
          if (action === 'unblock') removeEdge(blockEdges, from, target);
          if (action === 'reveal') addEdge(revealEdges, from, target);
          broadcast('safety_update');
          return sendJson(res, 200, { ok: true });
        }

        return sendJson(res, 404, { error: 'Not found' });
      });
    },
  };
}
