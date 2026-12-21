import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { CURRENCIES, TODAY_STR, TODAY_WEEK_IDX } from '../data/constants';
import { NEWS_LIBRARY } from '../data/news';
import {
  createDefaultAccountData,
  getActiveEmail,
  loadAccounts,
  saveAccounts,
  setActiveEmail as persistActiveEmail,
} from '../services/storage';
import { generatePetDailyNoteText } from '../services/gemini';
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
  focus: 'Shipping Projects',
  mantra: 'Small joyful steps build big magic ✨',
  modules: [
    'Short News Briefs',
    'Habit Tracker',
    'To-Do List',
    'Money & Budgets',
    'Trip Planner',
    'Vision Board',
    'Daily AI Pet Notes',
  ],
  newsLength: '30',
  myFields: ['AI & Tech', 'Design', 'Finance', 'Productivity'],
  currency: '₹',
  monthlyBudget: '35000',
  starterHabits: ['Drink 2L Water', 'Read 3 Briefs', '20m Walk'],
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
    return em && accs[em] ? accs[em] : null;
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
  const [shuffledNewsOrder, setShuffledNewsOrder] = useState(() => NEWS_LIBRARY.map((n) => n.id));
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [petQuip, setPetQuip] = useState('');
  const [petCheerKey, setPetCheerKey] = useState(0);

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
    toastTimerRef.current = setTimeout(() => setToastMsg(''), 2000);
  }, []);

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
        const next = typeof updater === 'function' ? updater(prev) : updater;
        const email = emailOverride || activeEmail;
        if (next && email) {
          setAccounts((prevAccs) => {
            const updated = { ...prevAccs, [email]: next };
            saveAccounts(updated, showToast);
            return updated;
          });
        }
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

  const triggerPetReaction = useCallback(
    (type = 'idle') => {
      setState((current) => {
        if (current) setPetQuip(getPetQuip(current, type));
        return current;
      });
      setPetCheerKey((k) => k + 1);
    },
    []
  );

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
    (rawEmail, rawPin) => {
      const email = rawEmail.trim().toLowerCase();
      const pin = rawPin.trim();
      const acc = accounts[email];
      if (!acc || acc.pin !== pin) {
        showToast('Account not found or wrong PIN! Try Sign Up or Demo.');
        return false;
      }
      setActiveEmailState(email);
      persistActiveEmail(email);
      setState(acc);
      applyTheme(acc.theme);
      setPetQuip(getPetQuip(acc, 'idle'));
      showToast(`Welcome back, ${acc.profile.name}! ✨`);
      return true;
    },
    [accounts, applyTheme, showToast]
  );

  const quickDemoLogin = useCallback(() => {
    const demoEmail = 'demo@doodledaily.app';
    let demoAcc = accounts[demoEmail];
    if (!demoAcc) {
      demoAcc = createDefaultAccountData({ name: 'Alex', email: demoEmail, pin: '1234', onboarded: true });
      const nextAccs = { ...accounts, [demoEmail]: demoAcc };
      setAccounts(nextAccs);
      saveAccounts(nextAccs, showToast);
    }
    setActiveEmailState(demoEmail);
    persistActiveEmail(demoEmail);
    setState(demoAcc);
    applyTheme(demoAcc.theme);
    setPetQuip(getPetQuip(demoAcc, 'idle'));
    spawnConfetti();
    showToast('Entered Demo World! 🌼');
  }, [accounts, applyTheme, showToast]);

  const toggleObArray = useCallback((key, val) => {
    setObDraft((prev) => ({
      ...prev,
      [key]: prev[key].includes(val) ? prev[key].filter((x) => x !== val) : [...prev[key], val],
    }));
  }, []);

  const finishOnboarding = useCallback(
    (event) => {
      const email = obDraft.email || `user_${Date.now()}@doodle.app`;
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
        pin: obDraft.pin || '1234',
        onboarded: true,
        role: obDraft.role,
        rhythm: obDraft.rhythm,
        focus: obDraft.focus,
        mantra: obDraft.mantra,
        petSpecies: obDraft.petSpecies,
        petName: obDraft.petName || 'Pip',
        petAccessory: obDraft.petAccessory,
        petPersonality: obDraft.petPersonality,
        theme: theme || 'cream',
        modules: obDraft.modules,
        newsLength: obDraft.newsLength,
        myFields: obDraft.myFields,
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
          washiColor: '#FFD84D',
          acc: 't-a2',
          status: 'Dreaming',
        });
      }

      if (obDraft.firstGoalTitle.trim()) {
        const b = Number(obDraft.firstGoalBudget) || 15000;
        if (obDraft.firstGoalType === 'trip') {
          const tid = `trip_ob_${Date.now()}`;
          newAcc.trips.unshift({
            id: tid,
            name: obDraft.firstGoalTitle.trim(),
            destination: obDraft.firstGoalTitle.trim(),
            startDate: '2027-03-10',
            emoji: '✈️',
            acc: 't-a4',
            budget: b,
            itinerary: [{ id: 'it_ob', day: 'Day 1', time: '10:00 AM', activity: 'Arrive & explore local neighborhood!' }],
            expenses: [],
            packing: [{ id: 'pk_ob', item: 'Passport / ID & Charger', done: false }],
          });
          newAcc.selectedTripId = tid;
        } else {
          newAcc.eventGoals.unshift({
            id: `ev_ob_${Date.now()}`,
            name: obDraft.firstGoalTitle.trim(),
            type: 'Buy an Item',
            emoji: '🎁',
            acc: 't-a1',
            target: b,
            entries: [],
          });
        }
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
      pin: state.pin,
      petSpecies: state.pet.species,
      petName: state.pet.name,
      petAccessory: state.pet.accessory,
      petPersonality: state.pet.personality,
    }));
    updateState({ onboarded: false });
  }, [closeModal, state, updateState]);

  const signOut = useCallback(() => {
    closeModal();
    persistActiveEmail(null);
    setActiveEmailState(null);
    setState(null);
    setObStep(1);
    setObAuthMode('signin');
  }, [closeModal]);

  // Global navigation & settings
  const switchTab = useCallback((id) => updateState({ activeTab: id }), [updateState]);

  const cycleCurrency = useCallback(() => {
    updateState((prev) => {
      const next = CURRENCIES[(CURRENCIES.indexOf(prev.currency) + 1) % CURRENCIES.length];
      showToast(`Currency: ${next}`);
      return { ...prev, currency: next };
    });
  }, [showToast, updateState]);

  // AI Daily Note
  const generatePetDailyNote = useCallback(
    async (stateOverride = null) => {
      const targetState = stateOverride || state;
      if (isGeneratingAI || !targetState) return;
      setIsGeneratingAI(true);
      const text = await generatePetDailyNoteText(targetState);
      const newNote = {
        id: `dn_${Date.now()}`,
        date: TODAY_STR,
        moodEmoji: targetState.yesterdayCheckin.moodEmoji,
        text,
      };
      updateState((prev) => {
        const nextNotes = [...prev.dailyNotes];
        const idx = nextNotes.findIndex((n) => n.date === TODAY_STR);
        if (idx >= 0) nextNotes[idx] = newNote;
        else nextNotes.unshift(newNote);
        return { ...prev, dailyNotes: nextNotes };
      });
      setIsGeneratingAI(false);
      showToast(`${targetState.pet.name} wrote your daily note! ✨`);
    },
    [isGeneratingAI, showToast, state, updateState]
  );

  // Briefs actions
  const toggleSaveBrief = useCallback(
    (id) => {
      updateState((prev) => ({
        ...prev,
        savedBriefs: prev.savedBriefs.includes(id)
          ? prev.savedBriefs.filter((x) => x !== id)
          : [...prev.savedBriefs, id],
      }));
      showToast('Updated Saved Briefs 🔖');
    },
    [showToast, updateState]
  );

  const toggleReadBrief = useCallback(
    (id, event) => {
      let markedRead = false;
      updateState((prev) => {
        const exists = prev.readBriefsToday.ids.includes(id);
        markedRead = !exists;
        return {
          ...prev,
          readBriefsToday: {
            ...prev.readBriefsToday,
            ids: exists
              ? prev.readBriefsToday.ids.filter((x) => x !== id)
              : [...prev.readBriefsToday.ids, id],
          },
        };
      });
      if (markedRead) {
        triggerPetReaction('news');
        spawnConfetti(event);
      }
    },
    [triggerPetReaction, updateState]
  );

  const shuffleBriefs = useCallback(() => {
    setShuffledNewsOrder((prev) => {
      const next = [...prev];
      for (let i = next.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [next[i], next[j]] = [next[j], next[i]];
      }
      return next;
    });
    showToast('Feed shuffled! 🔀');
  }, [showToast]);

  const toggleMyField = useCallback(
    (id) => {
      updateState((prev) => ({
        ...prev,
        myFields: prev.myFields.includes(id)
          ? prev.myFields.filter((x) => x !== id)
          : [...prev.myFields, id],
      }));
    },
    [updateState]
  );

  // Habits & Todos
  const toggleHabit = useCallback(
    (id, event) => {
      let completed = false;
      updateState((prev) => ({
        ...prev,
        habits: prev.habits.map((h) => {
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
          };
        }),
      }));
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
      updateState((prev) => ({
        ...prev,
        todos: prev.todos.map((t) => {
          if (t.id !== id) return t;
          becameDone = !t.done;
          return { ...t, done: !t.done };
        }),
      }));
      if (becameDone) {
        triggerPetReaction('todo');
        spawnConfetti(event);
      }
    },
    [triggerPetReaction, updateState]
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
      updateState((prev) => ({
        ...prev,
        habits: [
          {
            id: `h_${Date.now()}`,
            name,
            target: target || 'Daily',
            emoji: '⚡',
            acc: 't-a3',
            streak: 0,
            completedToday: false,
            weekHistory: [false, false, false, false, false, false, false],
          },
          ...prev.habits,
        ],
      }));
    },
    [updateState]
  );

  // Money & Pots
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
    (id) => updateState((prev) => ({ ...prev, transactions: prev.transactions.filter((x) => x.id !== id) })),
    [updateState]
  );

  const addEventGoal = useCallback(
    ({ name, type, target }) => {
      updateState((prev) => ({
        ...prev,
        activeTab: 'money',
        moneySubTab: 'events',
        eventGoals: [
          {
            id: `ev_${Date.now()}`,
            name,
            type,
            target: Number(target),
            emoji: '🎁',
            acc: 't-a1',
            entries: [],
          },
          ...prev.eventGoals,
        ],
      }));
    },
    [updateState]
  );

  const deleteEventGoal = useCallback(
    (id) => updateState((prev) => ({ ...prev, eventGoals: prev.eventGoals.filter((x) => x.id !== id) })),
    [updateState]
  );

  const addEventEntry = useCallback(
    (evId, { title, amount, sync }) => {
      updateState((prev) => {
        const ev = prev.eventGoals.find((x) => x.id === evId);
        if (!ev) return prev;
        const amt = Number(amount);
        return {
          ...prev,
          eventGoals: prev.eventGoals.map((x) =>
            x.id === evId
              ? { ...x, entries: [{ id: `ee_${Date.now()}`, title, amount: amt, date: TODAY_STR }, ...x.entries] }
              : x
          ),
          transactions: sync
            ? [
                {
                  id: `tx_${Date.now()}`,
                  type: 'expense',
                  title: `${ev.name}: ${title}`,
                  amount: amt,
                  category: 'Events',
                  date: TODAY_STR,
                },
                ...prev.transactions,
              ]
            : prev.transactions,
        };
      });
      triggerPetReaction('money');
      showToast('Saved! 💸');
    },
    [showToast, triggerPetReaction, updateState]
  );

  // Trips
  const addTrip = useCallback(
    ({ name, destination, startDate, budget }) => {
      const id = `trip_${Date.now()}`;
      updateState((prev) => ({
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
      }));
      triggerPetReaction('plan');
    },
    [triggerPetReaction, updateState]
  );

  const openTripDetail = useCallback(
    (tripId, sub = 'itinerary') => {
      updateState({ activeTab: 'plan', planSubTab: 'trips', selectedTripId: tripId, tripDetailSubTab: sub });
    },
    [updateState]
  );

  const deleteTrip = useCallback(
    (id) =>
      updateState((prev) => {
        const remaining = prev.trips.filter((t) => t.id !== id);
        return { ...prev, trips: remaining, selectedTripId: remaining[0]?.id || null };
      }),
    [updateState]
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
    (tripId, { title, amount, category, sync }) => {
      updateState((prev) => {
        const tr = prev.trips.find((t) => t.id === tripId);
        if (!tr) return prev;
        const amt = Number(amount);
        return {
          ...prev,
          trips: prev.trips.map((t) =>
            t.id === tripId
              ? {
                  ...t,
                  expenses: [{ id: `te_${Date.now()}`, title, category, amount: amt, date: TODAY_STR }, ...t.expenses],
                }
              : t
          ),
          transactions: sync
            ? [
                {
                  id: `tx_${Date.now()}`,
                  type: 'expense',
                  title: `${tr.name}: ${title}`,
                  amount: amt,
                  category: 'Travel',
                  date: TODAY_STR,
                },
                ...prev.transactions,
              ]
            : prev.transactions,
        };
      });
      triggerPetReaction('money');
    },
    [triggerPetReaction, updateState]
  );

  const deleteTripExpense = useCallback(
    (tripId, exId) => {
      updateState((prev) => ({
        ...prev,
        trips: prev.trips.map((tr) =>
          tr.id === tripId ? { ...tr, expenses: tr.expenses.filter((e) => e.id !== exId) } : tr
        ),
      }));
    },
    [updateState]
  );

  const togglePackingItem = useCallback(
    (tripId, pkId, event) => {
      let becameDone = false;
      updateState((prev) => ({
        ...prev,
        trips: prev.trips.map((tr) =>
          tr.id === tripId
            ? {
                ...tr,
                packing: tr.packing.map((p) => {
                  if (p.id !== pkId) return p;
                  becameDone = !p.done;
                  return { ...p, done: !p.done };
                }),
              }
            : tr
        ),
      }));
      if (becameDone) spawnConfetti(event);
    },
    [updateState]
  );

  const deletePackingItem = useCallback(
    (tripId, pkId) => {
      updateState((prev) => ({
        ...prev,
        trips: prev.trips.map((tr) =>
          tr.id === tripId ? { ...tr, packing: tr.packing.filter((p) => p.id !== pkId) } : tr
        ),
      }));
    },
    [updateState]
  );

  const addPackingItem = useCallback(
    (tripId, item) => {
      updateState((prev) => ({
        ...prev,
        trips: prev.trips.map((tr) =>
          tr.id === tripId
            ? { ...tr, packing: [...tr.packing, { id: `pk_${Date.now()}`, item, done: false }] }
            : tr
        ),
      }));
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
      updateState((prev) => ({
        ...prev,
        visions: prev.visions.map((v) => {
          if (v.id !== id) return v;
          const next = statuses[(statuses.indexOf(v.status) + 1) % statuses.length];
          if (next === 'Manifested ✨') manifested = true;
          return { ...v, status: next };
        }),
      }));
      if (manifested) {
        triggerPetReaction('plan');
        spawnConfetti(event);
        showToast('Manifested! ✨🎉');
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
    quickDemoLogin,
    finishOnboarding,
    replayOnboarding,
    signOut,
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
    // Pet & AI
    petQuip,
    petCheerKey,
    triggerPetReaction,
    isGeneratingAI,
    generatePetDailyNote,
    // Global actions
    switchTab,
    cycleCurrency,
    // News
    shuffledNewsOrder,
    shuffleBriefs,
    toggleSaveBrief,
    toggleReadBrief,
    toggleMyField,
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
