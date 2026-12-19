const VIEW_META = {
  dashboard: {
    title: 'Hoş Geldin',
    subtitle: 'Günlük hedefine odaklan ve kelimeleri kalıcı hafızana taşı.'
  },
  languages: {
    title: 'Dil Seçimi',
    subtitle: 'İngilizce, Almanca, Fransızca veya İspanyolca havuzuna geç.'
  },
  library: {
    title: 'Kelime Öğrenme Havuzu',
    subtitle: 'Kategorilere göre filtrele, ara ve tek tek veya toplu çalış.'
  },
  flashcards: {
    title: 'Akıllı Kelime Kartları',
    subtitle: 'Kartı çevir, telaffuzu dinle ve aralıklı tekrar ile pekiştir.'
  },
  quiz: {
    title: 'Test ve Quiz Merkezi',
    subtitle: '7 farklı soru tipiyle bilgini ölç ve eksiklerini yakala.'
  },
  review: {
    title: 'Tekrar Merkezi',
    subtitle: 'Zorlandığın ve tekrar zamanı gelen kelimelere odaklan.'
  },
  stats: {
    title: 'İstatistikler ve Gelişim',
    subtitle: 'Gerçek çalışma verilerinle haftalık ilerlemeni incele.'
  },
  settings: {
    title: 'Profil ve Ayarlar',
    subtitle: 'Günlük kelime hedefini ayarla veya verilerini yönet.'
  }
};

const LANG_LABELS = {
  en: 'İngilizce',
  de: 'Almanca',
  fr: 'Fransızca',
  es: 'İspanyolca'
};

let appState = window.LinguaState.loadState();
let selectedWordIds = new Set();
window.LINGUA_SELECTED_IDS = [];

function switchView(viewName) {
  if (!VIEW_META[viewName]) return;

  document.querySelectorAll('.view').forEach((sec) => {
    sec.classList.toggle('active', sec.id === `view-${viewName}`);
  });

  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.view === viewName);
  });

  const meta = VIEW_META[viewName];
  document.getElementById('pageTitle').textContent =
    viewName === 'dashboard' ? `Hoş Geldin, ${appState.userName}` : meta.title;
  document.getElementById('pageSubtitle').textContent = meta.subtitle;

  closeMobileSidebar();
  renderAll();
}

function openMobileSidebar() {
  document.getElementById('sidebar').classList.add('open');
  document.getElementById('sidebarBackdrop').classList.add('visible');
  document.getElementById('sidebarBackdrop').hidden = false;
  document.getElementById('menuToggleBtn').setAttribute('aria-expanded', 'true');
}

function closeMobileSidebar() {
  document.getElementById('sidebar').classList.remove('open');
  document.getElementById('sidebarBackdrop').classList.remove('visible');
  document.getElementById('sidebarBackdrop').hidden = true;
  document.getElementById('menuToggleBtn').setAttribute('aria-expanded', 'false');
}

function populateCategoryFilter() {
  const select = document.getElementById('categoryFilterSelect');
  if (!select) return;
  const current = select.value;
  const categories = window.LINGUA_CATEGORIES || {};
  select.innerHTML = '<option value="all">Tüm Kategoriler</option>';
  Object.entries(categories).forEach(([key, label]) => {
    const opt = document.createElement('option');
    opt.value = key;
    opt.textContent = label;
    select.appendChild(opt);
  });
  if ([...select.options].some((o) => o.value === current)) {
    select.value = current;
  }
}

function renderLanguagesView() {
  const grid = document.getElementById('languageCardsGrid');
  if (!grid) return;

  const allWords = window.getAllLinguaWords ? window.getAllLinguaWords() : [];
  const langs = [
    { code: 'en', name: 'İngilizce', desc: 'Günlük iletişim, iş ve küresel kullanım için 500 kelime.' },
    { code: 'de', name: 'Almanca', desc: 'Temel yapı ve günlük konuşmalar için 500 kelime.' },
    { code: 'fr', name: 'Fransızca', desc: 'Sık kullanılan ifadeler ve pratik diyaloglar için 500 kelime.' },
    { code: 'es', name: 'İspanyolca', desc: 'Günlük yaşam ve seyahat odaklı 500 kelime.' }
  ];

  grid.innerHTML = langs
    .map((l) => {
      const poolCount = allWords.filter((w) => w.lang === l.code).length;
      const learnedCount = (appState.learnedByLang[l.code] || []).length;
      const pct = poolCount > 0 ? Math.round((learnedCount / poolCount) * 100) : 0;
      const isActive = appState.activeLang === l.code;

      return `
        <article class="card lang-card">
          <div class="lang-card-top">
            <h3>${l.name}</h3>
            <span class="kpi-tag ${isActive ? 'sage' : ''}">${isActive ? 'Aktif Dil' : `${pct}% Tamamlandı`}</span>
          </div>
          <p class="muted-text">${l.desc}</p>
          <div class="progress-track">
            <div class="progress-fill" style="width: ${pct}%"></div>
          </div>
          <small class="kpi-sub">${learnedCount} / ${poolCount} kelime öğrenildi</small>
          <div class="action-buttons">
            <button class="btn btn-primary" data-select-lang="${l.code}">${l.name} ile Devam Et</button>
          </div>
        </article>
      `;
    })
    .join('');

  grid.querySelectorAll('[data-select-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      appState.activeLang = btn.dataset.selectLang;
      window.LINGUA_SELECTED_IDS = [];
      window.LinguaState.saveState(appState);
      switchView('library');
    });
  });
}

function toggleWordLearned(wordId) {
  const lang = appState.activeLang;
  const allWords = window.getAllLinguaWords ? window.getAllLinguaWords() : [];
  const wordObj = allWords.find((w) => w.id === wordId);
  if (!wordObj) return;

  const list = appState.learnedByLang[lang] || [];
  const existsIdx = list.indexOf(wordId);

  if (existsIdx === -1) {
    list.push(wordId);
    appState.learnedByLang[lang] = list;
    appState.dailyLearnedCount = (Number(appState.dailyLearnedCount) || 0) + 1;
    window.LinguaState.registerStudyActivity(appState);

    appState.recentWords = [
      { id: wordObj.id, lang: wordObj.lang, word: wordObj.word, meaning: wordObj.meaning },
      ...(appState.recentWords || []).filter((r) => r.id !== wordObj.id)
    ].slice(0, 15);
  } else {
    list.splice(existsIdx, 1);
    appState.learnedByLang[lang] = list;
    appState.dailyLearnedCount = Math.max((Number(appState.dailyLearnedCount) || 0) - 1, 0);
  }

  window.LinguaState.saveState(appState);
  renderAll();
}

function getFilteredWords() {
  const allWords = window.getAllLinguaWords ? window.getAllLinguaWords() : [];
  const langWords = allWords.filter((w) => w.lang === appState.activeLang);
  const learnedSet = new Set(appState.learnedByLang[appState.activeLang] || []);

  const query = (document.getElementById('wordSearchInput')?.value || '').trim().toLowerCase();
  const category = document.getElementById('categoryFilterSelect')?.value || 'all';
  const status = document.getElementById('statusFilterSelect')?.value || 'all';

  return langWords.filter((w) => {
    if (category !== 'all' && w.category !== category) return false;
    const isLearned = learnedSet.has(w.id);
    if (status === 'learned' && !isLearned) return false;
    if (status === 'unlearned' && isLearned) return false;
    if (query) {
      const hay = `${w.word} ${w.meaning} ${w.secondaryMeaning || ''} ${w.example} ${w.exampleTr}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });
}

function renderLibraryView() {
  const container = document.getElementById('wordListContainer');
  const metaBar = document.getElementById('libraryMetaBar');
  if (!container || !metaBar) return;

  populateCategoryFilter();
  const filtered = getFilteredWords();
  const learnedSet = new Set(appState.learnedByLang[appState.activeLang] || []);
  const categories = window.LINGUA_CATEGORIES || {};

  metaBar.textContent = `${LANG_LABELS[appState.activeLang]}: ${filtered.length} kelime listeleniyor (${selectedWordIds.size} seçili)`;

  if (filtered.length === 0) {
    container.innerHTML = '<div class="card empty-state">Filtre kriterlerine uygun kelime bulunamadı.</div>';
    return;
  }

  container.innerHTML = filtered
    .map((w, idx) => {
      const isLearned = learnedSet.has(w.id);
      const isChecked = selectedWordIds.has(w.id);
      return `
        <article class="word-item-card">
          <div class="word-item-header">
            <div class="word-title-group">
              <span class="word-index">#${idx + 1}</span>
              <strong class="word-main">${w.word}</strong>
              <span class="word-phonetic">${w.phonetic}</span>
            </div>
            <div class="word-badges">
              <span class="chip">${categories[w.category] || w.category}</span>
              <span class="chip">${w.type} · ${w.level}</span>
              <span class="chip ${isLearned ? 'learned' : ''}">${isLearned ? 'Öğrenildi' : 'Yeni'}</span>
            </div>
          </div>

          <div class="word-meaning-row">
            <strong>Anlamı:</strong> ${w.meaning}
            ${w.secondaryMeaning ? `<span class="muted-text"> (${w.secondaryMeaning})</span>` : ''}
          </div>

          <div class="word-example-box">
            <div>${w.example}</div>
            <small>${w.exampleTr}</small>
          </div>

          <p class="word-mnemonic"><strong>Hafıza İpucu:</strong> ${w.mnemonic}</p>

          <div class="word-item-footer">
            <label class="check-label">
              <input type="checkbox" class="word-select-cb" data-word-id="${w.id}" ${isChecked ? 'checked' : ''} />
              <span>Toplu çalışma için seç</span>
            </label>
            <button class="btn ${isLearned ? 'btn-ghost' : 'btn-primary'}" data-toggle-learned="${w.id}">
              ${isLearned ? 'Öğrenilmedi Yap' : 'Öğrenildi İşaretle'}
            </button>
          </div>
        </article>
      `;
    })
    .join('');

  container.querySelectorAll('.word-select-cb').forEach((cb) => {
    cb.addEventListener('change', () => {
      if (cb.checked) selectedWordIds.add(cb.dataset.wordId);
      else selectedWordIds.delete(cb.dataset.wordId);
      metaBar.textContent = `${LANG_LABELS[appState.activeLang]}: ${filtered.length} kelime listeleniyor (${selectedWordIds.size} seçili)`;
    });
  });

  container.querySelectorAll('[data-toggle-learned]').forEach((btn) => {
    btn.addEventListener('click', () => toggleWordLearned(btn.dataset.toggleLearned));
  });
}

function renderDashboard() {
  const lang = appState.activeLang;
  const allLangWords = (window.getAllLinguaWords ? window.getAllLinguaWords() : []).filter((w) => w.lang === lang);
  const totalPool = allLangWords.length || 500;
  const learnedIds = appState.learnedByLang[lang] || [];
  const learnedCount = learnedIds.length;
  const remainingCount = Math.max(totalPool - learnedCount, 0);

  const goal = Number(appState.dailyGoal) || 10;
  const dailyDone = Number(appState.dailyLearnedCount) || 0;
  const percent = Math.min(Math.round((dailyDone / goal) * 100), 100);

  document.getElementById('dashDailyProgressText').textContent = `${dailyDone} / ${goal}`;
  document.getElementById('dashDailyPercent').textContent = `${percent}%`;
  document.getElementById('dashDailyBar').style.width = `${percent}%`;
  document.getElementById('dashGoalNote').textContent =
    `Günlük hedef: ${goal} kelime (${LANG_LABELS[lang]})`;

  document.getElementById('dashTotalLearned').textContent = String(learnedCount);
  document.getElementById('dashRemainingNote').textContent =
    `Öğrenilmesi gereken: ${remainingCount} kelime`;

  document.getElementById('dashStreak').textContent = `${appState.streak} Gün`;
  document.getElementById('sidebarStreak').textContent = `${appState.streak} Gün`;

  const dueCount = appState.reviewQueue.length;
  document.getElementById('dashDueCount').textContent = String(dueCount);
  document.getElementById('sidebarReviewCount').textContent = String(dueCount);

  const dueListEl = document.getElementById('dashDueList');
  if (dueCount === 0) {
    dueListEl.innerHTML = '<li class="empty-state">Şu an tekrar bekleyen kelime yok.</li>';
  } else {
    dueListEl.innerHTML = appState.reviewQueue
      .slice(0, 4)
      .map((item) => `<li><strong>${item.word}</strong><span>${item.meaning}</span></li>`)
      .join('');
  }

  const recentListEl = document.getElementById('dashRecentList');
  const recentForLang = appState.recentWords.filter((w) => w.lang === lang).slice(0, 4);
  if (recentForLang.length === 0) {
    recentListEl.innerHTML =
      '<li class="empty-state">Henüz öğrenilmiş kelime yok. Kartlarla çalışmaya başla.</li>';
  } else {
    recentListEl.innerHTML = recentForLang
      .map((item) => `<li><strong>${item.word}</strong><span>${item.meaning}</span></li>`)
      .join('');
  }
}

function renderSettingsForm() {
  document.getElementById('dailyGoalSelect').value = String(appState.dailyGoal);
  document.getElementById('userNameInput').value = appState.userName;
}

function renderAll() {
  document.getElementById('globalLangSelect').value = appState.activeLang;
  document.getElementById('mobileLangBadge').textContent = appState.activeLang.toUpperCase();
  renderDashboard();
  renderSettingsForm();
  renderLanguagesView();
  renderLibraryView();
  window.LinguaModules?.renderFlashcardsView();
  window.LinguaModules?.renderQuizView();
  window.LinguaModules?.renderReviewView();
  window.LinguaStats?.renderStatsView();
}

function bindEvents() {
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.view));
  });

  document.querySelectorAll('[data-goto]').forEach((btn) => {
    btn.addEventListener('click', () => switchView(btn.dataset.goto));
  });

  document.getElementById('menuToggleBtn').addEventListener('click', openMobileSidebar);
  document.getElementById('closeSidebarBtn').addEventListener('click', closeMobileSidebar);
  document.getElementById('sidebarBackdrop').addEventListener('click', closeMobileSidebar);

  document.getElementById('globalLangSelect').addEventListener('change', (e) => {
    appState.activeLang = e.target.value;
    window.LINGUA_SELECTED_IDS = [];
    window.LinguaState.saveState(appState);
    renderAll();
  });

  document.getElementById('wordSearchInput')?.addEventListener('input', renderLibraryView);
  document.getElementById('categoryFilterSelect')?.addEventListener('change', renderLibraryView);
  document.getElementById('statusFilterSelect')?.addEventListener('change', renderLibraryView);

  document.getElementById('selectFilteredBtn')?.addEventListener('click', () => {
    const filtered = getFilteredWords();
    filtered.forEach((w) => selectedWordIds.add(w.id));
    renderLibraryView();
  });

  document.getElementById('markSelectedLearnedBtn')?.addEventListener('click', () => {
    selectedWordIds.forEach((id) => {
      if (!(appState.learnedByLang[appState.activeLang] || []).includes(id)) {
        toggleWordLearned(id);
      }
    });
    selectedWordIds.clear();
    renderLibraryView();
  });

  document.getElementById('studySelectedFlashcardsBtn')?.addEventListener('click', () => {
    window.LINGUA_SELECTED_IDS = [...selectedWordIds];
    window.LinguaModules?.initFlashcardsDeck();
    switchView('flashcards');
  });

  document.getElementById('saveSettingsBtn').addEventListener('click', () => {
    const goalVal = Number(document.getElementById('dailyGoalSelect').value);
    const nameVal = document.getElementById('userNameInput').value.trim() || 'Öğrenci';
    appState.dailyGoal = goalVal;
    appState.userName = nameVal;
    window.LinguaState.saveState(appState);
    document.getElementById('settingsFeedback').textContent = 'Ayarlar kaydedildi.';
    renderAll();
  });

  document.getElementById('resetProgressBtn').addEventListener('click', () => {
    appState = structuredClone(window.LinguaState.DEFAULT_STATE);
    selectedWordIds.clear();
    window.LINGUA_SELECTED_IDS = [];
    window.LinguaState.saveState(appState);
    document.getElementById('settingsFeedback').textContent = 'Tüm ilerleme verileri sıfırlandı.';
    renderAll();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  bindEvents();
  renderAll();
});