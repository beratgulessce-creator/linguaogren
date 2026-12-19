const STORAGE_KEY = 'lingua_platform_state_v1';

const DEFAULT_STATE = {
  userName: 'Öğrenci',
  activeLang: 'en',
  dailyGoal: 10,
  streak: 0,
  lastActiveDate: null,
  dailyLearnedCount: 0,
  learnedByLang: {
    en: [],
    de: [],
    fr: [],
    es: []
  },
  recentWords: [],
  reviewQueue: [],
  wrongWords: []
};

function getTodayDateString() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

function getYesterdayDateString() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return structuredClone(DEFAULT_STATE);
    }
    const parsed = JSON.parse(raw);
    const merged = {
      ...structuredClone(DEFAULT_STATE),
      ...parsed,
      learnedByLang: {
        ...structuredClone(DEFAULT_STATE.learnedByLang),
        ...(parsed.learnedByLang || {})
      }
    };

    const today = getTodayDateString();
    const yesterday = getYesterdayDateString();

    if (merged.lastActiveDate && merged.lastActiveDate !== today) {
      merged.dailyLearnedCount = 0;
      if (merged.lastActiveDate !== yesterday) {
        merged.streak = 0;
      }
    }

    return merged;
  } catch (err) {
    console.error('State okuma hatası:', err);
    return structuredClone(DEFAULT_STATE);
  }
}

function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.error('State kayıt hatası:', err);
  }
}

function registerStudyActivity(state) {
  const today = getTodayDateString();
  const yesterday = getYesterdayDateString();

  if (state.lastActiveDate !== today) {
    if (state.lastActiveDate === yesterday) {
      state.streak += 1;
    } else if (state.streak === 0) {
      state.streak = 1;
    }
    state.lastActiveDate = today;
  }
}

window.LinguaState = {
  loadState,
  saveState,
  registerStudyActivity,
  DEFAULT_STATE
};