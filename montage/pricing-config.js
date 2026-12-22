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

  /* 2 мульти-окна с живыми Reels + 1 широкоформатная сцена YouTube 16:9 */
  collections: [
    {
      id: "lifestyle-pack",
      grid: "6",
      badge: "Базовый · 6 роликов",
      title: "Личный бренд и Lifestyle",
      subtitle: "Сторителлинг, разговорные и креативные Reels: плотная нарезка речи, графика, мемы и живой ритм.",
      tags: ["9:16", "Сторителлинг", "Субтитры", "Динамика"],
      calcTierId: "montage-basic",
      calcNote: "Хочу монтаж в стиле серии Lifestyle Reels",
      items: [
        { id: "life_01", title: "Жизнь в Грузии · GTA", duration: "0:17", aspect: "9:16", posterSrc: "./media/life_01.jpg?v=9", videoSrc: "./media/life_01.mp4?v=9" },
        { id: "life_02", title: "Права в Грузии", duration: "0:50", aspect: "9:16", posterSrc: "./media/life_02.jpg?v=9", videoSrc: "./media/life_02.mp4?v=9" },
        { id: "life_03", title: "История · Грузия", duration: "0:50", aspect: "9:16", posterSrc: "./media/life_03.jpg?v=9", videoSrc: "./media/life_03.mp4?v=9" },
        { id: "life_04", title: "Обзор парфюмов", duration: "0:50", aspect: "9:16", posterSrc: "./media/life_04.jpg?v=9", videoSrc: "./media/life_04.mp4?v=9" },
        { id: "life_05", title: "Конфликт с риелтором", duration: "0:50", aspect: "9:16", posterSrc: "./media/life_05.jpg?v=9", videoSrc: "./media/life_05.mp4?v=9" },
        { id: "life_06", title: "Girl Talk", duration: "0:50", aspect: "9:16", posterSrc: "./media/life_06.jpg?v=9", videoSrc: "./media/life_06.mp4?v=9" }
      ]
    },
    {
      id: "production-pack",
      grid: "4",
      badge: "Продакшн · 4 ролика",
      title: "Графика, трекинг и динамика",
      subtitle: "Анимированные таблицы и инфографика, 3D-интеграция в кадр, 60 FPS моушн и плотный саунд-дизайн.",
      tags: ["60 FPS", "Инфографика", "3D-трекинг", "Саунд-дизайн"],
      calcTierId: "montage-production",
      calcNote: "Хочу монтаж уровня Продакшн (графика и динамика)",
      items: [
        { id: "prod_01", title: "Times Square 3D", duration: "0:07", aspect: "9:16", posterSrc: "./media/prod_01.jpg?v=17", videoSrc: "./media/prod_01.mp4?v=17" },
        { id: "prod_02", title: "Tier-List графика", duration: "0:10", aspect: "9:16", posterSrc: "./media/prod_02.jpg?v=17", videoSrc: "./media/prod_02.mp4?v=17" },
        { id: "prod_apple_tg", title: "Apple Motion · Showreel", duration: "0:21", aspect: "9:16", posterSrc: "./media/prod_apple_tg.jpg?v=17", videoSrc: "./media/prod_apple_tg_v07.mp4?v=17" },
        { id: "prod_sapphire_liquid", title: "Liquid Motion · Sapphire", duration: "0:09", aspect: "9:16", posterSrc: "./media/prod_sapphire_liquid.jpg?v=17", videoSrc: "./media/sapphire_liquid_v06.mp4?v=17" }
      ]
    }
  ],

  featuredCase: {
    id: "youtube-fintech",
    aspect: "16:9",
    badge: "Тяжёлый / YouTube",
    duration: "0:41 фрагмент",
    title: "Финтех-выпуск · YouTube",
    subtitle: "Длинный выпуск в 16:9: 3D-анимация банковских интерфейсов, инфографика, B-roll и плотный сторителлинг.",
    tags: ["16:9 · YouTube", "UI-анимация", "Сторителлинг"],
    videoSrc: "./media/yt_fintech_01.mp4",
    posterSrc: "./media/yt_fintech_01.jpg",
    calcTierId: "montage-heavy",
    calcNote: "Хочу тяжёлый YouTube-монтаж (16:9)"
  },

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
