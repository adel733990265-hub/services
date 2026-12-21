/* ==========================================================================
   Конфиг сайта: Telegram-боты и Mini Apps (под ключ)
   ========================================================================== */

window.SITE_CONFIG = {
  contacts: {
    telegramHandle: "@zzxfjehjehsg1337",
    telegramUrl: "https://t.me/zzxfjehjehsg1337",
    instagramHandle: "@nelegalchikk",
    instagramUrl: "https://instagram.com/nelegalchikk"
  },

  category: {
    id: "tg",
    shortLabel: "TG-боты & Apps",
    label: "Telegram-боты и Mini Apps",
    heroTitle: "Telegram-боты и Mini Apps под ключ",
    turnkeyBadge: "Все проекты под ключ · дальнейшее обслуживание обсуждается отдельно",
    tiers: [
      {
        id: "tg-bot",
        name: "Telegram-бот",
        tagline: "Заявки, воронки и рассылки",
        singlePrice: 25000,
        singleUnit: "под ключ",
        turnaround: "2–4 дня",
        unitWord: "проект",
        unitForms: ["проект", "проекта", "проектов"],
        features: [
          "Python (aiogram 3 + база данных)",
          "Меню, воронки, анкеты и автоответы",
          "Админ-панель, рассылки и аналитика",
          "Деплой и запуск на сервере"
        ]
      },
      {
        id: "tg-miniapp",
        name: "Telegram Mini App",
        tagline: "Веб-приложение внутри Telegram",
        popular: true,
        badge: "Хит",
        singlePrice: 35000,
        singleUnit: "под ключ",
        turnaround: "5–8 дней",
        unitWord: "проект",
        unitForms: ["проект", "проекта", "проектов"],
        features: [
          "Веб-приложение внутри Telegram (React + FastAPI)",
          "Каталог, корзина, запись или личный кабинет",
          "Адаптация под тёмную и светлую темы TG",
          "Прямая связка с Telegram-ботом"
        ]
      },
      {
        id: "tg-eco",
        name: "Бот + Mini App + AI",
        tagline: "Полная экосистема с оплатой",
        singlePrice: 55000,
        singleUnit: "под ключ",
        turnaround: "10–14 дней",
        unitWord: "проект",
        unitForms: ["проект", "проекта", "проектов"],
        features: [
          "Единая экосистема: бот, Mini App и админка",
          "Встроенный AI-ассистент и автоматизация",
          "Оплата Telegram Stars / ЮKassa / Crypto",
          "Полная передача исходного кода"
        ]
      }
    ],
    calculator: {
      qtyLabel: "Количество проектов",
      unitWord: "проект",
      unitForms: ["проект", "проекта", "проектов"],
      minQty: 1,
      maxQty: 5,
      defaultQty: 1,
      volumeDiscounts: [
        { min: 2, pct: 10 },
        { min: 3, pct: 15 }
      ]
    }
  },

  /* Реальные запущенные проекты для интерактивной витрины iPhone 16 Pro */
  projects: [
    {
      id: "bezrabotny",
      tag: "Bot + Mini App · E-commerce",
      title: "Безработный — витрина дропа в Telegram",
      subtitle: "Магазин бренда одежды внутри Telegram с каталогом, подбором размера, 3D-лукбуком и админ-панелью заказов.",
      botHandle: "@bezrabotny_drop_bot",
      botUrl: "https://t.me/bezrabotny_drop_bot",
      liveUrl: "https://kkreal75-droid.github.io/bezrabotny-app/",
      calcTierId: "tg-miniapp",
      calcNote: "Интересует проект формата «Безработный»",
      highlights: [
        "Каталог, сеты со скидкой и корзина предзаказа",
        "Калькулятор размера по росту и весу + таблицы замеров",
        "Интерактивный лукбук «На персонаже» с переходом к вещи",
        "Админка в боте: UTM-аналитика, заявки, Excel и рассылки"
      ],
      screens: [
        { id: "catalog", label: "Каталог", type: "image", src: "./media/bezrabotny_catalog.jpg", alt: "Каталог Mini App Безработный" },
        { id: "lookbook", label: "На персонаже", type: "image", src: "./media/bezrabotny_lookbook.jpg", alt: "3D-лукбук На персонаже" },
        { id: "sizes", label: "Размеры", type: "image", src: "./media/bezrabotny_sizes.jpg", alt: "Подбор размера и замеры" },
        { id: "bot", label: "Бот и админка", type: "image", src: "./media/bezrabotny_bot.jpg", alt: "Чат бота и админ-панель Безработный" },
        { id: "live", label: "Живое демо ✦", type: "iframe", src: "https://kkreal75-droid.github.io/bezrabotny-app/", alt: "Живая версия Mini App Безработный" }
      ]
    },
    {
      id: "guu-schedule",
      tag: "Bot + Mini App · EdTech",
      title: "Расписание ГУУ — приложение для всего университета",
      subtitle: "Быстрое расписание пар, сессии и свободных аудиторий с авто-уведомлениями об изменениях и экспортом в календарь.",
      botHandle: "@GUU_Scheduule_bot",
      botUrl: "https://t.me/GUU_Scheduule_bot",
      liveUrl: "https://kkreal75-droid.github.io/guu-schedule/",
      calcTierId: "tg-eco",
      calcNote: "Интересует проект формата «Расписание ГУУ»",
      reverse: true,
      highlights: [
        "Все 7 институтов, группы, преподаватели и прогресс текущей пары",
        "Автоматические алерты в боте при изменении пар или выходе сессии",
        "Поиск свободных аудиторий, рейтинг преподавателей и мероприятия",
        "Экспорт в Apple/Google Календарь, тёмная тема и установка PWA"
      ],
      screens: [
        { id: "schedule", label: "Расписание", type: "image", src: "./media/guu_schedule.jpg", alt: "Экран расписания пар ГУУ" },
        { id: "services", label: "Сервисы", type: "image", src: "./media/guu_services.jpg", alt: "Раздел Сервисы приложения ГУУ" },
        { id: "live-pair", label: "Живая пара", type: "image", src: "./media/guu_live.jpg", alt: "Прогресс активной пары в Расписании ГУУ" },
        { id: "bot", label: "Бот-алерты", type: "image", src: "./media/guu_bot.jpg", alt: "Уведомления об изменениях в боте ГУУ" },
        { id: "live", label: "Живое демо ✦", type: "iframe", src: "https://kkreal75-droid.github.io/guu-schedule/", alt: "Живая версия Mini App Расписание ГУУ" }
      ]
    }
  ],

  faq: [
    {
      q: "Как проходит оплата?",
      a: "Обычно 50/50: предоплата для старта, остаток после запуска и проверки. Принимаю СБП, карту РФ или USDT."
    },
    {
      q: "Что входит в разработку «под ключ»?",
      a: "Проектирование логики и экранов, разработка бота и/или Mini App, подключение базы данных, платежей и админки, деплой на сервер и передача готового продукта."
    },
    {
      q: "Как устроено дальнейшее обслуживание?",
      a: "Все пакеты включают запуск под ключ. Дальнейшее обслуживание, хостинг и новые функции обсуждаются отдельно под задачи проекта."
    },
    {
      q: "Какие сроки и передаёте ли исходники?",
      a: "Telegram-бот — 2–4 дня, Mini App — 5–8 дней, полная экосистема с AI — 10–14 дней. Исходный код передаю полностью."
    }
  ]
};
