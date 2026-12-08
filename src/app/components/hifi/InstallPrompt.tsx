import { useEffect, useState } from 'react';
import { Download, Share, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

/**
 * Gentle, non-intrusive PWA install banner for Android/Chrome and iOS Safari.
 * Automatically hides when already running in standalone app mode.
 */
export function InstallPrompt({ compact = false }: { compact?: boolean }) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
    setIsStandalone(standalone);

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua) && !/crios|fxios/.test(ua));

    const handler = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (isStandalone || dismissed) return null;
  if (!deferredPrompt && !isIOS) return null;

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  };

  if (compact) {
    return (
      <div className="rounded-2xl bg-gradient-to-r from-violet-50 to-cyan-50 border border-violet-200 p-3 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center flex-shrink-0 text-white">
          {deferredPrompt ? <Download className="w-4 h-4" /> : <Share className="w-4 h-4" />}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold text-neutral-900">Install Kindred App</p>
          <p className="text-[11px] text-neutral-600 truncate">
            {deferredPrompt ? 'Add to home screen for full-screen mode' : 'Tap Share → Add to Home Screen'}
          </p>
        </div>
        {deferredPrompt && (
          <button
            type="button"
            onClick={handleInstall}
            className="text-xs font-semibold bg-violet-600 text-white px-3 py-1.5 rounded-full hover:bg-violet-700"
          >
            Install
          </button>
        )}
        <button
          type="button"
          aria-label="Dismiss install hint"
          onClick={() => setDismissed(true)}
          className="p-1 text-neutral-400 hover:text-neutral-600"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-sm rounded-2xl bg-white/90 border border-cyan-200 p-3.5 shadow-sm flex items-center gap-3">
      <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center flex-shrink-0 text-white">
        {deferredPrompt ? <Download className="w-4 h-4" /> : <Share className="w-4 h-4" />}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-bold text-neutral-900">Use as a full-screen mobile app</p>
        <p className="text-[11px] text-neutral-600">
          {deferredPrompt ? 'Install on your home screen in 1 tap' : 'Tap Share → Add to Home Screen'}
        </p>
      </div>
      {deferredPrompt && (
        <button
          type="button"
          onClick={handleInstall}
          className="text-xs font-semibold bg-violet-600 text-white px-3 py-1.5 rounded-full hover:bg-violet-700 flex-shrink-0"
        >
          Install
        </button>
      )}
    </div>
  );
}
