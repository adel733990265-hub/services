/* ==========================================================================
   Конфиг сайта: Монтаж (Reels · Shorts · YouTube)
   ========================================================================== */

window.SITE_CONFIG = {
  contacts: {
    telegramHandle: "@zzxfjehjehsg1337",
    telegramUrl: "https://t.me/zzxfjehjehsg1337",
    instagramHandle: "@nelegalchikk",
    instagramUrl: "https://instagram.com/nelegalchikk"
  },

  category: {
    id: "montage",
    shortLabel: "Монтаж",
    label: "Монтаж (Reels · Shorts · YouTube)",
    heroTitle: "Монтаж Reels, Shorts и YouTube",
    modeLabels: {
      single: "До 9 шт",
      pack: "От 10 шт"
    },
    tiers: [
      {
        id: "montage-basic",
        name: "Базовый",
        tagline: "Простой чистый монтаж",
        singlePrice: 1250,
        singleUnit: "за ролик (до 9 шт)",
        packPrice: 1000,
        packUnit: "за ролик (от 10 шт)",
        packQty: 10,
        priceTiers: [
          { min: 1, label: "1–9 шт", price: 1250 },
          { min: 10, label: "от 10 шт", price: 1000 },
          { min: 15, label: "от 15 шт", price: 800 }
        ],
        tierHintSingle: "от 10 шт — 1 000 ₽ · от 15 шт — 800 ₽",
        tierHintPack: "10 шт = 10 000 ₽ · от 15 шт — 800 ₽/шт",
        turnaround: "24 ч",
        unitWord: "ролик",
        unitForms: ["ролик", "ролика", "роликов"],
        features: [
          "Склейка, чистка пауз и дублей",
          "Аккуратные субтитры",
          "Базовая цветокоррекция",
          "Чистый звук и музыка",
          "Формат 9:16 или 16:9"
        ]
      },
      {
        id: "montage-production",
        name: "Продакшн",
        tagline: "Графика, таблицы и фишки",
        popular: true,
        badge: "Хит",
        pricePrefix: "от ",
        singlePrice: 2500,
        singleUnit: "за ролик (до 9 шт)",
        packPrice: 2000,
        packUnit: "за ролик (от 10 шт)",
        packQty: 10,
        priceTiers: [
          { min: 1, label: "1–9 шт", price: 2500 },
          { min: 10, label: "от 10 шт", price: 2000 },
          { min: 15, label: "от 15 шт", price: 1750 }
        ],
        tierHintSingle: "от 10 шт — 2 000 ₽ · от 15 шт — 1 750 ₽",
        tierHintPack: "10 шт = 20 000 ₽ · от 15 шт — 1 750 ₽/шт",
        turnaround: "24–48 ч",
        unitWord: "ролик",
        unitForms: ["ролик", "ролика", "роликов"],
        features: [
          "Всё из тарифа «Базовый»",
          "Анимированные таблицы и инфографика",
          "Ротоскопинг текста за спикером",
          "Liquid Glass, карточки и B-roll",
          "Саунд-дизайн и бесшовные переходы"
        ]
      },
      {
        id: "montage-heavy",
        name: "Тяжёлый / YouTube",
        tagline: "Длинные ролики и сложная графика",
        singlePrice: 12500,
        singleUnit: "за ролик (до 9 шт)",
        packPrice: 10000,
        packUnit: "за ролик (от 10 шт)",
        packQty: 10,
        priceTiers: [
          { min: 1, label: "1–9 шт", price: 12500 },
          { min: 10, label: "от 10 шт", price: 10000 },
          { min: 15, label: "от 15 шт", price: 9000 }
        ],
        tierHintSingle: "от 10 шт — 10 000 ₽ · от 15 шт — 9 000 ₽",
        tierHintPack: "10 шт = 100 000 ₽ · от 15 шт — 9 000 ₽/шт",
        turnaround: "3–5 дней",
        unitWord: "ролик",
        unitForms: ["ролик", "ролика", "роликов"],
        features: [
          "Длинные видео YouTube, шоу и влоги",
          "Мультикам-монтаж и сторителлинг",
          "Тяжёлая графика и моушн-сцены",
          "Киношная цветокоррекция и звук",
          "Нарезка лучших моментов в Shorts"
        ]
      }
    ],
    calculator: {
      qtyLabel: "Количество роликов",
      unitWord: "ролик",
      unitForms: ["ролик", "ролика", "роликов"],
      minQty: 1,
      maxQty: 25,
      defaultQty: 10
    }
  },

  /* 3 реальных живых кейса — по одному на каждый уровень монтажа */
  cases: [
    {
      id: "case-vika-kazbegi",
      aspect: "9:16",
      badge: "Базовый · Lifestyle",
      duration: "0:34",
      title: "Вика — Travel Diary «Казбеги»",
      subtitle: "Сплит-экран, мягкий ритм под музыку, аккуратная типографика и чистый цветокор.",
      tags: ["9:16", "Сплит-экран", "Цветокор"],
      videoSrc: "./media/case_vika_kazbegi.mp4",
      posterSrc: "./media/case_vika_kazbegi.jpg",
      calcTierId: "montage-basic",
      calcNote: "Хочу монтаж в стиле кейса «Казбеги» (Вика)"
    },
    {
      id: "case-raw-to-pro",
      aspect: "9:16",
      badge: "Продакшн",
      duration: "0:20",
      title: "«RAW → PRO» — Кино-продакшн",
      subtitle: "Из сырого LOG в кино: ротоскопинг текста за объектом, трекинг, LUT и саунд-дизайн.",
      tags: ["60 FPS", "Ротоскопинг", "Саунд-дизайн"],
      videoSrc: "./media/case_raw_to_pro.mp4",
      posterSrc: "./media/case_raw_to_pro.jpg",
      calcTierId: "montage-production",
      calcNote: "Хочу монтаж в стиле кейса «RAW → PRO»"
    },
    {
      id: "case-youtube-altyn",
      aspect: "16:9",
      featured: true,
      badge: "Тяжёлый / YouTube",
      duration: "0:41 фрагмент",
      title: "«Алтын» — YouTube-выпуск",
      subtitle: "Длинный финтех-выпуск: 3D-анимация банковских интерфейсов, инфографика, B-roll и плотный сторителлинг.",
      tags: ["16:9 · YouTube", "UI-анимация", "Сторителлинг"],
      videoSrc: "./media/case_youtube_altyn.mp4",
      posterSrc: "./media/case_youtube_altyn.jpg",
      calcTierId: "montage-heavy",
      calcNote: "Хочу монтаж в стиле кейса «Алтын» (YouTube)"
    }
  ],

  faq: [
    {
      q: "Как проходит оплата?",
      a: "Обычно 50/50: предоплата для старта, остаток после утверждения финала. Принимаю СБП, карту РФ или USDT."
    },
    {
      q: "Можно сначала сделать тестовый ролик?",
      a: "Да — до старта пакета можно сделать один тестовый ролик или короткий фрагмент, чтобы согласовать темп, цвет и подачу."
    },
    {
      q: "Как передавать исходники?",
      a: "Google Диск, Яндекс Диск, iCloud или файлом (документом) прямо в Telegram."
    },
    {
      q: "Какие сроки?",
      a: "Базовый — 24 часа, Продакшн — 24–48 часов, Тяжёлый монтаж и YouTube — 3–5 дней."
    }
  ]
};
