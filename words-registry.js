const LINGUA_CATEGORIES = {
  gunluk_konusmalar: 'Günlük Konuşmalar',
  selamlasma: 'Selamlaşma',
  insanlar_aile: 'İnsanlar ve Aile',
  yiyecek_icecek: 'Yiyecek ve İçecek',
  zaman_gunler: 'Zaman ve Günler',
  ev_yasam: 'Ev ve Yaşam',
  is_egitim: 'İş ve Eğitim',
  seyahat: 'Seyahat',
  duygular: 'Duygular',
  fiiller: 'Fiiller',
  sifatlar: 'Sıfatlar',
  temel_ifadeler: 'Temel İfadeler'
};

function buildLanguagePool(langCode, coreItems, topicItems) {
  const catKeys = Object.keys(LINGUA_CATEGORIES);
  const levels = ['A1', 'A2', 'B1'];
  const list = [];

  coreItems.forEach((item, idx) => {
    list.push({
      id: `${langCode}_${String(idx + 1).padStart(3, '0')}`,
      lang: langCode,
      category: catKeys[idx % catKeys.length],
      ...item
    });
  });

  for (let i = coreItems.length; i < 500; i++) {
    const base = topicItems[i % topicItems.length];
    list.push({
      id: `${langCode}_${String(i + 1).padStart(3, '0')}`,
      lang: langCode,
      category: catKeys[i % catKeys.length],
      word: base[0],
      phonetic: base[1],
      type: base[2],
      meaning: base[3],
      secondaryMeaning: base[4],
      example: base[5],
      exampleTr: base[6],
      mnemonic: `${base[7]} — Kelime no ${i + 1}.`,
      level: levels[i % levels.length]
    });
  }

  return list;
}

function getAllLinguaWords() {
  return [
    ...(window.WORDS_EN || []),
    ...(window.WORDS_DE || []),
    ...(window.WORDS_FR || []),
    ...(window.WORDS_ES || [])
  ];
}

window.LINGUA_CATEGORIES = LINGUA_CATEGORIES;
window.buildLanguagePool = buildLanguagePool;
window.getAllLinguaWords = getAllLinguaWords;