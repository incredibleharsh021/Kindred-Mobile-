import { Button, Input, Chip, Card, LoadingSpinner, IconButton, BottomSheet, AnonymousAvatar } from '../HiFiComponents';
import { Logo } from '../Logo';
import { InstallPrompt } from '../InstallPrompt';
import { SimilarInterestsPopup } from '../SimilarInterestsPopup';
import { Lock, Search, Check, Sparkles, Shield, GraduationCap, ChevronLeft, Mail, RefreshCw, Plus, Shuffle, LogIn, UserCheck } from 'lucide-react';
import { useState } from 'react';
import { useAppContext } from '../../../context/AppContext';
import { INTEREST_CATEGORIES, SUB_INTERESTS, CUSTOM_INTEREST_MAX, suggestUsername } from '../../../data/interests';
import { COLLEGES, DEMO_ACCOUNTS, DemoAccount } from '../../../data/campusData';

function OnboardingBack({ to }: { to: string }) {
  const { goBack } = useAppContext();
  return (
    <div className="absolute top-4 left-3 z-20">
      <IconButton aria-label="Back" icon={<ChevronLeft className="w-5 h-5" />} onClick={() => goBack(to)} />
    </div>
  );
}

/** Institutional email check: *.ac.in, *.edu or *.edu.in domains only. */
const COLLEGE_EMAIL = /^[^\s@]+@[^\s@]+\.(ac\.in|edu|edu\.in)$/i;

export function SplashScreen() {
  const { navigateTo, appState, updateAppState, showToast } = useAppContext();
  const [showTerms, setShowTerms] = useState(false);

  const hasSavedSession = appState.isLoggedIn && Boolean(appState.username);

  const handleContinueSession = () => {
    updateAppState({ keepLoggedIn: true });
    const target = appState.lastActiveScreenId && !appState.lastActiveScreenId.startsWith('onb-')
      ? appState.lastActiveScreenId
      : 'home-01';
    navigateTo(target);
  };

  const handleFreshLogin = () => {
    updateAppState({
      isLoggedIn: false,
      collegeEmail: undefined,
      selectedCollege: null,
      username: '',
      selectedInterests: [],
      selectedMood: null,
      lastActiveScreenId: 'home-01',
    });
    showToast('Started a fresh sign-in');
    navigateTo('onb-02');
  };

  return (
    <div className="h-full relative bg-gradient-to-br from-violet-50 via-white to-cyan-50 flex flex-col items-center justify-between p-8 overflow-y-auto">
      {/* Logo/Brand */}
      <div className="flex-1 flex flex-col items-center justify-center w-full">
        <Logo size="xl" variant="icon" className="mb-6" />

        <h1 className="text-5xl font-bold bg-gradient-to-r from-violet-600 to-cyan-600 bg-clip-text text-transparent mb-3 text-center">
          Kindred
        </h1>

        <p className="text-xl text-neutral-600 text-center max-w-sm mb-8 font-medium">
          Find your people, make real bonds
        </p>

        {hasSavedSession ? (
          <div className="w-full max-w-sm bg-white/95 backdrop-blur-sm border-2 border-violet-200 rounded-2xl p-5 shadow-lg shadow-violet-500/10 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-cyan-500 rounded-xl flex items-center justify-center flex-shrink-0">
                <UserCheck className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-violet-600 uppercase tracking-wide">Saved session found</p>
                <p className="font-bold text-neutral-900 truncate">@{appState.username}</p>
                <p className="text-xs text-neutral-500 truncate">{appState.selectedCollege || 'Verified Campus Account'}</p>
              </div>
            </div>
            <p className="text-xs text-neutral-600 leading-relaxed">
              You are already signed in on this browser. Keep logged in and resume with your saved chats and interests?
            </p>
          </div>
        ) : (
          <div className="bg-white/80 backdrop-blur-sm border border-violet-100 rounded-2xl p-5 shadow-sm max-w-sm w-full">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-violet-400 to-violet-500 rounded-xl flex items-center justify-center flex-shrink-0">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-semibold text-neutral-900 text-sm mb-1">Safe &amp; Private</p>
                <p className="text-sm text-neutral-600">A safe space for meaningful connections</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* CTA Button */}
      <div className="w-full space-y-3 pt-4">
        <InstallPrompt />
        {hasSavedSession ? (
          <>
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={handleContinueSession}
              className="shadow-lg shadow-primary-500/30 hover:shadow-xl hover:shadow-primary-500/40"
            >
              Keep Logged In as @{appState.username}
            </Button>
            <Button
              variant="secondary"
              size="md"
              fullWidth
              onClick={handleFreshLogin}
            >
              Switch Account / Fresh Login
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={() => navigateTo('onb-02')}
              className="shadow-lg shadow-primary-500/30 hover:shadow-xl hover:shadow-primary-500/40"
            >
              Get Started
            </Button>
            <Button
              variant="ghost"
              size="md"
              fullWidth
              icon={<LogIn className="w-4 h-4" />}
              onClick={() => navigateTo('onb-03')}
              className="text-violet-700"
            >
              Already verified? Sign in / Demo accounts
            </Button>
          </>
        )}
        <p className="text-xs text-neutral-500 text-center">
          By continuing, you agree to our{' '}
          <button
            type="button"
            onClick={() => setShowTerms(true)}
            className="text-violet-600 font-semibold underline hover:text-violet-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded"
          >
            Terms &amp; Privacy Policy
          </button>
        </p>
      </div>

      <BottomSheet open={showTerms} onClose={() => setShowTerms(false)} title="Terms & Privacy Policy">
        <h2 className="text-xl font-bold text-neutral-900">Terms &amp; Privacy Policy</h2>
        <div className="space-y-3 text-sm text-neutral-600 leading-relaxed">
          <p><span className="font-semibold text-neutral-900">Campus verified, pseudonym first:</span> Your institutional email is only checked to confirm you study on campus and is never visible to other students.</p>
          <p><span className="font-semibold text-neutral-900">Zero rejection pressure:</span> Skips and unresponded interests are never shown to the other person.</p>
          <p><span className="font-semibold text-neutral-900">You control identity reveal:</span> Real details stay hidden unless you explicitly choose to reveal them in chat.</p>
        </div>
        <Button variant="primary" fullWidth onClick={() => setShowTerms(false)}>Got it</Button>
      </BottomSheet>
    </div>
  );
}

export function CollegeSelectScreen() {
  const { navigateTo, updateAppState, appState } = useAppContext();
  const [searchQuery, setSearchQuery] = useState('');
  const [selected, setSelected] = useState<string | null>(appState.selectedCollege);

  const colleges = COLLEGES;

  const filtered = colleges.filter(c =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    c.shortName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleContinue = () => {
    if (selected) {
      updateAppState({ selectedCollege: selected });
      navigateTo('onb-03');
    }
  };

  return (
    <div className="h-full relative bg-gradient-to-br from-violet-50 via-white to-white flex flex-col">
      <OnboardingBack to="onb-01" />
      {/* Header */}
      <div className="bg-gradient-to-br from-violet-50 to-white px-[24px] pt-[40px] pb-[20px]">
        <h1 className="text-4xl font-bold text-neutral-900 mb-3 mt-8">Welcome to Kindred</h1>
        <p className="text-lg text-neutral-600">Connect with people on your campus</p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        {/* Search */}
        <div className="relative mb-6">
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400 pointer-events-none flex items-center">
            <Search className="w-5 h-5" />
          </div>
          <input
            type="text"
            placeholder="Search for your college..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-12 pl-12 pr-4 bg-white border border-neutral-300 rounded-xl text-base text-neutral-900 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:ring-opacity-20 focus:border-violet-500 transition-all duration-200 shadow-sm"
          />
        </div>

        <div className="space-y-3">
          <p className="text-sm font-semibold text-neutral-500 uppercase tracking-wide mb-4">
            Popular Colleges
          </p>

          {filtered.map((college) => (
            <Card
              key={college.name}
              variant="interactive"
              padding="none"
              className={`group overflow-hidden transition-all duration-200 ${
                selected === college.name
                  ? 'ring-2 ring-violet-500 shadow-lg shadow-violet-500/20'
                  : 'hover:shadow-md'
              }`}
              onClick={() => setSelected(college.name)}
            >
              <div className="flex items-center gap-4 p-4">
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${college.color} flex items-center justify-center flex-shrink-0 shadow-sm`}>
                  <GraduationCap className="w-7 h-7 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-neutral-900 mb-0.5 text-base">{college.name}</h3>
                  <p className="text-sm text-neutral-500">{college.count}</p>
                </div>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center transition-all duration-200 flex-shrink-0 ${
                  selected === college.name
                    ? 'bg-cyan-500 shadow-md shadow-cyan-500/30'
                    : 'border-2 border-neutral-300 group-hover:border-violet-400 bg-white'
                }`}>
                  {selected === college.name ? (
                    <Check className="w-4 h-4 text-white" strokeWidth={3} />
                  ) : null}
                </div>
              </div>
            </Card>
          ))}

          {filtered.length === 0 && (
            <div className="text-center py-8 text-neutral-400">
              <GraduationCap className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm">No colleges found for "{searchQuery}"</p>
            </div>
          )}
        </div>
      </div>

      {/* Continue Button */}
      <div className="p-6 bg-white border-t border-neutral-100">
        <Button
          variant="primary"
          size="lg"
          fullWidth
          disabled={!selected}
          onClick={handleContinue}
          className="shadow-lg shadow-violet-500/30"
        >
          Continue{selected ? ` with ${selected.split(' ')[0]}` : ''}
        </Button>
      </div>
    </div>
  );
}

export function LoginScreen() {
  const { navigateTo, updateAppState, appState, showToast } = useAppContext();
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>(appState.selectedCollege ? 'signup' : 'signin');
  const [email, setEmail] = useState(appState.collegeEmail ?? '');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [keepLoggedIn, setKeepLoggedIn] = useState(appState.keepLoggedIn ?? true);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const selectedCollegeInfo = COLLEGES.find(c => c.name === appState.selectedCollege);

  const handleSignInDemo = (account: DemoAccount) => {
    setError('');
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      updateAppState({
        selectedCollege: account.college,
        collegeEmail: account.email,
        username: account.username,
        selectedInterests: account.interests,
        selectedMood: account.mood,
        moodBoardFilter: account.mood,
        isLoggedIn: true,
        keepLoggedIn,
        lastActiveScreenId: 'home-01',
      });
      showToast(`Signed in as @${account.username}`);
      navigateTo('home-01');
    }, 600);
  };

  const handleSSO = () => {
    const value = email.trim();
    if (!value) { setError('Enter your college email to continue'); return; }
    if (!COLLEGE_EMAIL.test(value)) {
      setError('Use your college email (ending in .ac.in or .edu). Personal emails cannot be verified.');
      return;
    }

    if (!otpSent) {
      setError('');
      setOtpSent(true);
      setOtpCode('2026');
      showToast('Verification code sent (demo code: 2026)');
      return;
    }

    if (otpCode.trim().length < 4) {
      setError('Enter the 4-digit campus verification code (demo: 2026)');
      return;
    }

    setError('');
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      const matchedDemo = DEMO_ACCOUNTS.find(d => d.email.toLowerCase() === value.toLowerCase());
      if (matchedDemo) {
        updateAppState({
          selectedCollege: matchedDemo.college,
          collegeEmail: matchedDemo.email,
          username: matchedDemo.username,
          selectedInterests: matchedDemo.interests,
          selectedMood: matchedDemo.mood,
          moodBoardFilter: matchedDemo.mood,
          isLoggedIn: true,
          keepLoggedIn,
          lastActiveScreenId: 'home-01',
        });
        showToast(`Welcome back, @${matchedDemo.username}`);
        navigateTo('home-01');
        return;
      }

      const inferredCollege = appState.selectedCollege ?? (
        value.includes('iiit') ? 'IIIT Hyderabad' :
        value.includes('iitb') ? 'IIT Bombay' :
        value.includes('iitd') ? 'IIT Delhi' :
        value.includes('bits') ? 'BITS Pilani' :
        value.includes('nitt') ? 'NIT Trichy' :
        value.includes('vit') ? 'VIT Vellore' : 'IIIT Hyderabad'
      );

      updateAppState({
        selectedCollege: inferredCollege,
        collegeEmail: value,
        isLoggedIn: true,
        keepLoggedIn,
      });

      if (authMode === 'signin' && appState.username && appState.selectedInterests.length >= 5) {
        showToast(`Welcome back, @${appState.username}`);
        navigateTo('home-01');
      } else {
        navigateTo('onb-04');
      }
    }, 900);
  };

  return (
    <div className="h-full relative bg-gradient-to-br from-violet-50 via-white to-cyan-50 flex flex-col px-6 pt-14 pb-6 overflow-y-auto">
      <OnboardingBack to="onb-02" />
      <div className="mb-5 text-center">
        <Logo size="md" variant="icon" className="mx-auto mb-3" />
        <h1 className="text-2xl font-bold text-neutral-900 mb-1">
          {authMode === 'signin' ? 'Sign in to Kindred' : 'Verify your campus'}
        </h1>
        <p className="text-neutral-600 text-sm">
          {appState.selectedCollege ? `Use your ${appState.selectedCollege} email` : 'Sign in with your college email or a demo account'}
        </p>
      </div>

      {/* Mode Switch */}
      <div className="grid grid-cols-2 bg-neutral-100 p-1 rounded-xl mb-5">
        <button
          type="button"
          onClick={() => { setAuthMode('signin'); setError(''); }}
          className={`py-2 text-xs font-semibold rounded-lg transition-all ${
            authMode === 'signin' ? 'bg-white text-violet-700 shadow-sm' : 'text-neutral-600'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => { setAuthMode('signup'); setError(''); }}
          className={`py-2 text-xs font-semibold rounded-lg transition-all ${
            authMode === 'signup' ? 'bg-white text-violet-700 shadow-sm' : 'text-neutral-600'
          }`}
        >
          New Student
        </button>
      </div>

      <div className="space-y-4">
        {isLoading ? (
          <div className="flex flex-col items-center gap-4 py-8" role="status">
            <LoadingSpinner size="lg" />
            <p className="text-neutral-600 font-medium">Verifying campus session...</p>
            <p className="text-sm text-neutral-500">Connecting securely via college SSO</p>
          </div>
        ) : (
          <>
            <Input
              type="email"
              inputMode="email"
              autoComplete="email"
              aria-label="College email"
              icon={<Mail className="w-5 h-5" />}
              placeholder={selectedCollegeInfo?.domainHint ?? 'you@students.iiit.ac.in'}
              value={email}
              onChange={(e) => { setEmail(e.target.value); setError(''); setOtpSent(false); }}
              onKeyDown={(e) => e.key === 'Enter' && handleSSO()}
              error={!otpSent ? error : undefined}
              helper={!otpSent && !error ? 'Only used to verify you study here. Never shown to anyone.' : undefined}
            />

            {otpSent && (
              <Input
                type="text"
                inputMode="numeric"
                maxLength={6}
                aria-label="Verification code"
                label="Campus verification code"
                placeholder="Enter 4-digit code (2026)"
                value={otpCode}
                onChange={(e) => { setOtpCode(e.target.value); setError(''); }}
                onKeyDown={(e) => e.key === 'Enter' && handleSSO()}
                error={error}
                helper={!error ? 'Demo verification code 2026 pre-filled — tap below to complete.' : undefined}
              />
            )}

            <label className="flex items-center gap-2.5 text-sm text-neutral-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={keepLoggedIn}
                onChange={(e) => setKeepLoggedIn(e.target.checked)}
                className="w-4 h-4 rounded border-neutral-300 text-violet-600 focus:ring-violet-500"
              />
              <span>Keep me logged in on this browser</span>
            </label>

            <Button
              variant="primary"
              size="lg"
              fullWidth
              icon={<Lock className="w-5 h-5" />}
              onClick={handleSSO}
              className="shadow-lg shadow-primary-500/40"
            >
              {otpSent ? 'Verify & Continue' : 'Send Campus Code'}
            </Button>

            {/* Quick Demo Accounts */}
            <div className="pt-3 border-t border-neutral-200/80 space-y-2.5">
              <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wide">
                Or try a demo student account
              </p>
              <div className="space-y-2">
                {DEMO_ACCOUNTS.map(acc => (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => handleSignInDemo(acc)}
                    className="w-full flex items-center gap-3 p-2.5 rounded-xl bg-white border border-neutral-200 hover:border-violet-300 hover:bg-violet-50/40 text-left transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                  >
                    <AnonymousAvatar size="sm" colorScheme={acc.scheme} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-neutral-900 truncate">@{acc.username}</p>
                      <p className="text-xs text-neutral-500 truncate">{acc.label}</p>
                    </div>
                    <span className="text-xs font-semibold text-violet-600 bg-violet-50 px-2.5 py-1 rounded-full">
                      Sign in
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      <div className="mt-5 bg-white/80 backdrop-blur-sm border border-cyan-100 rounded-2xl p-3.5">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-cyan-400 to-cyan-500 rounded-lg flex items-center justify-center flex-shrink-0">
            <Lock className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-xs font-semibold text-cyan-900 mb-0.5">Your Privacy Matters</p>
            <p className="text-xs text-cyan-800">
              Your email is never shared and only used for campus verification.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export function UsernameScreen() {
  const { navigateTo, updateAppState, appState } = useAppContext();
  const [username, setUsername] = useState(appState.username);
  const [error, setError] = useState('');

  const handleContinue = () => {
    if (!username.trim()) {
      setError('Please enter a username');
      return;
    }
    if (username.length < 3) {
      setError('Username must be at least 3 characters');
      return;
    }
    if (username.length > 20) {
      setError('Username must be 20 characters or fewer');
      return;
    }
    if (/^(admin|kindred|support|moderator)/i.test(username)) {
      setError('That name is reserved. Try another one');
      return;
    }
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
      setError('Only letters, numbers, and underscores allowed');
      return;
    }
    setError('');
    updateAppState({ username });
    navigateTo('onb-05');
  };

  return (
    <div className="h-full relative bg-white flex flex-col justify-between p-6">
      <OnboardingBack to="onb-03" />
      <div className="flex-1 flex flex-col justify-center space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-neutral-900 mb-2">Choose your username</h1>
          <p className="text-neutral-600">
            This is how others will see you. Pick a pseudonym that you feel fits you best.
          </p>
        </div>

        <div className="space-y-4">
          <Button
            variant="secondary"
            size="sm"
            icon={<Shuffle className="w-4 h-4" />}
            onClick={() => { setUsername(suggestUsername()); setError(''); }}
          >
            Suggest a name
          </Button>
          <Input
            aria-label="Username"
            maxLength={24}
            value={username}
            onChange={(e) => { setUsername(e.target.value); setError(''); }}
            placeholder="e.g., night_owl_42"
            helper={!error ? 'Usernames can include letters, numbers, and underscores' : undefined}
            error={error}
          />

          <Card padding="md" className="bg-purple-50 border-purple-200">
            <div className="flex gap-3">
              <Shield className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold text-purple-900 text-sm">Privacy first:</p>
                <p className="text-sm text-purple-800">
                  We never share your real identity without your consent. Use any username you're comfortable with.
                </p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <Button
        variant="primary"
        size="lg"
        fullWidth
        onClick={handleContinue}
        disabled={!username.trim()}
      >
        Continue
      </Button>
    </div>
  );
}

export function InterestSelectionScreen() {
  const { navigateTo, updateAppState, appState } = useAppContext();
  const [selectedInterests, setSelectedInterests] = useState(appState.selectedInterests);

  const categories = INTEREST_CATEGORIES;
  const subInterests = SUB_INTERESTS;
  const [query, setQuery] = useState('');
  const [custom, setCustom] = useState('');
  const [customError, setCustomError] = useState('');
  // Per-category window into the suggestion list; "Refresh" rotates it.
  const [offsets, setOffsets] = useState<Record<string, number>>({});
  const [similarSeed, setSimilarSeed] = useState<string | null>(null);
  const q = query.trim().toLowerCase();

  const addCustom = () => {
    const v = custom.trim();
    if (!v) return;
    if (v.length > CUSTOM_INTEREST_MAX) { setCustomError(`Keep it under ${CUSTOM_INTEREST_MAX} characters`); return; }
    if (selectedInterests.some((i) => i.toLowerCase() === v.toLowerCase())) { setCustomError('You already added that'); return; }
    setSelectedInterests([...selectedInterests, v]);
    setSimilarSeed(v);
    setCustom('');
    setCustomError('');
  };

  const visibleSuggestions = (category: string) => {
    const all = subInterests[category];
    const start = (offsets[category] ?? 0) % all.length;
    return [...all.slice(start), ...all.slice(0, start)].slice(0, 5);
  };

  const toggleInterest = (interest: string) => {
    if (selectedInterests.includes(interest)) {
      setSelectedInterests(selectedInterests.filter(i => i !== interest));
      if (similarSeed === interest) setSimilarSeed(null);
    } else {
      setSelectedInterests([...selectedInterests, interest]);
      setSimilarSeed(interest);
    }
  };

  const handleContinue = () => {
    updateAppState({ selectedInterests });
    navigateTo('onb-06');
  };

  const progress = Math.min((selectedInterests.length / 5) * 100, 100);

  // Get all selected categories that have AI suggestions
  const selectedCategoriesWithSuggestions = selectedInterests.filter(
    (interest) => categories.includes(interest) && subInterests[interest]
  );

  return (
    <div className="h-full relative bg-white flex flex-col">
      <OnboardingBack to="onb-04" />
      {/* Header */}
      <div className="bg-gradient-to-br from-secondary-50 to-white border-b border-neutral-200 px-[24px] pt-[40px] pb-[24px]">
        <h1 className="mt-6 text-3xl font-bold text-neutral-900 mb-2">What are you into?</h1>
        <p className="text-neutral-600" aria-live="polite">
          {selectedInterests.length >= 5 ? 'Great, you can continue' : `Pick ${5 - selectedInterests.length} more to continue`}
        </p>
        <div className="mt-4 flex items-center gap-2">
          <div className="flex-1 bg-neutral-200 rounded-full h-2 overflow-hidden">
            <div
              className="bg-gradient-to-r from-primary-500 to-secondary-500 h-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="text-sm font-semibold text-neutral-600">
            {selectedInterests.length}/5
          </span>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-4">
        <div className="relative">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            aria-label="Search interests"
            placeholder="Search interests..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full h-10 pl-9 pr-3 bg-neutral-100 rounded-xl text-sm text-neutral-900 placeholder-neutral-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
          />
        </div>

        <div>
          <p className="text-sm font-semibold text-neutral-500 uppercase tracking-wide mb-3">Categories</p>
          <div className="flex flex-wrap gap-2">
            {categories.filter((c) => !q || c.toLowerCase().includes(q) || subInterests[c].some((i) => i.toLowerCase().includes(q))).map((category) => (
              <Chip
                key={category}
                label={category}
                selected={selectedInterests.includes(category)}
                onClick={() => toggleInterest(category)}
                variant="primary"
              />
            ))}
          </div>
        </div>

        {/* Spotify-style pop-up for similar interests */}
        <SimilarInterestsPopup
          seed={similarSeed}
          selectedInterests={selectedInterests}
          onPick={(item) => toggleInterest(item)}
          onDismiss={() => setSimilarSeed(null)}
        />

        {/* AI Suggested Sub-interests for each selected category */}
        {selectedCategoriesWithSuggestions.map((category) => (
          <div key={category} className="animate-in fade-in slide-in-from-top-4 duration-300">
            <p className="text-sm font-semibold text-neutral-700 mb-3 flex items-center gap-2">
              <span>{category}</span>
              <Sparkles className="w-4 h-4 text-primary-600" />
              <span className="text-xs text-neutral-500 font-normal">AI suggested</span>
              <button
                type="button"
                onClick={() => setOffsets((o) => ({ ...o, [category]: (o[category] ?? 0) + 5 }))}
                aria-label={`Refresh ${category} suggestions`}
                className="ml-auto p-1 rounded-lg text-violet-600 hover:bg-violet-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </p>
            <div className="flex flex-wrap gap-2">
              {visibleSuggestions(category).map((interest) => (
                <Chip
                  key={interest}
                  label={interest}
                  selected={selectedInterests.includes(interest)}
                  onClick={() => toggleInterest(interest)}
                  size="sm"
                />
              ))}
            </div>
          </div>
        ))}

        <div>
          <p className="text-sm font-semibold text-neutral-500 uppercase tracking-wide mb-3">Add your own</p>
          <div className="flex gap-2">
            <input
              aria-label="Custom interest"
              placeholder="e.g. Bouldering"
              value={custom}
              maxLength={CUSTOM_INTEREST_MAX + 6}
              onChange={(e) => { setCustom(e.target.value); setCustomError(''); }}
              onKeyDown={(e) => e.key === 'Enter' && addCustom()}
              className="flex-1 h-10 px-3 bg-white border border-neutral-300 rounded-xl text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
            />
            <Button variant="secondary" size="sm" className="h-10" icon={<Plus className="w-4 h-4" />} onClick={addCustom}>Add</Button>
          </div>
          {customError && <p className="text-xs text-red-600 mt-1" role="alert">{customError}</p>}
        </div>

        {selectedInterests.some((i) => !categories.includes(i) && !Object.values(subInterests).flat().includes(i)) && (
          <div className="flex flex-wrap gap-2">
            {selectedInterests.filter((i) => !categories.includes(i) && !Object.values(subInterests).flat().includes(i)).map((i) => (
              <Chip key={i} label={i} selected size="sm" onClick={() => toggleInterest(i)} />
            ))}
          </div>
        )}

        <Card padding="md" className="bg-violet-50 border-violet-200">
          <p className="text-sm text-violet-800">
            <span className="font-semibold">Tip:</span> Pick specific interests for better matches. These help us find people who share your exact tastes.
          </p>
        </Card>
      </div>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-neutral-200 bg-white">
        <Button
          variant="primary"
          size="lg"
          fullWidth
          disabled={selectedInterests.length < 5}
          onClick={handleContinue}
        >
          {selectedInterests.length < 5 ? `Select ${5 - selectedInterests.length} more` : `Continue (${selectedInterests.length} selected)`}
        </Button>
      </div>
    </div>
  );
}

// Modern SVG mood face component
function MoodFaceSVG({ type }: { type: string }) {
  switch (type) {
    case 'Happy':
      return (
        <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-10 h-10">
          <circle cx="20" cy="20" r="18" fill="white" fillOpacity="0.15" />
          <circle cx="14" cy="16" r="2.5" fill="white" />
          <circle cx="15" cy="15" r="0.9" fill="white" fillOpacity="0.6" />
          <circle cx="26" cy="16" r="2.5" fill="white" />
          <circle cx="27" cy="15" r="0.9" fill="white" fillOpacity="0.6" />
          <path d="M11 23 Q20 32 29 23" stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <ellipse cx="9.5" cy="22" rx="3" ry="2" fill="white" fillOpacity="0.22" />
          <ellipse cx="30.5" cy="22" rx="3" ry="2" fill="white" fillOpacity="0.22" />
        </svg>
      );
    case 'Calm':
      return (
        <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-10 h-10">
          <circle cx="20" cy="20" r="18" fill="white" fillOpacity="0.15" />
          <path d="M11 16 Q14 13 17 16" stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M23 16 Q26 13 29 16" stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M13 24 Q20 29 27 24" stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <ellipse cx="10" cy="22" rx="2.5" ry="1.8" fill="white" fillOpacity="0.18" />
          <ellipse cx="30" cy="22" rx="2.5" ry="1.8" fill="white" fillOpacity="0.18" />
        </svg>
      );
    case 'Down':
      return (
        <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-10 h-10">
          <circle cx="20" cy="20" r="18" fill="white" fillOpacity="0.15" />
          <path d="M11 13 Q14 15.5 17 13" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M23 13 Q26 15.5 29 13" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none" />
          <circle cx="14" cy="18" r="2.5" fill="white" />
          <circle cx="26" cy="18" r="2.5" fill="white" />
          <ellipse cx="14" cy="22.5" rx="1.1" ry="1.6" fill="white" fillOpacity="0.55" />
          <path d="M13 28.5 Q20 24 27 28.5" stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'Anxious':
      return (
        <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-10 h-10">
          <circle cx="20" cy="20" r="18" fill="white" fillOpacity="0.15" />
          <path d="M10 12 Q14 10 17 12" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M23 12 Q26 10 30 12" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none" />
          <circle cx="14" cy="18" r="3.5" stroke="white" strokeWidth="2" fill="none" />
          <circle cx="26" cy="18" r="3.5" stroke="white" strokeWidth="2" fill="none" />
          <circle cx="14" cy="18" r="1.6" fill="white" />
          <circle cx="26" cy="18" r="1.6" fill="white" />
          <path d="M12 27 Q14 25 16 27 Q18 29 20 27 Q22 25 24 27 Q26 29 28 27" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'Thoughtful':
      return (
        <svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-10 h-10">
          <circle cx="20" cy="20" r="18" fill="white" fillOpacity="0.15" />
          <path d="M11 13 L16 13" stroke="white" strokeWidth="2" strokeLinecap="round" />
          <path d="M22 12 Q26 10 30 13" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none" />
          <circle cx="14" cy="17.5" r="2.2" fill="white" />
          <circle cx="26" cy="17.5" r="2.8" fill="white" />
          <path d="M13 25.5 Q17 23.5 20 25 Q23 26.5 27 25.5" stroke="white" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <circle cx="28" cy="30" r="1.6" fill="white" fillOpacity="0.65" />
          <path d="M25 28.5 L28 30" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    default:
      return null;
  }
}

export function MoodCheckScreen() {
  const { navigateTo, updateAppState, appState } = useAppContext();
  const [selectedMood, setSelectedMood] = useState<'Happy' | 'Calm' | 'Down' | 'Anxious' | 'Thoughtful' | null>(
    (appState.selectedMood as 'Happy' | 'Calm' | 'Down' | 'Anxious' | 'Thoughtful' | null) ?? null
  );

  const moods: { label: 'Happy' | 'Calm' | 'Down' | 'Anxious' | 'Thoughtful'; desc: string; color: string; ring: string; shadow: string }[] = [
    { label: 'Happy',      desc: 'Feeling great & energized',  color: 'from-yellow-400 to-yellow-500', ring: 'ring-yellow-400', shadow: 'shadow-yellow-500/40' },
    { label: 'Calm',       desc: 'Peaceful & at ease',          color: 'from-sky-400 to-sky-500',         ring: 'ring-sky-400',     shadow: 'shadow-sky-500/40'     },
    { label: 'Down',       desc: 'Feeling low today',           color: 'from-slate-400 to-slate-500',     ring: 'ring-slate-400',   shadow: 'shadow-slate-500/40'   },
    { label: 'Anxious',    desc: 'Worried & on edge',           color: 'from-amber-400 to-amber-500',     ring: 'ring-amber-400',   shadow: 'shadow-amber-500/40'   },
    { label: 'Thoughtful', desc: 'Reflective & curious',        color: 'from-violet-400 to-violet-500',   ring: 'ring-violet-400',  shadow: 'shadow-violet-500/40'  },
  ];

  const handleContinue = () => {
    if (selectedMood) {
      updateAppState({ selectedMood, moodBoardFilter: selectedMood, isLoggedIn: true });
      navigateTo('home-03');
    }
  };

  return (
    <div className="h-full relative bg-gradient-to-br from-violet-50 via-white to-sky-50 flex flex-col justify-center p-6">
      <OnboardingBack to="onb-05" />
      <div className="space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-neutral-900 mb-3">How are you feeling?</h1>
          <p className="text-neutral-600 text-base">Share your mood to connect with similar people</p>
        </div>

        <div className="space-y-3">
          {/* Row 1: 3 moods */}
          <div className="grid grid-cols-3 gap-3">
            {moods.slice(0, 3).map((mood) => (
              <button
                key={mood.label}
                onClick={() => setSelectedMood(mood.label)}
                className={`relative bg-gradient-to-br ${mood.color} rounded-2xl flex flex-col items-center justify-center gap-2 py-4 transition-all duration-300 ${
                  selectedMood === mood.label
                    ? `ring-4 ring-offset-2 ${mood.ring} scale-105 ${mood.shadow} shadow-xl`
                    : `hover:scale-105 ${mood.shadow} shadow-md hover:shadow-lg`
                }`}
              >
                <MoodFaceSVG type={mood.label} />
                <span className="text-white font-bold text-xs tracking-wide">{mood.label}</span>
                {selectedMood === mood.label && (
                  <div className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-white rounded-full flex items-center justify-center shadow-md">
                    <Check className="w-3 h-3 text-cyan-600" strokeWidth={3} />
                  </div>
                )}
              </button>
            ))}
          </div>

          {/* Row 2: 2 moods */}
          <div className="flex justify-center gap-3">
            {moods.slice(3).map((mood) => (
              <button
                key={mood.label}
                onClick={() => setSelectedMood(mood.label)}
                style={{ width: 'calc(33.33% - 4px)' }}
                className={`relative bg-gradient-to-br ${mood.color} rounded-2xl flex flex-col items-center justify-center gap-2 py-4 transition-all duration-300 ${
                  selectedMood === mood.label
                    ? `ring-4 ring-offset-2 ${mood.ring} scale-105 ${mood.shadow} shadow-xl`
                    : `hover:scale-105 ${mood.shadow} shadow-md hover:shadow-lg`
                }`}
              >
                <MoodFaceSVG type={mood.label} />
                <span className="text-white font-bold text-xs tracking-wide">{mood.label}</span>
                {selectedMood === mood.label && (
                  <div className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-white rounded-full flex items-center justify-center shadow-md">
                    <Check className="w-3 h-3 text-cyan-600" strokeWidth={3} />
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-sm border border-violet-100 rounded-2xl p-5 shadow-sm">
          <div className="flex gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-violet-400 to-violet-500 rounded-xl flex items-center justify-center flex-shrink-0">
              <Lock className="w-5 h-5 text-white" />
            </div>
            <div className="space-y-1">
              <p className="font-semibold text-neutral-900 text-sm">Your Mood is Private</p>
              <p className="text-sm text-neutral-600">Shared anonymously only. Auto-deletes in 24 hours.</p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <Button
            variant="primary"
            size="lg"
            fullWidth
            disabled={!selectedMood}
            onClick={handleContinue}
            className="shadow-lg shadow-violet-500/30"
          >
            Continue{selectedMood ? ` — Feeling ${selectedMood}` : ''}
          </Button>
          <Button
            variant="ghost"
            size="lg"
            fullWidth
            onClick={() => navigateTo('home-01')}
            className="text-neutral-600"
          >
            Skip for now
          </Button>
        </div>
      </div>
    </div>
  );
}
