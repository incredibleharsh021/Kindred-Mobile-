import { useEffect, useState } from 'react';
import { Flag, Ban, Eye, ShieldCheck, ChevronRight } from 'lucide-react';
import { BottomSheet, Button } from './HiFiComponents';
import { useAppContext } from '../../context/AppContext';
import { postLiveSafety } from '../../lib/liveSync';

type Mode = 'menu' | 'report' | 'block' | 'reveal';

const REPORT_REASONS = [
  'Harassment or bullying',
  'Asked for personal details',
  'Inappropriate content',
  'Spam or scam',
  'Something else',
];

interface SafetySheetProps {
  open: boolean;
  onClose: () => void;
  /** Pseudonymous username of the person this sheet is about. */
  user: string;
  /** Called after the user is blocked (e.g. to leave the conversation). */
  onBlocked?: () => void;
}

/**
 * Block / report / reveal-identity flow shared by chats and matches.
 * Every destructive or identity-revealing action requires a confirmation step.
 */
export function SafetySheet({ open, onClose, user, onBlocked }: SafetySheetProps) {
  const { appState, updateAppState, showToast, liveEnabled, refreshLiveState } = useAppContext();
  const [mode, setMode] = useState<Mode>('menu');
  const [reason, setReason] = useState<string | null>(null);

  useEffect(() => {
    if (open) { setMode('menu'); setReason(null); }
  }, [open]);

  const alreadyRevealed = appState.revealedTo.includes(user);

  const submitReport = () => {
    if (!reason) return;
    updateAppState({ reports: [...appState.reports, { user, reason, at: Date.now() }] });
    onClose();
    showToast('Report sent. Our team reviews every report.');
  };

  const confirmBlock = () => {
    updateAppState({ blockedUsers: [...new Set([...appState.blockedUsers, user])] });
    if (liveEnabled && appState.username) {
      postLiveSafety(appState.username, user, 'block').then(() => refreshLiveState());
    }
    onClose();
    showToast(`${user} blocked. They can't contact you.`);
    onBlocked?.();
  };

  const confirmReveal = () => {
    updateAppState({ revealedTo: [...appState.revealedTo, user] });
    if (liveEnabled && appState.username) {
      postLiveSafety(appState.username, user, 'reveal').then(() => refreshLiveState());
    }
    onClose();
    showToast(`Identity shared with ${user}.`);
  };

  const titles: Record<Mode, string> = {
    menu: user,
    report: `Report ${user}`,
    block: `Block ${user}?`,
    reveal: 'Reveal your identity?',
  };

  const Row = ({ icon, label, detail, onClick, danger }: { icon: React.ReactNode; label: string; detail: string; onClick: () => void; danger?: boolean }) => (
    <button
      type="button"
      onClick={onClick}
      className="w-full flex items-center gap-3 p-3 rounded-2xl hover:bg-neutral-50 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
    >
      <span className={`w-10 h-10 rounded-xl flex items-center justify-center ${danger ? 'bg-red-50 text-red-600' : 'bg-violet-50 text-violet-600'}`}>{icon}</span>
      <span className="flex-1">
        <span className={`block font-semibold text-sm ${danger ? 'text-red-600' : 'text-neutral-900'}`}>{label}</span>
        <span className="block text-xs text-neutral-500">{detail}</span>
      </span>
      <ChevronRight className="w-4 h-4 text-neutral-400" />
    </button>
  );

  return (
    <BottomSheet open={open} onClose={onClose} title={titles[mode]}>
      <h2 className="text-xl font-bold text-neutral-900">{titles[mode]}</h2>

      {mode === 'menu' && (
        <div className="space-y-1">
          <Row icon={<Flag className="w-5 h-5" />} label="Report" detail="Tell us what went wrong" onClick={() => setMode('report')} />
          <Row icon={<Ban className="w-5 h-5" />} label="Block" detail="Stop all messages from this person" onClick={() => setMode('block')} danger />
          <Row
            icon={<Eye className="w-5 h-5" />}
            label={alreadyRevealed ? 'Identity already shared' : 'Reveal my identity'}
            detail={alreadyRevealed ? 'They can see your real name' : 'Optional. Share your real name with them'}
            onClick={() => !alreadyRevealed && setMode('reveal')}
          />
          <Button variant="ghost" fullWidth onClick={onClose}>Cancel</Button>
        </div>
      )}

      {mode === 'report' && (
        <div className="space-y-3">
          <p className="text-sm text-neutral-600">Reports are anonymous. {user} will not know it was you.</p>
          <div role="radiogroup" aria-label="Report reason" className="space-y-2">
            {REPORT_REASONS.map((r) => (
              <button
                key={r}
                type="button"
                role="radio"
                aria-checked={reason === r}
                onClick={() => setReason(r)}
                className={`w-full text-left px-4 py-3 rounded-xl border text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                  reason === r ? 'border-violet-500 bg-violet-50 text-violet-900 font-semibold' : 'border-neutral-200 text-neutral-700'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
          <div className="flex gap-3">
            <Button variant="ghost" fullWidth onClick={() => setMode('menu')}>Back</Button>
            <Button variant="danger" fullWidth disabled={!reason} onClick={submitReport}>Send report</Button>
          </div>
        </div>
      )}

      {mode === 'block' && (
        <div className="space-y-4">
          <p className="text-sm text-neutral-600 leading-relaxed">
            You won't see each other in Discovery, Circles or Chat. You can unblock them any time from Privacy &amp; Safety.
          </p>
          <div className="flex gap-3">
            <Button variant="ghost" fullWidth onClick={() => setMode('menu')}>Cancel</Button>
            <Button variant="danger" fullWidth onClick={confirmBlock}>Block</Button>
          </div>
        </div>
      )}

      {mode === 'reveal' && (
        <div className="space-y-4">
          <div className="flex gap-3 bg-violet-50 border border-violet-200 rounded-2xl p-4">
            <ShieldCheck className="w-5 h-5 text-violet-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-violet-900 leading-relaxed">
              {user} will see your real name and college email handle. <span className="font-semibold">This can't be undone</span>, and they can still see it if you block them later.
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="ghost" fullWidth onClick={() => setMode('menu')}>Stay anonymous</Button>
            <Button variant="primary" fullWidth onClick={confirmReveal}>Reveal</Button>
          </div>
        </div>
      )}
    </BottomSheet>
  );
}
