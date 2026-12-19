(function () {
  const coreItems = [
    {
      word: 'Bonjour',
      phonetic: '/bɔ̃.ʒuʁ/',
      type: 'Ünlem/İsim',
      meaning: 'Merhaba, iyi günler',
      secondaryMeaning: 'Günaydın',
      example: 'Bonjour, comment ça va ?',
      exampleTr: 'Merhaba, nasılsın?',
      mnemonic: 'Bon (iyi) + jour (gün).',
      level: 'A1'
    },
    {
      word: 'Merci',
      phonetic: '/mɛʁ.si/',
      type: 'Ünlem',
      meaning: 'Teşekkürler',
      secondaryMeaning: 'Sağ ol',
      example: 'Merci beaucoup pour tout.',
      exampleTr: 'Her şey için çok teşekkürler.',
      mnemonic: 'En sık kullanılan teşekkür sözü.',
      level: 'A1'
    },
    {
      word: 'S’il vous plaît',
      phonetic: '/sil vu plɛ/',
      type: 'İfade',
      meaning: 'Lütfen',
      secondaryMeaning: 'Buyurunuz',
      example: 'Un café, s’il vous plaît.',
      exampleTr: 'Bir kahve, lütfen.',
      mnemonic: 'Kibar rica kalıbı.',
      level: 'A1'
    },
    {
      word: 'Famille',
      phonetic: '/fa.mij/',
      type: 'İsim',
      meaning: 'Aile',
      secondaryMeaning: 'Aile bireyleri',
      example: 'J’aime ma famille.',
      exampleTr: 'Ailemi severim.',
      mnemonic: '"ll" ikilisi "y" sesi verir.',
      level: 'A1'
    },
    {
      word: 'Eau',
      phonetic: '/o/',
      type: 'İsim',
      meaning: 'Su',
      secondaryMeaning: 'Su',
      example: 'Je bois de l’eau.',
      exampleTr: 'Su içiyorum.',
      mnemonic: 'Üç harfli ama tek "o" sesi okunur.',
      level: 'A1'
    }
  ];

  const topicItems = [
    ['Ami', '/a.mi/', 'İsim', 'Arkadaş', 'Dost', 'C’est mon ami.', 'O benim arkadaşım.', 'Yakın arkadaş.', 'A1'],
    ['Pain', '/pɛ̃/', 'İsim', 'Ekmek', 'Baget', 'J’achète du pain.', 'Ekmek alıyorum.', 'Fırın ürünü.', 'A1'],
    ['Voyage', '/vwa.jaʒ/', 'İsim', 'Seyahat, yolculuk', 'Gezi', 'Bon voyage !', 'İyi yolculuklar!', 'Seyahat ve gezi anlamı.', 'A2'],
    ['Comprendre', '/kɔ̃.pʁɑ̃dʁ/', 'Fiil', 'Anlamak', 'Kavramak', 'Je comprends bien.', 'İyi anlıyorum.', 'Anlama fiili.', 'A2']
  ];

  if (typeof window.buildLanguagePool === 'function') {
    window.WORDS_FR = window.buildLanguagePool('fr', coreItems, topicItems);
  }
})();