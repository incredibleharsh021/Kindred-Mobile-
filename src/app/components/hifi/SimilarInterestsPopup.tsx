import { Sparkles, X } from 'lucide-react';
import { getSimilarInterests } from '../../data/interests';

interface SimilarInterestsPopupProps {
  seed: string | null;
  selectedInterests: string[];
  onPick: (interest: string) => void;
  onDismiss: () => void;
}

/**
 * Spotify-style expanding suggestion pop-up: when a user selects an interest,
 * closely related niche tags pop up so they can branch out effortlessly.
 */
export function SimilarInterestsPopup({
  seed,
  selectedInterests,
  onPick,
  onDismiss,
}: SimilarInterestsPopupProps) {
  if (!seed) return null;
  const suggestions = getSimilarInterests(seed, selectedInterests).slice(0, 6);
  if (suggestions.length === 0) return null;

  return (
    <div
      role="region"
      aria-label={`Similar to ${seed}`}
      className="rounded-2xl bg-gradient-to-br from-violet-50 via-white to-cyan-50 border border-violet-200 p-4 shadow-md shadow-violet-500/10 space-y-2.5 animate-in fade-in zoom-in-95 duration-200"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <div className="w-5 h-5 rounded-md bg-gradient-to-br from-violet-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
            <Sparkles className="w-3 h-3 text-white" />
          </div>
          <p className="text-xs font-bold text-violet-900 truncate">
            More like &ldquo;{seed}&rdquo;
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss similar suggestions"
          className="p-1 rounded-lg text-neutral-400 hover:text-neutral-600 hover:bg-white/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {suggestions.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onPick(item)}
            className="h-7 px-3 rounded-full text-xs font-medium bg-white hover:bg-cyan-50 text-cyan-800 border border-cyan-200 hover:border-cyan-400 shadow-sm transition-all duration-150 active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500"
          >
            + {item}
          </button>
        ))}
      </div>
    </div>
  );
}
