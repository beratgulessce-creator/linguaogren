const LANG_LOCALE_MAP = {
  en: 'en-US',
  de: 'de-DE',
  fr: 'fr-FR',
  es: 'es-ES'
};

function speakWord(text, langCode, onFallbackMessage) {
  if (!('speechSynthesis' in window)) {
    if (onFallbackMessage) {
      onFallbackMessage('Tarayıcınız sesli okuma (SpeechSynthesis) özelliğini desteklemiyor.');
    }
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = LANG_LOCALE_MAP[langCode] || 'en-US';
    utterance.rate = 0.95;

    const voices = window.speechSynthesis.getVoices();
    const matchedVoice = voices.find((v) => v.lang.toLowerCase().startsWith(langCode));
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onerror = () => {
      if (onFallbackMessage) {
        onFallbackMessage('Sesli telaffuz şu an oynatılamadı; fonetik okunuşa göz atabilirsin.');
      }
    };

    window.speechSynthesis.speak(utterance);
  } catch (err) {
    if (onFallbackMessage) {
      onFallbackMessage('Sesli telaffuz başlatılırken bir sorun oluştu.');
    }
  }
}

function scheduleReview(state, wordObj, rating) {
  const now = Date.now();
  const existingIdx = state.reviewQueue.findIndex((item) => item.id === wordObj.id);
  const currentBox = existingIdx !== -1 ? state.reviewQueue[existingIdx].box || 1 : 1;

  let nextBox = currentBox;
  let delayMs = 10 * 60 * 1000;

  if (rating === 'hard') {
    nextBox = 1;
    delayMs = 10 * 60 * 1000;
  } else if (rating === 'medium') {
    nextBox = Math.min(currentBox + 1, 3);
    delayMs = 24 * 60 * 60 * 1000;
  } else if (rating === 'easy') {
    nextBox = Math.min(currentBox + 2, 5);
    delayMs = 3 * 24 * 60 * 60 * 1000;
  }

  const entry = {
    id: wordObj.id,
    lang: wordObj.lang,
    word: wordObj.word,
    meaning: wordObj.meaning,
    box: nextBox,
    rating,
    nextReviewAt: now + delayMs,
    updatedAt: now
  };

  if (existingIdx !== -1) {
    state.reviewQueue[existingIdx] = entry;
  } else {
    state.reviewQueue.push(entry);
  }

  state.reviewQueue.sort((a, b) => a.nextReviewAt - b.nextReviewAt);
}

function recordWrongWord(state, wordObj) {
  const existing = state.wrongWords.find((w) => w.id === wordObj.id);
  if (existing) {
    existing.wrongCount = (existing.wrongCount || 1) + 1;
    existing.lastWrongAt = Date.now();
  } else {
    state.wrongWords.push({
      id: wordObj.id,
      lang: wordObj.lang,
      word: wordObj.word,
      meaning: wordObj.meaning,
      wrongCount: 1,
      lastWrongAt: Date.now()
    });
  }
  scheduleReview(state, wordObj, 'hard');
}

window.LinguaSRS = {
  speakWord,
  scheduleReview,
  recordWrongWord
};