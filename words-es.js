(function () {
  const coreItems = [
    {
      word: 'Hola',
      phonetic: '/ˈo.la/',
      type: 'Ünlem',
      meaning: 'Merhaba',
      secondaryMeaning: 'Selam',
      example: 'Hola, ¿cómo estás?',
      exampleTr: 'Merhaba, nasılsın?',
      mnemonic: '"H" harfi sessizdir; "ola" okunur.',
      level: 'A1'
    },
    {
      word: 'Gracias',
      phonetic: '/ˈɡɾa.θjas/',
      type: 'Ünlem',
      meaning: 'Teşekkürler',
      secondaryMeaning: 'Sağ ol',
      example: 'Gracias por tu ayuda.',
      exampleTr: 'Yardımın için teşekkürler.',
      mnemonic: 'Günlük teşekkür ifadesi.',
      level: 'A1'
    },
    {
      word: 'Por favor',
      phonetic: '/poɾ faˈβoɾ/',
      type: 'İfade',
      meaning: 'Lütfen',
      secondaryMeaning: 'Rica ederim',
      example: 'Un agua, por favor.',
      exampleTr: 'Bir su, lütfen.',
      mnemonic: 'Rica etme ifadesi.',
      level: 'A1'
    },
    {
      word: 'Familia',
      phonetic: '/faˈmi.lja/',
      type: 'İsim',
      meaning: 'Aile',
      secondaryMeaning: 'Aile ortamı',
      example: 'Mi familia es grande.',
      exampleTr: 'Ailem kalabalık.',
      mnemonic: 'Aile anlamında temel isim.',
      level: 'A1'
    },
    {
      word: 'Agua',
      phonetic: '/ˈa.ɣwa/',
      type: 'İsim',
      meaning: 'Su',
      secondaryMeaning: 'Su',
      example: 'Necesito agua.',
      exampleTr: 'Suya ihtiyacım var.',
      mnemonic: '"Agua" su demektir.',
      level: 'A1'
    }
  ];

  const topicItems = [
    ['Amigo', '/aˈmi.ɣo/', 'İsim', 'Arkadaş', 'Dost', 'Él es mi amigo.', 'O benim arkadaşım.', 'Arkadaş anlamında.', 'A1'],
    ['Pan', '/pan/', 'İsim', 'Ekmek', 'Ekmek', 'Compro pan.', 'Ekmek alıyorum.', 'Kısa ve net kelime.', 'A1'],
    ['Viaje', '/ˈbja.xe/', 'İsim', 'Yolculuk, seyahat', 'Gezi', 'Buen viaje.', 'İyi yolculuk.', 'Seyahat ve gezi anlamı.', 'A2'],
    ['Entender', '/en.tenˈdeɾ/', 'Fiil', 'Anlamak', 'Kavramak', 'Entiendo la lección.', 'Dersi anlıyorum.', 'Anlamak fiili.', 'A2']
  ];

  if (typeof window.buildLanguagePool === 'function') {
    window.WORDS_ES = window.buildLanguagePool('es', coreItems, topicItems);
  }
})();