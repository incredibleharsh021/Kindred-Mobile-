import { Button, Card, Chip, IconButton, Header, Divider, Toggle, BottomSheet } from '../HiFiComponents';
import { Settings, ChevronRight, Shield, Bell, Lock, User, MessageCircle, Download, Trash2, ChevronLeft, Star, Sparkles, Eye, AlertTriangle, FileText } from 'lucide-react';
import { useState } from 'react';
import { useAppContext } from '../../../context/AppContext';
import { BASE_CIRCLES, getCollegeShortName } from '../../../data/campusData';
import { postLiveSafety } from '../../../lib/liveSync';
import { InstallPrompt } from '../InstallPrompt';
import { CUSTOM_INTEREST_MAX, INTEREST_CATEGORIES, SUB_INTERESTS } from '../../../data/interests';
import { SimilarInterestsPopup } from '../SimilarInterestsPopup';

// ─── Toggle Row (reusable) ────────────────────────────────────────────────────
function ToggleRow({
  icon: Icon,
  iconColor,
  title,
  description,
  value,
  onToggle,
}: {
  icon: React.ElementType;
  iconColor: string;
  title: string;
  description: string;
  value: boolean;
  onToggle: () => void;
}) {
  return (
    <div
      className={`
        flex items-center gap-3 p-4 rounded-2xl border transition-all duration-200 cursor-pointer
        ${value
          ? 'bg-violet-50/60 border-violet-200'
          : 'bg-white border-neutral-200'
        }
      `}
      onClick={onToggle}
    >
      <div className={`w-10 h-10 bg-gradient-to-br ${iconColor} rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div className="flex-1 min-w-0">
        <h4 className={`font-semibold text-sm transition-colors ${value ? 'text-violet-900' : 'text-neutral-800'}`}>
          {title}
        </h4>
        <p className="text-xs text-neutral-500 mt-0.5">{description}</p>
      </div>
      <Toggle on={value} onToggle={onToggle} label={title} />
    </div>
  );
}

// ─── PROFILE HOME ─────────────────────────────────────────────────────────────
export function ProfileHomeScreen() {
  const { navigateTo, appState, updateAppState, showToast } = useAppContext();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  const username = appState.username || 'night_owl_42';
  const collegeBadge = getCollegeShortName(appState.selectedCollege);
  const activeCirclesCount = ['sci-fi', 'night-owls', ...appState.createdCircleIds].filter(id => {
    const c = BASE_CIRCLES[id];
    return c && !appState.leftCircles.includes(c.name);
  }).length;
  const matchCount = 5 + appState.sentMatchIds.length;

  const settingsItems = [
    { id: 'prof-03', icon: Bell,     title: 'Preferences',      subtitle: 'Notifications, matching',    color: 'from-blue-400 to-blue-500'    },
    { id: 'prof-04', icon: Shield,   title: 'Privacy & Safety', subtitle: 'Who can see you, block list', color: 'from-violet-400 to-violet-500' },
    { id: 'prof-02', icon: User,     title: 'Interest Passport',subtitle: 'Edit your interests',         color: 'from-cyan-400 to-cyan-500'    },
    { id: null,      icon: Settings, title: 'Help & Support',   subtitle: 'FAQs, contact support',       color: 'from-neutral-400 to-neutral-500' },
  ];

  return (
    <div className="h-full bg-gradient-to-br from-violet-50 to-neutral-50 overflow-y-auto pb-24 relative">

      {/* ── Header ────────────────────────────────────────────── */}
      <div className="bg-gradient-to-br from-violet-600 via-violet-700 to-cyan-600 text-white relative overflow-hidden px-[24px] pt-[42px] pb-[36px]">
        {/* Decorative orbs */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -mr-24 -mt-24" />
        <div className="absolute bottom-0 left-0 w-36 h-36 bg-white/10 rounded-full -ml-18 -mb-18" />
        <div className="absolute top-1/2 right-8 w-20 h-20 bg-cyan-400/15 rounded-full" />

        {/* Top row */}
        <div className="flex items-center justify-between mb-8 relative">
          <div className="flex items-center gap-2">
            <span className="text-white/80 font-medium text-base">Your Profile</span>
          </div>
        </div>

        {/* Avatar + info */}
        <div className="flex items-center gap-5 relative mx-[0px] mt-[-16px] mb-[0px]">
          {/* Avatar ring */}
          <div className="relative flex-shrink-0">
            <div className="w-[88px] h-[88px] rounded-full bg-gradient-to-br from-white/30 to-white/10 p-[3px] shadow-2xl">
              <div className="w-full h-full rounded-full bg-gradient-to-br from-violet-300 to-cyan-400 flex items-center justify-center border-2 border-white/40">
                <svg viewBox="0 0 48 48" fill="none" className="w-[56px] h-[56px]">
                  <circle cx="24" cy="17" r="9.5" fill="white" fillOpacity="0.95" />
                  <path d="M5 48 C5 33 43 33 43 48" fill="white" fillOpacity="0.95" />
                </svg>
              </div>
            </div>
            {/* Online indicator */}
            <span className="absolute bottom-1 right-1 w-4 h-4 bg-cyan-400 border-2 border-white rounded-full shadow-md" />
          </div>

          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-bold text-white drop-shadow-sm mb-1 truncate">{username}</h1>
            {appState.selectedCollege && (
              <p className="text-white/75 text-sm mb-2 truncate">{appState.selectedCollege}</p>
            )}
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-1 bg-white/20 backdrop-blur-sm rounded-full px-2.5 py-1 border border-white/20">
                <Star className="w-3 h-3 text-amber-300" fill="currentColor" />
                <span className="text-xs font-semibold text-white">Active member</span>
              </div>
              <div className="flex items-center gap-1 bg-white/20 backdrop-blur-sm rounded-full px-2.5 py-1 border border-white/20">
                <Sparkles className="w-3 h-3 text-cyan-200" />
                <span className="text-xs font-semibold text-white">{collegeBadge}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="px-5 pb-6 m-[0px]">

        {/* ── Stats Card ─────────────────────────────────────── */}
        <Card padding="md" className="shadow-xl border-0 bg-white">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="space-y-1">
              <div className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-violet-700 bg-clip-text text-transparent">{matchCount}</div>
              <div className="text-xs font-medium text-neutral-500">Matches</div>
            </div>
            <div className="border-l border-r border-neutral-100 space-y-1">
              <div className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-cyan-600 bg-clip-text text-transparent">{activeCirclesCount}</div>
              <div className="text-xs font-medium text-neutral-500">Circles</div>
            </div>
            <div className="space-y-1">
              <div className="text-2xl font-bold bg-gradient-to-r from-cyan-600 to-cyan-700 bg-clip-text text-transparent">14</div>
              <div className="text-xs font-medium text-neutral-500">Days Active</div>
            </div>
          </div>
        </Card>

        {/* ── Interest Passport ──────────────────────────────── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-neutral-900">Interest Passport</h3>
            <button
              onClick={() => navigateTo('prof-02')}
              className="text-sm font-semibold text-primary-600 flex items-center gap-1 hover:text-primary-700 transition-colors"
            >
              Edit <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <Card padding="md" className="border-violet-100 bg-gradient-to-br from-white to-violet-50/40">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="w-4 h-4 text-violet-500" />
              <p className="text-xs font-semibold text-violet-700 uppercase tracking-wide">
                Your interests ({appState.selectedInterests.length || 12})
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {(appState.selectedInterests.length > 0
                ? appState.selectedInterests
                : ['Sci-Fi Movies', 'Indie Games', 'Coffee', 'Photography', 'Hiking', 'Books']
              ).slice(0, 6).map((interest) => (
                <Chip key={interest} label={interest} selected size="sm" />
              ))}
              {appState.selectedInterests.length > 6 && (
                <Chip label={`+${appState.selectedInterests.length - 6} more`} size="sm" />
              )}
            </div>
          </Card>
        </div>

        {/* ── Settings Menu ──────────────────────────────────── */}
        <div>
          <h3 className="font-bold text-neutral-900 mb-3">Settings</h3>
          <div className="space-y-2">
            {settingsItems.map((item) => (
              <Card
                key={item.title}
                variant="interactive"
                padding="md"
                onClick={() => item.id ? navigateTo(item.id) : setShowHelp(true)}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 bg-gradient-to-br ${item.color} rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm`}>
                    <item.icon className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-neutral-900">{item.title}</h4>
                    <p className="text-sm text-neutral-500">{item.subtitle}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-neutral-400" />
                </div>
              </Card>
            ))}
          </div>
        </div>

        <InstallPrompt compact />

        <Button
          variant="ghost"
          size="lg"
          fullWidth
          className="text-neutral-600 border border-neutral-200"
          onClick={() => setShowLogoutConfirm(true)}
        >
          Log Out
        </Button>
      </div>

      {/* Logout Modal */}
      {showLogoutConfirm && (
        <div className="absolute inset-0 bg-black/50 flex items-end z-50" onClick={() => setShowLogoutConfirm(false)}>
          <div className="bg-white rounded-t-3xl w-full p-6 space-y-4" onClick={e => e.stopPropagation()}>
            <div className="w-10 h-1 bg-neutral-200 rounded-full mx-auto" />
            <h2 className="text-xl font-bold text-neutral-900">Log Out?</h2>
            <p className="text-neutral-600">Are you sure you want to log out of Kindred?</p>
            <div className="flex gap-3">
              <Button variant="ghost" size="md" fullWidth onClick={() => setShowLogoutConfirm(false)}>Cancel</Button>
              <Button variant="danger" size="md" fullWidth onClick={() => { setShowLogoutConfirm(false); updateAppState({ isLoggedIn: false }); showToast('Logged out safely'); navigateTo('onb-01'); }}>
                Log Out
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Help & Support Sheet */}
      <BottomSheet open={showHelp} onClose={() => setShowHelp(false)} title="Help & Support">
        <h2 className="text-xl font-bold text-neutral-900">Help &amp; Support</h2>
        <div className="space-y-3 text-sm text-neutral-600">
          <div className="p-3 rounded-xl bg-violet-50 border border-violet-100">
            <p className="font-semibold text-violet-900 mb-1">How does Kindred protect my privacy?</p>
            <p>Your real name and college email are hidden. Only your chosen pseudonym and shared interests appear unless you explicitly reveal your identity in chat.</p>
          </div>
          <div className="p-3 rounded-xl bg-cyan-50 border border-cyan-100">
            <p className="font-semibold text-cyan-900 mb-1">What happens when I skip someone?</p>
            <p>Nothing! They are never notified, and there are no streaks, leaderboards, or rejection alerts.</p>
          </div>
          <div className="p-3 rounded-xl bg-neutral-50 border border-neutral-200">
            <p className="font-semibold text-neutral-900 mb-1">Need campus support?</p>
            <p>Reach out to your campus student wellbeing helpline or email <span className="font-medium text-neutral-800">support@kindred.campus</span>.</p>
          </div>
        </div>
        <Button variant="primary" fullWidth onClick={() => setShowHelp(false)}>Got it</Button>
      </BottomSheet>
    </div>
  );
}

// ─── INTEREST PASSPORT ────────────────────────────────────────────────────────
export function InterestPassportScreen() {
  const { navigateTo, appState, updateAppState, showToast } = useAppContext();
  const [interests, setInterests] = useState(
    appState.selectedInterests.length > 0
      ? appState.selectedInterests
      : ['Sci-Fi Movies', 'Indie Games', 'Coffee', 'Photography', 'Hiking', 'Books', 'Anime', 'Music Production', 'Cooking', 'Tech', 'Art', 'Podcasts']
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [similarSeed, setSimilarSeed] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const allSuggestions = Array.from(new Set([
    'Gaming', 'Sports', 'Travel', 'Fashion', 'Fitness', 'Design', 'Finance', 'Anime', 'K-Pop', 'Yoga',
    ...INTEREST_CATEGORIES,
    ...Object.values(SUB_INTERESTS).flat(),
  ]));

  const q = searchQuery.trim().toLowerCase();
  const availableSuggestions = allSuggestions.filter(i =>
    !interests.some(existing => existing.toLowerCase() === i.toLowerCase()) &&
    (!q || i.toLowerCase().includes(q))
  ).slice(0, 14);

  const addInterest = (raw: string) => {
    const val = raw.trim();
    if (!val || val.length > CUSTOM_INTEREST_MAX) return;
    if (interests.some(i => i.toLowerCase() === val.toLowerCase())) return;
    setInterests([...interests, val]);
    setSimilarSeed(val);
    setSearchQuery('');
  };

  const canSave = interests.length >= 5;

  const handleSave = () => {
    if (!canSave) return;
    updateAppState({ selectedInterests: interests });
    setSaved(true);
    showToast('Interest Passport updated');
    setTimeout(() => navigateTo('prof-01'), 700);
  };

  return (
    <div className="h-full bg-white flex flex-col">
      <Header
        title="Interest Passport"
        subtitle="Manage your interests"
        leftAction={<IconButton aria-label="Back" icon={<ChevronLeft className="w-5 h-5" />} onClick={() => navigateTo('prof-01')} />}
      />

      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
        <div className="bg-violet-50 border border-violet-200 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <Sparkles className="w-5 h-5 text-violet-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-violet-800">
              Your interests help us match you with people who share your passions. Keep at least 5 selected!
            </p>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <p className="text-sm font-semibold text-neutral-700">Your Interests ({interests.length})</p>
            <span className="text-xs text-neutral-400">Tap to remove</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {interests.map((interest) => (
              <Chip
                key={interest}
                label={interest}
                selected
                onClick={() => setInterests(interests.filter(i => i !== interest))}
              />
            ))}
          </div>
          {!canSave && (
            <p className="text-xs text-amber-600 mt-2 font-medium">
              Select {5 - interests.length} more interest{5 - interests.length === 1 ? '' : 's'} to save.
            </p>
          )}
        </div>

        <Divider />

        <div>
          <p className="text-sm font-semibold text-neutral-700 mb-3">Add More Interests</p>
          <div className="relative">
            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none">
              <MessageCircle className="w-5 h-5" />
            </div>
            <input
              type="text"
              placeholder="Search or add custom interest..."
              maxLength={CUSTOM_INTEREST_MAX}
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter' && searchQuery.trim()) {
                  addInterest(searchQuery);
                }
              }}
              className="w-full h-12 pl-12 pr-4 bg-white border border-neutral-300 rounded-xl text-base text-neutral-900 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-opacity-20 focus:border-primary-500 transition-all duration-200"
            />
          </div>
          {searchQuery.trim() && !interests.some(i => i.toLowerCase() === searchQuery.trim().toLowerCase()) && (
            <button
              type="button"
              onClick={() => addInterest(searchQuery)}
              className="mt-2 text-sm text-primary-600 font-medium hover:text-primary-700"
            >
              + Add "{searchQuery.trim()}"
            </button>
          )}

          <div className="mt-4 space-y-2">
            <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide">
              {q ? 'Matching Suggestions' : 'Popular Interests'}
            </p>
            <div className="flex flex-wrap gap-2">
              {availableSuggestions.map((interest) => (
                <Chip
                  key={interest}
                  label={interest}
                  onClick={() => addInterest(interest)}
                />
              ))}
            </div>
          </div>

          <div className="mt-4">
            <SimilarInterestsPopup
              seed={similarSeed}
              selectedInterests={interests}
              onPick={(item) => addInterest(item)}
              onDismiss={() => setSimilarSeed(null)}
            />
          </div>
        </div>
      </div>

      <div className="p-6 bg-white border-t border-neutral-200 space-y-3">
        <Button variant="primary" size="lg" fullWidth disabled={!canSave} onClick={handleSave} className={saved ? 'opacity-70' : ''}>
          {saved ? '✓ Saved!' : canSave ? 'Save Changes' : `Pick ${5 - interests.length} more`}
        </Button>
        <Button variant="ghost" size="lg" fullWidth onClick={() => navigateTo('prof-01')}>Cancel</Button>
      </div>
    </div>
  );
}

// ─── PREFERENCES ──────────────────────────────────────────────────────────────
export function PreferencesScreen() {
  const { goBack, appState, updateAppState, showToast } = useAppContext();
  const { collegeOnly, notifications } = appState;
  // Changes apply instantly (stored in shared state); Save just confirms and returns.
  const setCollegeOnly = (v: boolean) => updateAppState({ collegeOnly: v });
  const setNotifications = (fn: (p: typeof notifications) => typeof notifications) =>
    updateAppState({ notifications: fn(notifications) });
  const [saved, setSaved] = useState(false);

  const notifItems = [
    { key: 'newMatches'     as const, label: 'New matches',     desc: 'When someone matches with you',  icon: MessageCircle,           iconColor: 'from-pink-400 to-rose-500'   },
    { key: 'newMessages'    as const, label: 'New messages',    desc: 'Push notifications for messages', icon: Bell,            iconColor: 'from-violet-400 to-violet-500' },
    { key: 'circleActivity' as const, label: 'Circle activity', desc: 'New posts in your circles',       icon: Settings,        iconColor: 'from-cyan-400 to-cyan-500'   },
    { key: 'dailyMood'      as const, label: 'Daily mood',      desc: 'Reminder to log your mood',       icon: Sparkles,        iconColor: 'from-amber-400 to-amber-500' },
  ];

  const handleSave = () => {
    setSaved(true);
    showToast('Preferences saved');
    setTimeout(() => { setSaved(false); goBack('prof-01'); }, 800);
  };

  return (
    <div className="h-full bg-white flex flex-col">
      <Header
        title="Preferences"
        subtitle="Customize your experience"
        leftAction={<IconButton aria-label="Back" icon={<ChevronLeft className="w-5 h-5" />} onClick={() => goBack('prof-01')} />}
      />

      <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6">

        {/* Matching */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1 h-4 bg-gradient-to-b from-violet-500 to-cyan-500 rounded-full" />
            <h3 className="font-bold text-neutral-900">Matching</h3>
          </div>
          <ToggleRow
            icon={User}
            iconColor="from-violet-400 to-violet-600"
            title="College only"
            description="Only match with people on your campus"
            value={collegeOnly}
            onToggle={() => setCollegeOnly(!collegeOnly)}
          />
        </div>

        <Divider />

        {/* Notifications */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1 h-4 bg-gradient-to-b from-violet-500 to-cyan-500 rounded-full" />
            <h3 className="font-bold text-neutral-900">Notifications</h3>
          </div>
          <div className="space-y-3">
            {notifItems.map((item) => (
              <ToggleRow
                key={item.key}
                icon={item.icon}
                iconColor={item.iconColor}
                title={item.label}
                description={item.desc}
                value={notifications[item.key]}
                onToggle={() => setNotifications(prev => ({ ...prev, [item.key]: !prev[item.key] }))}
              />
            ))}
          </div>
          <div className="mt-3 p-4 rounded-2xl border border-neutral-200 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-semibold text-sm text-neutral-800">Quiet hours</h4>
                <p className="text-xs text-neutral-500">Mute notifications overnight</p>
              </div>
              <Toggle
                on={appState.quietHours.enabled}
                onToggle={() => updateAppState({ quietHours: { ...appState.quietHours, enabled: !appState.quietHours.enabled } })}
                label="Quiet hours"
              />
            </div>
            {appState.quietHours.enabled && (
              <div className="flex items-center gap-3 text-sm text-neutral-700">
                <label className="flex items-center gap-2">From
                  <input type="time" value={appState.quietHours.from} onChange={(e) => updateAppState({ quietHours: { ...appState.quietHours, from: e.target.value } })} className="h-9 px-2 rounded-lg border border-neutral-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500" />
                </label>
                <label className="flex items-center gap-2">to
                  <input type="time" value={appState.quietHours.to} onChange={(e) => updateAppState({ quietHours: { ...appState.quietHours, to: e.target.value } })} className="h-9 px-2 rounded-lg border border-neutral-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500" />
                </label>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="p-5 bg-white border-t border-neutral-100">
        <Button variant="primary" size="lg" fullWidth onClick={handleSave} className={saved ? 'opacity-70' : ''}>
          {saved ? '✓ Saved!' : 'Save Preferences'}
        </Button>
      </div>
    </div>
  );
}

// ─── PRIVACY & SAFETY ─────────────────────────────────────────────────────────
export function PrivacyScreen() {
  const { navigateTo, appState, updateAppState, showToast, resetApp, liveEnabled, refreshLiveState } = useAppContext();
  const { visibility } = appState;
  const setVisibility = (fn: (p: typeof visibility) => typeof visibility) =>
    updateAppState({ visibility: fn(visibility) });
  const [showBlocked, setShowBlocked] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const downloadMyData = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      college: appState.selectedCollege,
      username: appState.username,
      interests: appState.selectedInterests,
      mood: appState.selectedMood,
      preferences: {
        collegeOnly: appState.collegeOnly,
        notifications: appState.notifications,
        visibility: appState.visibility,
        quietHours: appState.quietHours,
      },
      blockedUsers: appState.blockedUsers,
      reports: appState.reports,
      revealedTo: appState.revealedTo,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kindred-${appState.username || 'data'}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Your data export has been downloaded');
  };

  const visibilityItems: {
    key: keyof typeof visibility;
    icon: React.ElementType;
    iconColor: string;
    label: string;
    description: string;
  }[] = [
    {
      key: 'showInDiscovery',
      icon: Eye,
      iconColor: 'from-violet-400 to-violet-600',
      label: 'Show in Discovery',
      description: 'Appear in other users\' discovery feed',
    },
    {
      key: 'showMoodPublicly',
      icon: Sparkles,
      iconColor: 'from-cyan-400 to-cyan-600',
      label: 'Share mood publicly',
      description: 'Show your current mood on the Feeling Board',
    },
    {
      key: 'showOnlineStatus',
      icon: Bell,
      iconColor: 'from-blue-400 to-blue-600',
      label: 'Show online status',
      description: 'Let matches see when you\'re active',
    },
  ];

  const safetyItems = [
    { icon: Shield,      label: 'Blocked users',    detail: `${appState.blockedUsers.length} user${appState.blockedUsers.length === 1 ? '' : 's'} blocked`, onClick: () => setShowBlocked(true), color: 'from-red-400 to-red-500',     textColor: 'text-neutral-900' },
    { icon: FileText,    label: 'Report history',   detail: `${appState.reports.length} report${appState.reports.length === 1 ? '' : 's'} sent`, onClick: () => showToast(appState.reports.length ? 'Reports are reviewed within 24 hours' : 'You have not reported anyone'),  color: 'from-amber-400 to-amber-500', textColor: 'text-neutral-900' },
    { icon: Lock,        label: 'Safety resources', detail: 'Tips & support', onClick: () => showToast('Campus counselling: call your college helpline'),     color: 'from-blue-400 to-blue-500',   textColor: 'text-neutral-900' },
  ];

  return (
    <div className="h-full bg-white flex flex-col relative">
      <Header
        title="Privacy & Safety"
        subtitle="Control your visibility"
        leftAction={<IconButton aria-label="Back" icon={<ChevronLeft className="w-5 h-5" />} onClick={() => navigateTo('prof-01')} />}
      />

      <div className="flex-1 overflow-y-auto px-5 py-6 space-y-6">

        {/* Info banner — violet/cyan themed */}
        <div className="bg-gradient-to-br from-violet-50 to-cyan-50 border border-violet-200 rounded-2xl p-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-gradient-to-br from-violet-500 to-cyan-500 rounded-xl flex items-center justify-center flex-shrink-0">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <div>
              <p className="text-sm font-semibold text-violet-900 mb-0.5">Privacy first</p>
              <p className="text-xs text-violet-700 leading-relaxed">
                Your profile is only visible to people you match with. All changes apply instantly.
              </p>
            </div>
          </div>
        </div>

        {/* Who can see what */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1 h-4 bg-gradient-to-b from-violet-500 to-cyan-500 rounded-full" />
            <h3 className="font-bold text-neutral-900">Who can see what</h3>
          </div>
          <div className="rounded-2xl border border-neutral-200 overflow-hidden text-xs">
            <div className="grid grid-cols-[1.4fr_1fr_1fr] bg-neutral-50 font-semibold text-neutral-600 px-3 py-2">
              <span>Info</span><span>Matches</span><span>Everyone</span>
            </div>
            {[
              ['Username & avatar', 'Visible', 'Visible'],
              ['Interests', 'Visible', 'Top 3 only'],
              ['Mood', visibility.showMoodPublicly ? 'Visible' : 'Hidden', visibility.showMoodPublicly ? 'Anonymous' : 'Hidden'],
              ['Online status', visibility.showOnlineStatus ? 'Visible' : 'Hidden', 'Hidden'],
              ['Real name & email', 'Only if you reveal', 'Never'],
            ].map(([k, a, b]) => (
              <div key={k} className="grid grid-cols-[1.4fr_1fr_1fr] px-3 py-2 border-t border-neutral-100 text-neutral-700">
                <span className="font-medium text-neutral-900">{k}</span><span>{a}</span><span>{b}</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Visibility toggles ─── */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1 h-4 bg-gradient-to-b from-violet-500 to-cyan-500 rounded-full" />
            <h3 className="font-bold text-neutral-900">Visibility</h3>
          </div>
          <div className="space-y-3">
            {visibilityItems.map((item) => (
              <ToggleRow
                key={item.key}
                icon={item.icon}
                iconColor={item.iconColor}
                title={item.label}
                description={item.description}
                value={visibility[item.key]}
                onToggle={() => setVisibility(prev => ({ ...prev, [item.key]: !prev[item.key] }))}
              />
            ))}
          </div>
        </div>

        {/* ── Safety ─── */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1 h-4 bg-gradient-to-b from-violet-500 to-cyan-500 rounded-full" />
            <h3 className="font-bold text-neutral-900">Safety</h3>
          </div>
          <div className="space-y-2">
            {safetyItems.map((item) => (
              <Card key={item.label} variant="interactive" padding="md" onClick={item.onClick}>
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 bg-gradient-to-br ${item.color} rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm`}>
                    <item.icon className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1">
                    <h4 className={`font-semibold text-sm ${item.textColor}`}>{item.label}</h4>
                    <p className="text-xs text-neutral-500 mt-0.5">{item.detail}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-neutral-400" />
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* ── Data ─── */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-1 h-4 bg-gradient-to-b from-violet-500 to-cyan-500 rounded-full" />
            <h3 className="font-bold text-neutral-900">Data</h3>
          </div>
          <div className="space-y-2">
            <Card variant="interactive" padding="md" onClick={downloadMyData}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-neutral-400 to-neutral-500 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm">
                  <Download className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-sm text-neutral-900">Download my data</h4>
                  <p className="text-xs text-neutral-500 mt-0.5">Export your information as a file</p>
                </div>
                <ChevronRight className="w-5 h-5 text-neutral-400" />
              </div>
            </Card>

            <Card
              variant="interactive"
              padding="md"
              className="border-red-100 bg-red-50/30"
              onClick={() => setShowDeleteConfirm(true)}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-red-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-sm shadow-red-500/20">
                  <Trash2 className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-sm text-red-600">Delete account</h4>
                  <p className="text-xs text-red-400 mt-0.5">Permanently removes all your data</p>
                </div>
                <ChevronRight className="w-5 h-5 text-red-400" />
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Blocked users */}
      <BottomSheet open={showBlocked} onClose={() => setShowBlocked(false)} title="Blocked users">
        <h2 className="text-xl font-bold text-neutral-900">Blocked users</h2>
        {appState.blockedUsers.length === 0 ? (
          <p className="text-sm text-neutral-500">You haven't blocked anyone. Block someone from the menu in any chat.</p>
        ) : (
          <ul className="space-y-2">
            {appState.blockedUsers.map((u) => (
              <li key={u} className="flex items-center justify-between p-3 rounded-xl border border-neutral-200">
                <span className="font-medium text-sm text-neutral-900">{u}</span>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    updateAppState({ blockedUsers: appState.blockedUsers.filter((x) => x !== u) });
                    if (liveEnabled && appState.username) {
                      postLiveSafety(appState.username, u, 'unblock').then(() => refreshLiveState());
                    }
                    showToast(`${u} unblocked`);
                  }}
                >
                  Unblock
                </Button>
              </li>
            ))}
          </ul>
        )}
        <Button variant="ghost" fullWidth onClick={() => setShowBlocked(false)}>Close</Button>
      </BottomSheet>

      {/* Delete Account Confirmation */}
      {showDeleteConfirm && (
        <div className="absolute inset-0 bg-black/50 flex items-end z-50" onClick={() => setShowDeleteConfirm(false)}>
          <div className="bg-white rounded-t-3xl w-full p-6 space-y-4" onClick={e => e.stopPropagation()}>
            <div className="w-10 h-1 bg-neutral-200 rounded-full mx-auto" />
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-100 rounded-xl flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <h2 className="text-xl font-bold text-red-600">Delete Account?</h2>
            </div>
            <p className="text-neutral-600 text-sm leading-relaxed">
              This will permanently delete your profile, all matches, circles, and chat history. <span className="font-semibold text-red-600">This cannot be undone.</span>
            </p>
            <div className="flex gap-3">
              <Button variant="ghost" size="md" fullWidth onClick={() => setShowDeleteConfirm(false)}>Cancel</Button>
              <Button variant="danger" size="md" fullWidth onClick={() => { setShowDeleteConfirm(false); resetApp(); }}>
                Delete Forever
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
