import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { CURRENCIES, TODAY_STR, TODAY_WEEK_IDX } from '../data/constants';
import {
  ACCOUNTS_KEY,
  SESSION_KEY,
  createDefaultAccountData,
  getActiveEmail,
  loadAccounts,
  saveAccounts,
  setActiveEmail as persistActiveEmail,
} from '../services/storage';
import {
  normalizeDailyState,
  syncPackingToTodos,
  syncPotToVisions,
  withSyncMeta,
} from '../services/sync';
import { generatePetReflection } from '../services/gemini';
import { isMorningReflectionDue, scheduleMorningPetNotification } from '../services/notifications';
import { openExternalUrl, signInWithGoogleNative } from '../services/usageStats';
import { isSupabaseConfigured, supabase } from '../services/supabase';
import { getPetQuip, spawnConfetti } from '../services/helpers';
import { useTheme } from './ThemeContext';

const AppContext = createContext(null);

const INITIAL_OB_DRAFT = {
  name: '',
  email: '',
  pin: '',
  petSpecies: 'pip',
  petName: 'Pip',
  petAccessory: 'crown',
  petPersonality: 'hype',
  role: 'Builder / Maker',
  rhythm: 'Early Bird 🌅',
  morningTime: '08:00',
  focus: 'Shipping Projects',
  mantra: 'Small joyful steps build big magic ✨',
  modules: [
    'Habit Tracker',
    'To-Do List',
    'Money & Budgets',
    'Trip Planner',
    'Vision Board',
    'Daily AI Pet Notes',
  ],
  currency: '₹',
  monthlyBudget: '35000',
  starterHabits: ['Drink 2L Water', 'Read 10 Pages', '20m Walk'],
  customHabit: '',
  bigDream: '',
  firstGoalTitle: '',
  firstGoalType: 'trip',
  firstGoalBudget: '',
};

export function AppProvider({ children }) {
  const { theme, applyTheme } = useTheme();

  const [accounts, setAccounts] = useState(() => loadAccounts());
  const [activeEmail, setActiveEmailState] = useState(() => getActiveEmail());
  const [state, setState] = useState(() => {
    const accs = loadAccounts();
    const em = getActiveEmail();
    return em && accs[em] ? normalizeDailyState(accs[em]) : null;
  });

  // Onboarding state
  const [obStep, setObStep] = useState(1);
  const [obAuthMode, setObAuthMode] = useState('signup');
  const [obDraft, setObDraft] = useState(INITIAL_OB_DRAFT);

  // UI & Modal state
  const [toastMsg, setToastMsg] = useState('');
  const toastTimerRef = useRef(null);
  const [activeModal, setActiveModal] = useState(null);
  const [qaMode, setQaMode] = useState('todo');
  const [selectedMood, setSelectedMood] = useState('Fired Up');
  const [actionModal, setActionModal] = useState(null);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [petQuip, setPetQuip] = useState('');
  const [petCheerKey, setPetCheerKey] = useState(0);
  const [syncPulseKey, setSyncPulseKey] = useState(0);

  const [visionDraft, setVisionDraft] = useState({
    id: null,
    scope: 'month',
    title: '',
    affirmation: '',
    category: 'Career',
    mediaTab: 'art',
    artId: 'tokyo_cafe',
    stickerId: 'sparkle',
    imageData: '',
    washiColor: '#FFD84D',
    acc: 't-a2',
  });

  const showToast = useCallback((msg) => {
    setToastMsg(msg);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(''), 2200);
  }, []);

  // Sync Supabase auth session & load cloud profile on mount (once per user session)
  const loadedCloudUserRef = useRef(null);
  const skipNextCloudSyncRef = useRef(false);
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let mounted = true;

    const loadCloudProfile = async (user, isFreshSignIn = false, sessionToken = '') => {
      if (!user || !mounted) return;
      if (!isFreshSignIn && loadedCloudUserRef.current === user.id) return;
      if (isFreshSignIn && loadedCloudUserRef.current === user.id && !sessionToken) return;
      loadedCloudUserRef.current = user.id;
      const { data: prof } = await supabase
        .from('user_profiles')
        .select('app_state, onboarded')
        .eq('user_id', user.id)
        .maybeSingle();

      const provider = user.app_metadata?.provider || 'email';
      const displayName =
        prof?.app_state?.profile?.name ||
        user.user_metadata?.full_name ||
        user.email?.split('@')[0] ||
        'Friend';

      if (isFreshSignIn && sessionToken) {
        const guardKey = `sorai_mail_${user.id}_${sessionToken.slice(-12)}`;
        if (!sessionStorage.getItem(guardKey)) {
          sessionStorage.setItem(guardKey, '1');
          supabase.functions
            .invoke('send-email', {
              body: {
                type: prof?.onboarded ? 'signin' : 'welcome',
                userName: displayName,
                petName: prof?.app_state?.pet?.name || 'Pip',
                morningTime: prof?.app_state?.profile?.morningTime || '08:00',
                provider,
              },
            })
            .catch(() => {});
        }
      }

      if (prof?.app_state && prof.onboarded && mounted) {
        skipNextCloudSyncRef.current = true;
        const normalized = normalizeDailyState({ ...prof.app_state, email: user.email });
        setActiveEmailState(user.email);
        persistActiveEmail(user.email);
        setState(normalized);
        applyTheme(normalized.theme);
        setPetQuip(getPetQuip(normalized, 'idle'));
      } else if (isFreshSignIn && mounted) {
        setObDraft((prev) => ({
          ...prev,
          email: user.email || prev.email,
          name: prev.name || displayName,
        }));
        setObStep(2);
      }
    };

    supabase.auth.getSession().then(({ data }) => {
      if (data?.session?.user) loadCloudProfile(data.session.user, false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        loadedCloudUserRef.current = null;
        return;
      }
      if (event === 'PASSWORD_RECOVERY') {
        setActiveModal('passwordReset');
        return;
      }
      if (session?.user && (event === 'SIGNED_IN' || event === 'INITIAL_SESSION')) {
        loadCloudProfile(session.user, event === 'SIGNED_IN', session.access_token || '');
      }
    });

    return () => {
      mounted = false;
      sub?.subscription?.unsubscribe();
    };
  }, [applyTheme]);

  // Debounced cloud sync for authenticated Supabase users
  const cloudSyncTimerRef = useRef(null);
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase || !state || !state.onboarded) return;
    if (skipNextCloudSyncRef.current) {
      skipNextCloudSyncRef.current = false;
      return;
    }
    clearTimeout(cloudSyncTimerRef.current);
    cloudSyncTimerRef.current = setTimeout(async () => {
      const { data } = await supabase.auth.getSession();
      const user = data?.session?.user;
      if (!user) return;
      await supabase.from('user_profiles').upsert(
        {
          user_id: user.id,
          email: user.email || state.email,
          name: state.profile?.name || 'Friend',
          morning_time: state.profile?.morningTime || '08:00',
          timezone: state.profile?.timezone || 'UTC',
          pet_species: state.pet?.species || 'pip',
          pet_name: state.pet?.name || 'Pip',
          pet_accessory: state.pet?.accessory || 'none',
          pet_personality: state.pet?.personality || 'hype',
          onboarded: !!state.onboarded,
          consent_accepted_at: state.consentAcceptedAt || new Date().toISOString(),
          age_confirmed: state.ageConfirmed ?? true,
          app_state: state,
        },
        { onConflict: 'user_id' }
      );

      const habitsCompleted = (state.habits || []).filter((h) => h.completedToday).map((h) => h.name);
      const habitsMissed = (state.habits || []).filter((h) => !h.completedToday).map((h) => h.name);
      const todosPending = (state.todos || []).filter((t) => !t.done).map((t) => t.title);
      const spentToday = (state.transactions || [])
        .filter((t) => t.type === 'expense' && t.date === TODAY_STR)
        .reduce((s, t) => s + Number(t.amount || 0), 0);

      await supabase.from('daily_activity_logs').upsert(
        {
          user_id: user.id,
          log_date: TODAY_STR,
          habits_done: habitsCompleted.length,
          habits_total: (state.habits || []).length,
          habits_completed_names: habitsCompleted,
          habits_missed_names: habitsMissed,
          todos_done: (state.todos || []).filter((t) => t.done).length,
          todos_total: (state.todos || []).length,
          todos_pending_titles: todosPending,
          spent_amount: spentToday,
          mood: state.yesterdayCheckin?.mood || 'Fired Up',
          mood_emoji: state.yesterdayCheckin?.moodEmoji || '🔥',
          energy: Number(state.yesterdayCheckin?.energy || 4),
          win: state.yesterdayCheckin?.win || '',
          note: state.yesterdayCheckin?.note || '',
        },
        { onConflict: 'user_id,log_date' }
      );
    }, 1200);
    return () => clearTimeout(cloudSyncTimerRef.current);
  }, [state]);

  // Schedule Capacitor local notification when morningTime or pet name changes
  useEffect(() => {
    if (!state?.onboarded) return;
    scheduleMorningPetNotification({
      petName: state.pet?.name || 'Pip',
      morningTime: state.profile?.morningTime || '08:00',
    });
  }, [state?.onboarded, state?.profile?.morningTime, state?.pet?.name]);

  // Cross-tab real-time localStorage auto-sync
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === ACCOUNTS_KEY) {
        const latest = loadAccounts();
        setAccounts(latest);
        if (activeEmail && latest[activeEmail]) {
          setState(normalizeDailyState(latest[activeEmail]));
          setSyncPulseKey((k) => k + 1);
        }
      } else if (e.key === SESSION_KEY) {
        const nextEmail = getActiveEmail();
        setActiveEmailState(nextEmail);
        const latest = loadAccounts();
        setAccounts(latest);
        setState(nextEmail && latest[nextEmail] ? normalizeDailyState(latest[nextEmail]) : null);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [activeEmail]);

  useEffect(() => {
    if (state?.theme) {
      applyTheme(state.theme);
    }
    if (state && !petQuip) {
      setPetQuip(getPetQuip(state, 'idle'));
    }
  }, [state?.email]);

  const commitState = useCallback(
    (updater, emailOverride) => {
      setState((prev) => {
        const rawNext = typeof updater === 'function' ? updater(prev) : updater;
        if (!rawNext) return rawNext;
        const next = withSyncMeta(rawNext);
        const email = emailOverride || activeEmail;
        if (email) {
          setAccounts((prevAccs) => {
            const updated = { ...prevAccs, [email]: next };
            saveAccounts(updated, showToast);
            return updated;
          });
        }
        setSyncPulseKey((k) => k + 1);
        return next;
      });
    },
    [activeEmail, showToast]
  );

  const updateState = useCallback(
    (patch) => {
      commitState((prev) => {
        if (!prev) return prev;
        return typeof patch === 'function' ? patch(prev) : { ...prev, ...patch };
      });
    },
    [commitState]
  );

  // Active Screen Time tracker (increments every 15s while app tab is visible)
  useEffect(() => {
    if (!state?.onboarded) return;
    const timer = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
      commitState((prev) => {
        if (!prev) return prev;
        const st = prev.screenTime || { date: TODAY_STR, seconds: 0, goalMinutes: 30, breaksTaken: 0, weekMinutes: [0, 0, 0, 0, 0, 0, 0] };
        const baseSecs = st.date === TODAY_STR ? st.seconds || 0 : 0;
        const nextSecs = baseSecs + 15;
        const weekMinutes = [...(st.weekMinutes || [0, 0, 0, 0, 0, 0, 0])];
        weekMinutes[TODAY_WEEK_IDX] = Math.floor(nextSecs / 60);
        return {
          ...prev,
          screenTime: { ...st, date: TODAY_STR, seconds: nextSecs, weekMinutes },
        };
      });
    }, 15000);
    return () => clearInterval(timer);
  }, [state?.onboarded, commitState]);

  const triggerPetReaction = useCallback((type = 'idle') => {
    setState((current) => {
      if (current) setPetQuip(getPetQuip(current, type));
      return current;
    });
    setPetCheerKey((k) => k + 1);
  }, []);

  const openModal = useCallback((name) => setActiveModal(name), []);
  const closeModal = useCallback(() => {
    setActiveModal(null);
    setActionModal(null);
  }, []);

  const openVisionEditor = useCallback(
    (editId = null) => {
      if (editId && state) {
        const v = state.visions.find((x) => x.id === editId);
        if (v) setVisionDraft({ ...v, mediaTab: v.mediaType || 'art' });
      } else {
        setVisionDraft({
          id: null,
          scope: state?.visionScope || 'month',
          title: '',
          affirmation: '',
          category: 'Career',
          mediaTab: 'art',
          artId: 'tokyo_cafe',
          stickerId: 'sparkle',
          imageData: '',
          washiColor: '#FFD84D',
          acc: ['t-a2', 't-a3', 't-a4', 't-a5', 't-a1'][Math.floor(Math.random() * 5)],
        });
      }
      setActiveModal('vision');
    },
    [state]
  );

  const openQuickAdd = useCallback(
    (mode) => {
      if (mode === 'vision') {
        openVisionEditor();
        return;
      }
      setQaMode(mode || 'todo');
      setActiveModal('quickadd');
    },
    [openVisionEditor]
  );

  // Auth & Onboarding actions
  const signIn = useCallback(
    async (rawEmail, rawPin) => {
      const email = rawEmail.trim().toLowerCase();
      const password = rawPin.trim();

      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          showToast(error.message || 'Sign in failed. Check email & password.');
          return false;
        }
        const user = data?.user;
        if (user) {
          const { data: prof } = await supabase
            .from('user_profiles')
            .select('app_state, onboarded')
            .eq('user_id', user.id)
            .maybeSingle();

          if (prof?.app_state && prof.onboarded) {
            const normalized = normalizeDailyState({ ...prof.app_state, email, isDemo: undefined });
            setActiveEmailState(email);
            persistActiveEmail(email);
            setState(normalized);
            applyTheme(normalized.theme);
            setPetQuip(getPetQuip(normalized, 'idle'));
            showToast(`Welcome back, ${normalized.profile.name}! ✨`);
            return true;
          }
          // Authenticated user with no completed profile yet -> continue onboarding
          setObDraft((prev) => ({ ...prev, email }));
          setObStep(2);
          showToast('Finish setting up your Sorai world! ✨');
          return true;
        }
      }

      const acc = accounts[email];
      if (!acc) {
        showToast('Account not found! Try Sign Up.');
        return false;
      }
      const normalized = normalizeDailyState(acc);
      setActiveEmailState(email);
      persistActiveEmail(email);
      setState(normalized);
      applyTheme(normalized.theme);
      setPetQuip(getPetQuip(normalized, 'idle'));
      showToast(`Welcome back, ${normalized.profile.name}! ✨`);
      return true;
    },
    [accounts, applyTheme, showToast]
  );

  const toggleObArray = useCallback((key, val) => {
    setObDraft((prev) => ({
      ...prev,
      [key]: prev[key].includes(val) ? prev[key].filter((x) => x !== val) : [...prev[key], val],
    }));
  }, []);

  const finishOnboarding = useCallback(
    async (event) => {
      const email = (obDraft.email || `user_${Date.now()}@sorai.app`).trim().toLowerCase();
      const password = (obDraft.pin || '').trim();
      const habitAccs = ['t-a3', 't-a4', 't-a2', 't-a5', 't-a1'];
      const habitList = [...obDraft.starterHabits];
      if (obDraft.customHabit.trim()) habitList.push(obDraft.customHabit.trim());
      const starterHabits = habitList.map((name, i) => ({
        id: `h_${Date.now()}_${i}`,
        name,
        target: 'Daily',
        emoji: ['💧', '📰', '🌿', '⚡', '📝', '✨'][i % 6],
        acc: habitAccs[i % habitAccs.length],
        streak: 1,
        completedToday: false,
        weekHistory: [false, false, false, false, false, false, false],
      }));

      const newAcc = createDefaultAccountData({
        name: obDraft.name || 'Friend',
        email,
        onboarded: true,
        role: obDraft.role,
        rhythm: obDraft.rhythm,
        morningTime: obDraft.morningTime || '08:00',
        focus: obDraft.focus,
        mantra: obDraft.mantra,
        petSpecies: obDraft.petSpecies,
        petName: obDraft.petName || 'Pip',
        petAccessory: obDraft.petAccessory,
        petPersonality: obDraft.petPersonality,
        theme: theme || 'cream',
        modules: obDraft.modules,
        currency: obDraft.currency,
        monthlyBudget: obDraft.monthlyBudget,
        starterHabits,
      });

      if (obDraft.bigDream.trim()) {
        newAcc.visions.unshift({
          id: `v_ob_${Date.now()}`,
          scope: 'year',
          title: obDraft.bigDream.trim(),
          affirmation: obDraft.mantra || 'Making it happen one joyful day at a time!',
          category: 'Dream',
          mediaType: 'art',
          artId: 'trophy_glow',
          stickerId: 'star',
          imageData: '',
          washiColor: '#FCD353',
          acc: 't-a2',
          status: 'Dreaming',
        });
      }

      if (obDraft.firstGoalTitle.trim()) {
        const goalTitle = obDraft.firstGoalTitle.trim();
        const b = Number(obDraft.firstGoalBudget) || 15000;
        if (obDraft.firstGoalType === 'trip') {
          const tid = `trip_ob_${Date.now()}`;
          newAcc.trips.unshift({
            id: tid,
            name: goalTitle,
            destination: goalTitle,
            startDate: '2027-03-10',
            emoji: '✈️',
            acc: 't-a4',
            budget: b,
            itinerary: [{ id: 'it_ob', day: 'Day 1', time: '10:00 AM', activity: 'Arrive & explore local neighborhood!' }],
            expenses: [],
            packing: [{ id: 'pk_ob', item: 'Passport / ID & Charger', done: false }],
          });
          newAcc.todos.unshift({
            id: `t_trip_${tid}`,
            title: `Pack & prep for ${goalTitle}`,
            priority: 'medium',
            category: 'Travel',
            done: false,
            linkedSource: { kind: 'tripPacking', tripId: tid },
          });
          newAcc.visions.unshift({
            id: `v_trip_${tid}`,
            scope: 'year',
            title: goalTitle,
            affirmation: 'Booked, packed, and ready for memories!',
            category: 'Travel',
            mediaType: 'art',
            artId: 'window_seat',
            stickerId: 'plane',
            imageData: '',
            washiColor: '#7CC6FE',
            acc: 't-a4',
            status: 'Dreaming',
            linkedSource: { kind: 'trip', id: tid },
          });
          newAcc.selectedTripId = tid;
        } else {
          const evId = `ev_ob_${Date.now()}`;
          newAcc.eventGoals.unshift({
            id: evId,
            name: goalTitle,
            type: 'Buy an Item',
            emoji: '🎁',
            acc: 't-a1',
            target: b,
            entries: [],
          });
          newAcc.visions.unshift({
            id: `v_ev_${evId}`,
            scope: 'month',
            title: goalTitle,
            affirmation: 'Saving a little at a time!',
            category: 'Money',
            mediaType: 'art',
            artId: 'savings_jar',
            stickerId: 'coins',
            imageData: '',
            washiColor: '#EE6553',
            acc: 't-a1',
            status: 'Dreaming',
            linkedSource: { kind: 'event', id: evId },
          });
        }
      }

      if (isSupabaseConfigured && supabase && password.length >= 6) {
        const { data: sessionData } = await supabase.auth.getSession();
        if (!sessionData?.session?.user) {
          const { error: signUpErr } = await supabase.auth.signUp({ email, password });
          if (signUpErr) {
            showToast(signUpErr.message || 'Could not create account.');
            return;
          }
        }
        supabase.functions
          .invoke('send-email', {
            body: {
              type: 'welcome',
              userName: newAcc.profile.name,
              petName: newAcc.pet.name,
              morningTime: newAcc.profile.morningTime,
            },
          })
          .catch(() => {});
      }

      const nextAccs = { ...accounts, [email]: newAcc };
      setAccounts(nextAccs);
      saveAccounts(nextAccs, showToast);
      setActiveEmailState(email);
      persistActiveEmail(email);
      setState(newAcc);
      setPetQuip(getPetQuip(newAcc, 'idle'));
      spawnConfetti(event);
      showToast(`Welcome home, ${newAcc.profile.name}! 🎉`);
    },
    [accounts, obDraft, showToast, theme]
  );

  const replayOnboarding = useCallback(() => {
    if (!state) return;
    closeModal();
    setObStep(2);
    setObDraft((prev) => ({
      ...prev,
      name: state.profile.name,
      email: state.email,
      morningTime: state.profile.morningTime || '08:00',
      petSpecies: state.pet.species,
      petName: state.pet.name,
      petAccessory: state.pet.accessory,
      petPersonality: state.pet.personality,
    }));
    updateState({ onboarded: false });
  }, [closeModal, state, updateState]);

  // Handle native Android OAuth deep-link callback (com.sorai.app://auth/callback)
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase || !Capacitor.isNativePlatform()) return;
    const handleOAuthCallback = async (e) => {
      const rawUrl = e?.detail?.url;
      if (!rawUrl || !rawUrl.startsWith('com.sorai.app://auth')) return;
      try {
        const parsed = new URL(rawUrl.replace('com.sorai.app://', 'https://sorai.local/'));
        const code = parsed.searchParams.get('code');
        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) showToast(error.message || 'Google sign-in failed.');
          return;
        }
        const hashParams = new URLSearchParams(parsed.hash.replace(/^#/, ''));
        const access_token = hashParams.get('access_token');
        const refresh_token = hashParams.get('refresh_token');
        if (access_token && refresh_token) {
          const { error } = await supabase.auth.setSession({ access_token, refresh_token });
          if (error) showToast(error.message || 'Google sign-in failed.');
        }
      } catch {
        showToast('Could not complete Google sign-in.');
      }
    };
    window.addEventListener('sorai-oauth-callback', handleOAuthCallback);
    return () => window.removeEventListener('sorai-oauth-callback', handleOAuthCallback);
  }, [showToast]);

  const signInWithGoogle = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      showToast('Google sign-in requires Supabase configuration.');
      return;
    }
    if (Capacitor.isNativePlatform()) {
      const webClientId =
        import.meta.env.VITE_GOOGLE_WEB_CLIENT_ID ||
        '793984515661-ondl4otj6bib8o0bp0u8pf1i3iausv8k.apps.googleusercontent.com';
      try {
        const idToken = await signInWithGoogleNative(webClientId);
        if (idToken) {
          const { data: idData, error } = await supabase.auth.signInWithIdToken({
            provider: 'google',
            token: idToken,
          });
          if (error) {
            console.error('[SoraiAuth] signInWithIdToken error:', error.message);
            showToast(error.message || 'Google sign-in failed.');
          } else if (idData?.user) {
            showToast('Signed in with Google!');
          }
          return;
        }
      } catch (err) {
        const msg = String(err?.message || '');
        console.warn('[SoraiAuth] Native Google sign-in error:', msg);
        if (msg.includes('CANCELLED')) return;
        // Fall back to in-app Chrome Custom Tab OAuth if Credential Manager fails
      }

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: 'com.sorai.app://auth/callback',
          skipBrowserRedirect: true,
        },
      });
      if (error || !data?.url) {
        showToast(error?.message || 'Could not start Google sign-in.');
        return;
      }
      try {
        await openExternalUrl(data.url);
      } catch (err) {
        console.error('[SoraiAuth] openExternalUrl error:', err);
        showToast('Could not open Google sign-in.');
      }
      return;
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    });
    if (error) {
      showToast(error.message || 'Could not start Google sign-in.');
    }
  }, [showToast]);

  const sendPasswordReset = useCallback(
    async (rawEmail) => {
      const email = String(rawEmail || '').trim().toLowerCase();
      if (!email) {
        showToast('Enter your email first.');
        return;
      }
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin,
        });
        if (error) {
          showToast(error.message || 'Could not send reset email.');
          return;
        }
        showToast('Password reset link sent to your email! 📬');
      } else {
        showToast('Password reset requires Supabase connection.');
      }
    },
    [showToast]
  );

  const updatePassword = useCallback(
    async (newPassword) => {
      if (!isSupabaseConfigured || !supabase) {
        showToast('Password update requires Supabase connection.');
        return false;
      }
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        showToast(error.message || 'Could not update password.');
        return false;
      }
      closeModal();
      showToast('Password updated successfully! 🔐');
      return true;
    },
    [closeModal, showToast]
  );

  const clearAllLocalUserData = useCallback(() => {
    try {
      const toRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && (k.startsWith('sorai_') || k.startsWith('sb-'))) {
          toRemove.push(k);
        }
      }
      toRemove.forEach((k) => localStorage.removeItem(k));
      sessionStorage.clear();
    } catch {
      // Ignore storage errors
    }
    setAccounts({});
    persistActiveEmail(null);
    setActiveEmailState(null);
    setState(null);
    setObDraft(INITIAL_OB_DRAFT);
  }, []);

  const signOut = useCallback(async () => {
    closeModal();
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    clearAllLocalUserData();
    setObStep(1);
    setObAuthMode('signin');
    showToast('Signed out & local data cleared.');
  }, [clearAllLocalUserData, closeModal, showToast]);

  const exportUserData = useCallback(async () => {
    if (!state) return;
    const payload = {
      exportedAt: new Date().toISOString(),
      email: state.email,
      profile: state.profile,
      pet: state.pet,
      habits: state.habits,
      todos: state.todos,
      transactions: state.transactions,
      eventGoals: state.eventGoals,
      trips: state.trips,
      visions: state.visions,
      dailyNotes: state.dailyNotes,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sorai-data-export-${TODAY_STR}.json`;
    a.click();
    URL.revokeObjectURL(url);

    if (isSupabaseConfigured && supabase) {
      const { data } = await supabase.auth.getSession();
      const uid = data?.session?.user?.id;
      if (uid) {
        await supabase.from('audit_logs').insert({
          user_id: uid,
          event_type: 'data_export',
          metadata: { date: TODAY_STR },
        }).catch(() => {});
      }
    }
    showToast('Exported your Sorai data! 📦');
  }, [showToast, state]);

  const deleteUserAccount = useCallback(async () => {
    if (!state) return;
    if (isSupabaseConfigured && supabase) {
      const { data: sessionData } = await supabase.auth.getSession();
      if (sessionData?.session?.access_token) {
        const { error } = await supabase.functions.invoke('delete-account');
        if (error) {
          showToast('Could not delete cloud account. Try signing in again.');
          return false;
        }
      }
      await supabase.auth.signOut().catch(() => {});
    }

    clearAllLocalUserData();
    closeModal();
    setObStep(1);
    setObAuthMode('signup');
    showToast('Account and data permanently deleted.');
    return true;
  }, [clearAllLocalUserData, closeModal, showToast, state]);

  // Global navigation & settings
  const switchTab = useCallback((id) => updateState({ activeTab: id }), [updateState]);

  const cycleCurrency = useCallback(() => {
    updateState((prev) => {
      const next = CURRENCIES[(CURRENCIES.indexOf(prev.currency) + 1) % CURRENCIES.length];
      showToast(`Currency: ${next}`);
      return { ...prev, currency: next };
    });
  }, [showToast, updateState]);

  // AI Daily Note & Morning Reflection Scheduler
  const generatePetDailyNote = useCallback(
    async (stateOverride = null) => {
      const targetState = stateOverride || state;
      if (isGeneratingAI || !targetState) return;
      setIsGeneratingAI(true);
      const reflection = await generatePetReflection(targetState);
      const newNote = {
        id: `dn_${Date.now()}`,
        date: TODAY_STR,
        moodEmoji: reflection.moodEmoji || targetState.yesterdayCheckin.moodEmoji,
        summary: reflection.summary,
        keep: reflection.keep,
        improve: reflection.improve,
        drop: reflection.drop,
        text: reflection.fullNote,
      };
      updateState((prev) => {
        const nextNotes = [...prev.dailyNotes];
        const idx = nextNotes.findIndex((n) => n.date === TODAY_STR);
        if (idx >= 0) nextNotes[idx] = newNote;
        else nextNotes.unshift(newNote);
        return { ...prev, dailyNotes: nextNotes, lastReflectionDate: TODAY_STR };
      });
      setIsGeneratingAI(false);
      showToast(`${targetState.pet.name}'s morning reflection is ready! ✨`);
    },
    [isGeneratingAI, showToast, state, updateState]
  );

  // Auto-trigger morning reflection at user's selected morningTime
  useEffect(() => {
    if (!state?.onboarded) return;
    if (isMorningReflectionDue(state) && !isGeneratingAI) {
      generatePetDailyNote(state);
    }
    const interval = setInterval(() => {
      if (isMorningReflectionDue(state) && !isGeneratingAI) {
        generatePetDailyNote(state);
      }
    }, 60000);
    return () => clearInterval(interval);
  }, [state, isGeneratingAI, generatePetDailyNote]);

  // Habits & Todos - syncs pet hearts & trip packing list!
  const toggleHabit = useCallback(
    (id, event) => {
      let completed = false;
      updateState((prev) => {
        const nextHabits = prev.habits.map((h) => {
          if (h.id !== id) return h;
          const nextDone = !h.completedToday;
          completed = nextDone;
          const weekHistory = [...h.weekHistory];
          weekHistory[TODAY_WEEK_IDX] = nextDone;
          return {
            ...h,
            completedToday: nextDone,
            weekHistory,
            streak: nextDone ? h.streak + 1 : Math.max(0, h.streak - 1),
            autoSyncedFrom: nextDone ? h.autoSyncedFrom : null,
          };
        });
        return withSyncMeta({ ...prev, habits: nextHabits }, completed ? 1 : 0);
      });
      if (completed) {
        triggerPetReaction('habit');
        spawnConfetti(event);
      }
    },
    [triggerPetReaction, updateState]
  );

  const deleteHabit = useCallback(
    (id) => updateState((prev) => ({ ...prev, habits: prev.habits.filter((x) => x.id !== id) })),
    [updateState]
  );

  const toggleTodo = useCallback(
    (id, event) => {
      let becameDone = false;
      let syncedTripName = '';
      updateState((prev) => {
        const target = prev.todos.find((t) => t.id === id);
        if (!target) return prev;
        becameDone = !target.done;
        let nextTrips = prev.trips;

        // Bidirectional sync: toggling a linked Trip packing To-Do checks/unchecks all packing items
        if (target.linkedSource?.kind === 'tripPacking') {
          const tripId = target.linkedSource.tripId;
          nextTrips = prev.trips.map((tr) => {
            if (tr.id !== tripId) return tr;
            syncedTripName = tr.name;
            return { ...tr, packing: tr.packing.map((p) => ({ ...p, done: becameDone })) };
          });
        }

        return withSyncMeta(
          {
            ...prev,
            todos: prev.todos.map((t) => (t.id === id ? { ...t, done: becameDone } : t)),
            trips: nextTrips,
          },
          becameDone ? 1 : 0
        );
      });

      if (becameDone) {
        triggerPetReaction('todo');
        spawnConfetti(event);
        if (syncedTripName) showToast(`Synced packing list for ${syncedTripName}! 🎒`);
      } else if (syncedTripName) {
        showToast(`Unchecked packing items for ${syncedTripName}`);
      }
    },
    [showToast, triggerPetReaction, updateState]
  );

  const deleteTodo = useCallback(
    (id) => updateState((prev) => ({ ...prev, todos: prev.todos.filter((x) => x.id !== id) })),
    [updateState]
  );

  const clearCompletedTodos = useCallback(
    () => updateState((prev) => ({ ...prev, todos: prev.todos.filter((t) => !t.done) })),
    [updateState]
  );

  const addTodo = useCallback(
    ({ title, priority = 'medium', category = 'Work' }) => {
      updateState((prev) => ({
        ...prev,
        todos: [{ id: `t_${Date.now()}`, title, priority, category, done: false }, ...prev.todos],
      }));
    },
    [updateState]
  );

  const addHabit = useCallback(
    ({ name, target = 'Daily' }) => {
      updateState((prev) => {
        const newHabit = {
          id: `h_${Date.now()}`,
          name,
          target: target || 'Daily',
          emoji: '⚡',
          acc: 't-a3',
          streak: 0,
          completedToday: false,
          weekHistory: [false, false, false, false, false, false, false],
        };
        return { ...prev, habits: [newHabit, ...prev.habits] };
      });
    },
    [updateState]
  );

  // Money & Pots — TRUE BIDIRECTIONAL SYNC across Wallet, Pots, Trips, and Vision Board!
  const addTransaction = useCallback(
    ({ type, amount, title, category }) => {
      updateState((prev) => ({
        ...prev,
        transactions: [
          { id: `tx_${Date.now()}`, type, amount: Number(amount), title, category, date: TODAY_STR },
          ...prev.transactions,
        ],
      }));
      triggerPetReaction('money');
    },
    [triggerPetReaction, updateState]
  );

  const deleteTransaction = useCallback(
    (id) => {
      let reverseToast = '';
      updateState((prev) => {
        const tx = prev.transactions.find((x) => x.id === id);
        let nextEvents = prev.eventGoals;
        let nextTrips = prev.trips;
        let nextVisions = prev.visions;

        // Reverse-sync back to Event Pot entry + Vision card
        if (tx?.linkedSource?.kind === 'event') {
          const { parentId, entryId } = tx.linkedSource;
          nextEvents = prev.eventGoals.map((ev) => {
            if (ev.id !== parentId) return ev;
            const entries = ev.entries.filter((e) => e.id !== entryId);
            const total = entries.reduce((s, e) => s + Number(e.amount), 0);
            const vs = syncPotToVisions(nextVisions, ev.id, total, ev.target, ev.name);
            nextVisions = vs.visions;
            reverseToast = `Synced removal from ${ev.name} pot`;
            return { ...ev, entries };
          });
        }

        // Reverse-sync back to Trip expense
        if (tx?.linkedSource?.kind === 'trip') {
          const { parentId, entryId } = tx.linkedSource;
          nextTrips = prev.trips.map((tr) => {
            if (tr.id !== parentId) return tr;
            reverseToast = `Synced removal from ${tr.name} expenses`;
            return { ...tr, expenses: tr.expenses.filter((e) => e.id !== entryId) };
          });
        }

        return {
          ...prev,
          transactions: prev.transactions.filter((x) => x.id !== id),
          eventGoals: nextEvents,
          trips: nextTrips,
          visions: nextVisions,
        };
      });
      if (reverseToast) showToast(reverseToast);
    },
    [showToast, updateState]
  );

  const addEventGoal = useCallback(
    ({ name, type, target }) => {
      const evId = `ev_${Date.now()}`;
      updateState((prev) => {
        const hasVision = prev.visions.some(
          (v) => (v.linkedSource?.kind === 'event' && v.linkedSource.id === evId) || v.title.toLowerCase() === name.toLowerCase()
        );
        const nextVisions = hasVision
          ? prev.visions
          : [
              {
                id: `v_ev_${evId}`,
                scope: 'month',
                title: name,
                affirmation: type === 'Event' ? 'Celebrating the moment mindfully!' : 'Saving joyfully toward this goal!',
                category: 'Money',
                mediaType: 'art',
                artId: 'savings_jar',
                stickerId: type === 'Event' ? 'sparkle' : 'coins',
                imageData: '',
                washiColor: '#FCD353',
                acc: 't-a1',
                status: 'Dreaming',
                linkedSource: { kind: 'event', id: evId },
              },
              ...prev.visions,
            ];

        return {
          ...prev,
          activeTab: 'money',
          moneySubTab: 'events',
          eventGoals: [
            {
              id: evId,
              name,
              type,
              target: Number(target),
              emoji: '🎁',
              acc: 't-a1',
              entries: [],
            },
            ...prev.eventGoals,
          ],
          visions: nextVisions,
        };
      });
      showToast('Pot & Vision card auto-synced! ✨');
    },
    [showToast, updateState]
  );

  const deleteEventGoal = useCallback(
    (id) => {
      updateState((prev) => ({
        ...prev,
        eventGoals: prev.eventGoals.filter((x) => x.id !== id),
        transactions: prev.transactions.filter((tx) => !(tx.linkedSource?.kind === 'event' && tx.linkedSource.parentId === id)),
        visions: prev.visions.filter((v) => !(v.linkedSource?.kind === 'event' && v.linkedSource.id === id)),
      }));
      showToast('Removed pot & synced Wallet/Vision');
    },
    [showToast, updateState]
  );

  const addEventEntry = useCallback(
    (evId, { title, amount, sync = true }) => {
      let manifested = false;
      let evName = '';
      updateState((prev) => {
        const ev = prev.eventGoals.find((x) => x.id === evId);
        if (!ev) return prev;
        evName = ev.name;
        const amt = Number(amount);
        const entryId = `ee_${Date.now()}`;
        const txId = `tx_${Date.now()}`;

        const nextEntries = [{ id: entryId, title, amount: amt, date: TODAY_STR, linkedTxId: sync ? txId : null }, ...ev.entries];
        const total = nextEntries.reduce((s, e) => s + Number(e.amount), 0);
        const vs = syncPotToVisions(prev.visions, evId, total, ev.target, ev.name);
        manifested = vs.manifestedNow;

        return withSyncMeta(
          {
            ...prev,
            eventGoals: prev.eventGoals.map((x) => (x.id === evId ? { ...x, entries: nextEntries } : x)),
            transactions: sync
              ? [
                  {
                    id: txId,
                    type: 'expense',
                    title: `${ev.name}: ${title}`,
                    amount: amt,
                    category: 'Events',
                    date: TODAY_STR,
                    linkedSource: { kind: 'event', parentId: evId, entryId },
                  },
                  ...prev.transactions,
                ]
              : prev.transactions,
            visions: vs.visions,
          },
          manifested ? 2 : 0
        );
      });
      triggerPetReaction(manifested ? 'plan' : 'money');
      if (manifested) {
        spawnConfetti();
        showToast(`${evName} hit 100%! Vision Manifested ✨`);
      } else {
        showToast(sync ? 'Synced to Wallet & Vision! 💸' : 'Saved entry! 💸');
      }
    },
    [showToast, triggerPetReaction, updateState]
  );

  const deleteEventEntry = useCallback(
    (evId, entryId) => {
      updateState((prev) => {
        const ev = prev.eventGoals.find((x) => x.id === evId);
        if (!ev) return prev;
        const targetEntry = ev.entries.find((e) => e.id === entryId);
        const nextEntries = ev.entries.filter((e) => e.id !== entryId);
        const total = nextEntries.reduce((s, e) => s + Number(e.amount), 0);
        const vs = syncPotToVisions(prev.visions, evId, total, ev.target, ev.name);

        return {
          ...prev,
          eventGoals: prev.eventGoals.map((x) => (x.id === evId ? { ...x, entries: nextEntries } : x)),
          transactions: prev.transactions.filter(
            (tx) => tx.id !== targetEntry?.linkedTxId && !(tx.linkedSource?.kind === 'event' && tx.linkedSource.entryId === entryId)
          ),
          visions: vs.visions,
        };
      });
      showToast('Deleted entry & synced Wallet');
    },
    [showToast, updateState]
  );

  // Trips — AUTO-SYNCS with Wallet, Packing To-Do & Vision Board!
  const addTrip = useCallback(
    ({ name, destination, startDate, budget }) => {
      const id = `trip_${Date.now()}`;
      updateState((prev) => {
        const hasVision = prev.visions.some((v) => v.title.toLowerCase() === name.toLowerCase());
        return {
          ...prev,
          activeTab: 'plan',
          planSubTab: 'trips',
          selectedTripId: id,
          trips: [
            {
              id,
              name,
              destination,
              startDate,
              emoji: '✈️',
              acc: 't-a4',
              budget: Number(budget),
              itinerary: [],
              expenses: [],
              packing: [],
            },
            ...prev.trips,
          ],
          todos: [
            {
              id: `t_pack_${id}`,
              title: `Pack & prep for ${name}`,
              priority: 'medium',
              category: 'Travel',
              done: false,
              linkedSource: { kind: 'tripPacking', tripId: id },
            },
            ...prev.todos,
          ],
          visions: hasVision
            ? prev.visions
            : [
                {
                  id: `v_trip_${id}`,
                  scope: 'year',
                  title: name,
                  affirmation: `Adventuring in ${destination}!`,
                  category: 'Travel',
                  mediaType: 'art',
                  artId: 'window_seat',
                  stickerId: 'plane',
                  imageData: '',
                  washiColor: '#7CC6FE',
                  acc: 't-a4',
                  status: 'Dreaming',
                  linkedSource: { kind: 'trip', id },
                },
                ...prev.visions,
              ],
        };
      });
      triggerPetReaction('plan');
      showToast('Trip synced with To-Do & Vision! ✈️');
    },
    [showToast, triggerPetReaction, updateState]
  );

  const openTripDetail = useCallback(
    (tripId, sub = 'itinerary') => {
      updateState({ activeTab: 'plan', planSubTab: 'trips', selectedTripId: tripId, tripDetailSubTab: sub });
    },
    [updateState]
  );

  const deleteTrip = useCallback(
    (id) => {
      updateState((prev) => {
        const remaining = prev.trips.filter((t) => t.id !== id);
        return {
          ...prev,
          trips: remaining,
          selectedTripId: remaining[0]?.id || null,
          transactions: prev.transactions.filter((tx) => !(tx.linkedSource?.kind === 'trip' && tx.linkedSource.parentId === id)),
          todos: prev.todos.filter((t) => !(t.linkedSource?.kind === 'tripPacking' && t.linkedSource.tripId === id)),
          visions: prev.visions.filter((v) => !(v.linkedSource?.kind === 'trip' && v.linkedSource.id === id)),
        };
      });
      showToast('Trip & linked items removed');
    },
    [showToast, updateState]
  );

  const addItineraryStop = useCallback(
    (tripId, { day, time, activity }) => {
      updateState((prev) => ({
        ...prev,
        trips: prev.trips.map((tr) =>
          tr.id === tripId
            ? { ...tr, itinerary: [...tr.itinerary, { id: `it_${Date.now()}`, day, time, activity }] }
            : tr
        ),
      }));
    },
    [updateState]
  );

  const deleteItineraryStop = useCallback(
    (tripId, stopId) => {
      updateState((prev) => ({
        ...prev,
        trips: prev.trips.map((tr) =>
          tr.id === tripId ? { ...tr, itinerary: tr.itinerary.filter((s) => s.id !== stopId) } : tr
        ),
      }));
    },
    [updateState]
  );

  const addTripExpense = useCallback(
    (tripId, { title, amount, category, sync = true }) => {
      updateState((prev) => {
        const tr = prev.trips.find((t) => t.id === tripId);
        if (!tr) return prev;
        const amt = Number(amount);
        const entryId = `te_${Date.now()}`;
        const txId = `tx_${Date.now()}`;
        return {
          ...prev,
          trips: prev.trips.map((t) =>
            t.id === tripId
              ? {
                  ...t,
                  expenses: [{ id: entryId, title, category, amount: amt, date: TODAY_STR, linkedTxId: sync ? txId : null }, ...t.expenses],
                }
              : t
          ),
          transactions: sync
            ? [
                {
                  id: txId,
                  type: 'expense',
                  title: `${tr.name}: ${title}`,
                  amount: amt,
                  category: 'Travel',
                  date: TODAY_STR,
                  linkedSource: { kind: 'trip', parentId: tripId, entryId },
                },
                ...prev.transactions,
              ]
            : prev.transactions,
        };
      });
      triggerPetReaction('money');
      showToast(sync ? 'Trip expense synced to Wallet! 💸' : 'Trip expense saved!');
    },
    [showToast, triggerPetReaction, updateState]
  );

  const deleteTripExpense = useCallback(
    (tripId, exId) => {
      updateState((prev) => {
        const tr = prev.trips.find((t) => t.id === tripId);
        const ex = tr?.expenses.find((e) => e.id === exId);
        return {
          ...prev,
          trips: prev.trips.map((t) =>
            t.id === tripId ? { ...t, expenses: t.expenses.filter((e) => e.id !== exId) } : t
          ),
          transactions: prev.transactions.filter(
            (tx) => tx.id !== ex?.linkedTxId && !(tx.linkedSource?.kind === 'trip' && tx.linkedSource.entryId === exId)
          ),
        };
      });
      showToast('Removed expense & synced Wallet');
    },
    [showToast, updateState]
  );

  const togglePackingItem = useCallback(
    (tripId, pkId, event) => {
      let becameDone = false;
      let allPackedNow = false;
      updateState((prev) => {
        let updatedTrip = null;
        const nextTrips = prev.trips.map((tr) => {
          if (tr.id !== tripId) return tr;
          const nextPacking = tr.packing.map((p) => {
            if (p.id !== pkId) return p;
            becameDone = !p.done;
            return { ...p, done: !p.done };
          });
          updatedTrip = { ...tr, packing: nextPacking };
          return updatedTrip;
        });
        const syncedTodos = syncPackingToTodos(prev.todos, updatedTrip);
        allPackedNow = syncedTodos.completedNow;
        return withSyncMeta({ ...prev, trips: nextTrips, todos: syncedTodos.todos }, allPackedNow ? 1 : 0);
      });
      if (allPackedNow) {
        triggerPetReaction('plan');
        spawnConfetti(event);
        showToast('All packed! Linked To-Do marked done 🎒✨');
      } else if (becameDone) {
        spawnConfetti(event);
      }
    },
    [showToast, triggerPetReaction, updateState]
  );

  const deletePackingItem = useCallback(
    (tripId, pkId) => {
      updateState((prev) => {
        let updatedTrip = null;
        const nextTrips = prev.trips.map((tr) => {
          if (tr.id !== tripId) return tr;
          updatedTrip = { ...tr, packing: tr.packing.filter((p) => p.id !== pkId) };
          return updatedTrip;
        });
        const syncedTodos = syncPackingToTodos(prev.todos, updatedTrip);
        return { ...prev, trips: nextTrips, todos: syncedTodos.todos };
      });
    },
    [updateState]
  );

  const addPackingItem = useCallback(
    (tripId, item) => {
      updateState((prev) => {
        let updatedTrip = null;
        const nextTrips = prev.trips.map((tr) => {
          if (tr.id !== tripId) return tr;
          updatedTrip = { ...tr, packing: [...tr.packing, { id: `pk_${Date.now()}`, item, done: false }] };
          return updatedTrip;
        });
        // Adding an unchecked item automatically reopens the linked packing To-Do
        const syncedTodos = syncPackingToTodos(prev.todos, updatedTrip);
        return { ...prev, trips: nextTrips, todos: syncedTodos.todos };
      });
    },
    [updateState]
  );

  // Vision Board
  const saveVisionCard = useCallback(
    (draft) => {
      const card = {
        id: draft.id || `v_${Date.now()}`,
        scope: draft.scope,
        title: draft.title.trim(),
        affirmation: draft.affirmation.trim(),
        category: draft.category,
        mediaType: draft.mediaTab,
        artId: draft.artId,
        stickerId: draft.stickerId,
        imageData: draft.imageData,
        washiColor: draft.washiColor,
        acc: draft.acc,
        status: draft.status || 'Dreaming',
        linkedSource: draft.linkedSource || null,
      };
      updateState((prev) => {
        const idx = prev.visions.findIndex((x) => x.id === card.id);
        const visions = [...prev.visions];
        if (idx >= 0) visions[idx] = card;
        else visions.unshift(card);
        return { ...prev, visions, activeTab: 'plan', planSubTab: 'vision', visionScope: card.scope };
      });
      closeModal();
      triggerPetReaction('plan');
      showToast('Pinned to Vision Board! ✨');
    },
    [closeModal, showToast, triggerPetReaction, updateState]
  );

  const cycleVisionStatus = useCallback(
    (id, event) => {
      const statuses = ['Dreaming', 'In Progress', 'Manifested ✨'];
      let manifested = false;
      updateState((prev) => {
        const nextVisions = prev.visions.map((v) => {
          if (v.id !== id) return v;
          const next = statuses[(statuses.indexOf(v.status) + 1) % statuses.length];
          if (next === 'Manifested ✨') manifested = true;
          return { ...v, status: next };
        });
        return withSyncMeta({ ...prev, visions: nextVisions }, manifested ? 1 : 0);
      });
      if (manifested) {
        triggerPetReaction('plan');
        spawnConfetti(event);
        showToast('Manifested! +1 ❤️ for your pet ✨');
      }
    },
    [showToast, triggerPetReaction, updateState]
  );

  const deleteVision = useCallback(
    (id) => updateState((prev) => ({ ...prev, visions: prev.visions.filter((x) => x.id !== id) })),
    [updateState]
  );

  // Action modal openers
  const openEventEntryModal = useCallback((evId) => {
    setActionModal({ kind: 'eventEntry', id: evId, title: '💸 Log Pot Entry' });
    setActiveModal('action');
  }, []);

  const openItineraryModal = useCallback((tripId) => {
    setActionModal({ kind: 'itinerary', id: tripId, title: '🗺️ Add Activity' });
    setActiveModal('action');
  }, []);

  const openTripExpenseModal = useCallback((tripId) => {
    setActionModal({ kind: 'tripExpense', id: tripId, title: '✈️ Log Trip Expense' });
    setActiveModal('action');
  }, []);

  const value = {
    accounts,
    activeEmail,
    state,
    updateState,
    // Onboarding
    obStep,
    setObStep,
    obAuthMode,
    setObAuthMode,
    obDraft,
    setObDraft,
    toggleObArray,
    signIn,
    signInWithGoogle,
    sendPasswordReset,
    updatePassword,
    finishOnboarding,
    replayOnboarding,
    signOut,
    exportUserData,
    deleteUserAccount,
    // UI
    toastMsg,
    showToast,
    activeModal,
    openModal,
    closeModal,
    qaMode,
    setQaMode,
    openQuickAdd,
    selectedMood,
    setSelectedMood,
    actionModal,
    openEventEntryModal,
    openItineraryModal,
    openTripExpenseModal,
    syncPulseKey,
    // Pet & AI
    petQuip,
    petCheerKey,
    triggerPetReaction,
    isGeneratingAI,
    generatePetDailyNote,
    // Global actions
    switchTab,
    cycleCurrency,
    // Habits & Todos
    toggleHabit,
    deleteHabit,
    addHabit,
    toggleTodo,
    deleteTodo,
    clearCompletedTodos,
    addTodo,
    // Money
    addTransaction,
    deleteTransaction,
    addEventGoal,
    deleteEventGoal,
    addEventEntry,
    deleteEventEntry,
    // Trips
    addTrip,
    openTripDetail,
    deleteTrip,
    addItineraryStop,
    deleteItineraryStop,
    addTripExpense,
    deleteTripExpense,
    togglePackingItem,
    deletePackingItem,
    addPackingItem,
    // Vision
    visionDraft,
    setVisionDraft,
    openVisionEditor,
    saveVisionCard,
    cycleVisionStatus,
    deleteVision,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
