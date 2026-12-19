(function () {
  let fcDeck = [];
  let fcIndex = 0;
  let fcFlipped = false;

  let quizState = {
    mode: 'en_to_tr',
    questions: [],
    currentIdx: 0,
    correctCount: 0,
    wrongCount: 0,
    learnedInQuiz: [],
    wrongInQuiz: [],
    answered: false
  };

  function getActivePool() {
    const all = window.getAllLinguaWords ? window.getAllLinguaWords() : [];
    const langWords = all.filter((w) => w.lang === appState.activeLang);
    if (window.LINGUA_SELECTED_IDS && window.LINGUA_SELECTED_IDS.length > 0) {
      const picked = langWords.filter((w) => window.LINGUA_SELECTED_IDS.includes(w.id));
      if (picked.length > 0) return picked;
    }
    return langWords;
  }

  function initFlashcardsDeck() {
    fcDeck = getActivePool().slice(0, 25);
    fcIndex = 0;
    fcFlipped = false;
    renderFlashcardsView();
  }

  function renderFlashcardsView() {
    const stage = document.getElementById('flashcardStage');
    if (!stage) return;

    if (!fcDeck.length) {
      fcDeck = getActivePool().slice(0, 25);
    }

    if (!fcDeck.length) {
      stage.innerHTML = '<p class="muted-text">Çalışılacak kelime bulunamadı.</p>';
      return;
    }

    const card = fcDeck[fcIndex % fcDeck.length];
    const isLearned = (appState.learnedByLang[appState.activeLang] || []).includes(card.id);

    stage.innerHTML = `
      <div class="fc-topbar">
        <span>Kart ${(fcIndex % fcDeck.length) + 1} / ${fcDeck.length}</span>
        <span class="chip">${card.type} · ${card.level}</span>
        <span class="chip ${isLearned ? 'learned' : ''}">${isLearned ? 'Öğrenildi' : 'Yeni'}</span>
      </div>

      <div class="fc-box" id="fcSurface">
        <div class="fc-front">
          <div class="fc-word">${card.word}</div>
          <div class="word-phonetic">${card.phonetic}</div>
          <div class="action-buttons" style="justify-content:center; margin-top:14px;">
            <button type="button" class="btn btn-ghost" id="fcSpeakBtn">🔊 Sesli Dinle</button>
            <button type="button" class="btn btn-primary" id="fcFlipBtn">${fcFlipped ? 'Ön Yüzü Göster' : 'Anlamını Göster'}</button>
          </div>
          <p id="fcSpeechNote" class="feedback-msg" style="margin-top:8px;"></p>
        </div>

        ${
          fcFlipped
            ? `
          <div class="fc-back" style="margin-top:18px; padding-top:16px; border-top:1px solid var(--border-subtle);">
            <div><strong>Türkçe Karşılığı:</strong> ${card.meaning}</div>
            ${card.secondaryMeaning ? `<div class="muted-text">Ek anlam: ${card.secondaryMeaning}</div>` : ''}
            <div class="word-example-box" style="margin-top:12px;">
              <div>${card.example}</div>
              <small>${card.exampleTr}</small>
            </div>
            <p class="word-mnemonic" style="margin-top:10px;"><strong>Hafıza İpucu:</strong> ${card.mnemonic}</p>

            <div class="fc-rating-row" style="margin-top:14px;">
              <button type="button" class="btn btn-danger" data-rate="hard">Zor (10 dk sonra)</button>
              <button type="button" class="btn btn-ghost" data-rate="medium">Orta (1 gün sonra)</button>
              <button type="button" class="btn btn-primary" data-rate="easy">Kolay (Öğrenildi & 3 gün)</button>
            </div>
          </div>
        `
            : ''
        }
      </div>

      <div class="fc-nav-row" style="margin-top:14px;">
        <button type="button" class="btn btn-ghost" id="fcPrevBtn">← Önceki</button>
        <button type="button" class="btn btn-ghost" id="fcShuffleBtn">Karıştır</button>
        <button type="button" class="btn btn-ghost" id="fcNextBtn">Sonraki →</button>
      </div>
    `;

    document.getElementById('fcSpeakBtn')?.addEventListener('click', () => {
      window.LinguaSRS.speakWord(card.word, card.lang, (msg) => {
        const note = document.getElementById('fcSpeechNote');
        if (note) note.textContent = msg;
      });
    });

    document.getElementById('fcFlipBtn')?.addEventListener('click', () => {
      fcFlipped = !fcFlipped;
      renderFlashcardsView();
    });

    document.getElementById('fcPrevBtn')?.addEventListener('click', () => {
      fcIndex = (fcIndex - 1 + fcDeck.length) % fcDeck.length;
      fcFlipped = false;
      renderFlashcardsView();
    });

    document.getElementById('fcNextBtn')?.addEventListener('click', () => {
      fcIndex = (fcIndex + 1) % fcDeck.length;
      fcFlipped = false;
      renderFlashcardsView();
    });

    document.getElementById('fcShuffleBtn')?.addEventListener('click', () => {
      fcDeck = [...fcDeck].sort(() => Math.random() - 0.5);
      fcIndex = 0;
      fcFlipped = false;
      renderFlashcardsView();
    });

    stage.querySelectorAll('[data-rate]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const rating = btn.dataset.rate;
        window.LinguaSRS.scheduleReview(appState, card, rating);

        if (rating === 'easy') {
          const learnedList = appState.learnedByLang[appState.activeLang] || [];
          if (!learnedList.includes(card.id)) {
            learnedList.push(card.id);
            appState.learnedByLang[appState.activeLang] = learnedList;
            appState.dailyLearnedCount = (Number(appState.dailyLearnedCount) || 0) + 1;
            window.LinguaState.registerStudyActivity(appState);
            appState.recentWords = [
              { id: card.id, lang: card.lang, word: card.word, meaning: card.meaning },
              ...(appState.recentWords || []).filter((r) => r.id !== card.id)
            ].slice(0, 15);
          }
        }

        window.LinguaState.saveState(appState);
        fcIndex = (fcIndex + 1) % fcDeck.length;
        fcFlipped = false;
        renderAll();
      });
    });
  }

  const QUIZ_MODES = [
    { id: 'en_to_tr', label: '1. Yabancı Kelime -> Türkçe Anlamı' },
    { id: 'tr_to_en', label: '2. Türkçe Kelime -> Yabancı Karşılığı' },
    { id: 'mcq', label: '3. Çoktan Seçmeli Test' },
    { id: 'true_false', label: '4. Doğru veya Yanlış' },
    { id: 'fill_blank', label: '5. Boşluk Doldurma' },
    { id: 'learned_mix', label: '6. Öğrenilen Kelimelerden Karma Sınav' },
    { id: 'wrong_review', label: '7. Yanlış Cevaplananlardan Tekrar Testi' }
  ];

  function buildQuestions(mode) {
    const all = window.getAllLinguaWords ? window.getAllLinguaWords() : [];
    const langWords = all.filter((w) => w.lang === appState.activeLang);
    const learnedIds = appState.learnedByLang[appState.activeLang] || [];

    let sourcePool = langWords;
    if (mode === 'learned_mix') {
      const learnedPool = langWords.filter((w) => learnedIds.includes(w.id));
      sourcePool = learnedPool.length >= 3 ? learnedPool : langWords;
    } else if (mode === 'wrong_review') {
      const wrongIds = appState.wrongWords.filter((w) => w.lang === appState.activeLang).map((w) => w.id);
      const wrongPool = langWords.filter((w) => wrongIds.includes(w.id));
      sourcePool = wrongPool.length > 0 ? wrongPool : langWords;
    }

    const picked = [...sourcePool].sort(() => Math.random() - 0.5).slice(0, 8);

    return picked.map((target) => {
      const distractors = langWords
        .filter((w) => w.id !== target.id)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3);

      if (mode === 'true_false') {
        const isTrue = Math.random() >= 0.5;
        const shownMeaning = isTrue ? target.meaning : distractors[0]?.meaning || 'Farklı anlam';
        return {
          wordObj: target,
          prompt: `"${target.word}" kelimesinin Türkçe anlamı "${shownMeaning}" ifadesi doğru mu?`,
          options: ['Doğru', 'Yanlış'],
          correctAnswer: isTrue ? 'Doğru' : 'Yanlış'
        };
      }

      if (mode === 'fill_blank') {
        const cleanWord = target.word;
        const regex = new RegExp(cleanWord, 'i');
        const sentenceWithBlank = regex.test(target.example)
          ? target.example.replace(regex, '_____')
          : `${target.example} (_____)`;
        const opts = [cleanWord, ...distractors.map((d) => d.word)].sort(
          () => Math.random() - 0.5
        );
        return {
          wordObj: target,
          prompt: `Boşluğu doldur (${target.exampleTr}): "${sentenceWithBlank}"`,
          options: opts,
          correctAnswer: cleanWord
        };
      }

      if (mode === 'tr_to_en') {
        const opts = [target.word, ...distractors.map((d) => d.word)].sort(() => Math.random() - 0.5);
        return {
          wordObj: target,
          prompt: `"${target.meaning}" ifadesinin ${LANG_LABELS[appState.activeLang]} karşılığı nedir?`,
          options: opts,
          correctAnswer: target.word
        };
      }

      const opts = [target.meaning, ...distractors.map((d) => d.meaning)].sort(() => Math.random() - 0.5);
      return {
        wordObj: target,
        prompt: `"${target.word}" kelimesinin Türkçe anlamı nedir?`,
        options: opts,
        correctAnswer: target.meaning
      };
    });
  }

  function startQuiz(mode) {
    quizState = {
      mode,
      questions: buildQuestions(mode),
      currentIdx: 0,
      correctCount: 0,
      wrongCount: 0,
      learnedInQuiz: [],
      wrongInQuiz: [],
      answered: false
    };
    renderQuizView();
  }

  function renderQuizView() {
    const stage = document.getElementById('quizStage');
    if (!stage) return;

    const modeSelectorHtml = `
      <div class="quiz-mode-bar">
        <label for="quizModeSelect"><strong>Test Türü:</strong></label>
        <select id="quizModeSelect" class="select-control">
          ${QUIZ_MODES.map(
            (m) => `<option value="${m.id}" ${quizState.mode === m.id ? 'selected' : ''}>${m.label}</option>`
          ).join('')}
        </select>
        <button type="button" class="btn btn-primary" id="restartQuizBtn">Yeni Test Başlat</button>
      </div>
    `;

    if (!quizState.questions.length) {
      quizState.questions = buildQuestions(quizState.mode);
    }

    if (quizState.currentIdx >= quizState.questions.length) {
      const total = quizState.questions.length;
      const pct = total ? Math.round((quizState.correctCount / total) * 100) : 0;
      stage.innerHTML = `
        ${modeSelectorHtml}
        <div class="quiz-summary">
          <h3>Test Tamamlandı</h3>
          <div class="kpi-grid" style="margin-top:14px;">
            <div class="card kpi-card"><span>Doğru</span><strong>${quizState.correctCount}</strong></div>
            <div class="card kpi-card"><span>Yanlış</span><strong>${quizState.wrongCount}</strong></div>
            <div class="card kpi-card"><span>Başarı Yüzdesi</span><strong>${pct}%</strong></div>
          </div>
          <p class="word-mnemonic"><strong>Öğrenilen / Doğru Kelimeler:</strong> ${quizState.learnedInQuiz.join(', ') || '—'}</p>
          <p class="word-mnemonic" style="margin-top:6px;"><strong>Tekrar Edilmesi Gerekenler:</strong> ${quizState.wrongInQuiz.join(', ') || 'Yok'}</p>
        </div>
      `;
      bindQuizHeaderEvents();
      return;
    }

    const q = quizState.questions[quizState.currentIdx];
    stage.innerHTML = `
      ${modeSelectorHtml}
      <div class="quiz-question-card">
        <div class="fc-topbar">
          <span>Soru ${quizState.currentIdx + 1} / ${quizState.questions.length}</span>
          <span class="chip">Doğru: ${quizState.correctCount} · Yanlış: ${quizState.wrongCount}</span>
        </div>
        <h3 class="quiz-prompt">${q.prompt}</h3>
        <div class="quiz-options">
          ${q.options
            .map(
              (opt) => `<button type="button" class="btn btn-ghost quiz-opt-btn" data-answer="${opt.replace(/"/g, '&quot;')}">${opt}</button>`
            )
            .join('')}
        </div>
        <div id="quizFeedback" class="feedback-msg" style="margin-top:12px;"></div>
        <div style="margin-top:14px;">
          <button type="button" class="btn btn-secondary" id="nextQuestionBtn" ${quizState.answered ? '' : 'disabled'}>Sonraki Soru →</button>
        </div>
      </div>
    `;

    bindQuizHeaderEvents();

    stage.querySelectorAll('.quiz-opt-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (quizState.answered) return;
        quizState.answered = true;
        const chosen = btn.dataset.answer;
        const fb = document.getElementById('quizFeedback');

        if (chosen === q.correctAnswer) {
          quizState.correctCount += 1;
          quizState.learnedInQuiz.push(q.wordObj.word);
          btn.classList.add('btn-primary');
          if (fb) fb.textContent = `Doğru! "${q.wordObj.word}" -> ${q.wordObj.meaning}`;
        } else {
          quizState.wrongCount += 1;
          quizState.wrongInQuiz.push(q.wordObj.word);
          window.LinguaSRS.recordWrongWord(appState, q.wordObj);
          window.LinguaState.saveState(appState);
          btn.classList.add('btn-danger');
          if (fb) {
            fb.textContent = `Yanlış. Doğru cevap: "${q.correctAnswer}" (Tekrar listesine eklendi)`;
          }
        }

        document.getElementById('nextQuestionBtn').disabled = false;
        renderDashboard();
      });
    });

    document.getElementById('nextQuestionBtn')?.addEventListener('click', () => {
      quizState.currentIdx += 1;
      quizState.answered = false;
      renderQuizView();
    });
  }

  function bindQuizHeaderEvents() {
    document.getElementById('quizModeSelect')?.addEventListener('change', (e) => {
      startQuiz(e.target.value);
    });
    document.getElementById('restartQuizBtn')?.addEventListener('click', () => {
      startQuiz(quizState.mode);
    });
  }

  function renderReviewView() {
    const stage = document.getElementById('reviewStage');
    if (!stage) return;

    const queue = appState.reviewQueue || [];
    if (!queue.length) {
      stage.innerHTML =
        '<p class="muted-text">Şu an tekrar bekleyen kelimen yok. Kartlarda "Zor" işaretlediğinde veya testte hata yaptığında kelimeler buraya düşer.</p>';
      return;
    }

    stage.innerHTML = `
      <div class="word-list">
        ${queue
          .map(
            (item) => `
          <div class="word-item-card">
            <div class="word-item-header">
              <div>
                <strong>${item.word}</strong> — <span>${item.meaning}</span>
              </div>
              <span class="chip">Kutu ${item.box || 1} · ${item.rating || 'tekrar'}</span>
            </div>
            <div class="action-buttons">
              <button type="button" class="btn btn-primary" data-clear-review="${item.id}">Tekrarlandı İşaretle</button>
            </div>
          </div>
        `
          )
          .join('')}
      </div>
    `;

    stage.querySelectorAll('[data-clear-review]').forEach((btn) => {
      btn.addEventListener('click', () => {
        appState.reviewQueue = appState.reviewQueue.filter((x) => x.id !== btn.dataset.clearReview);
        window.LinguaState.saveState(appState);
        renderAll();
      });
    });
  }

  window.LinguaModules = {
    initFlashcardsDeck,
    renderFlashcardsView,
    startQuiz,
    renderQuizView,
    renderReviewView
  };
})();