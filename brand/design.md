# Дизайн-система: 3 сайта-обложки (`реклама`)

## Журнал правил и правок
- **2026-12-20 (Типографика Apple Minimalism):** только `-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Inter", sans-serif`, веса `400/500/600`, `tabular-nums`, Sentence case. Полный бан `JetBrains Mono`, `Unbounded`, слэш-нулей и dot-grain.
- **2026-12-20 (Минимум воды):** в Hero только опциональный `?client=Имя`, H1 и кнопки — без eyebrow и подзаголовков. В калькуляторе нет «Дополнительных опций». Направление `VFX & 3D` полностью удалено.
- **2026-12-20 (Разделение на 3 отдельных сайта для агента):**
  1. `/montage/` — **Titanium Pro** (`#000000` + `#D8C7B2`, Floating Glass Pill, `Titanium Horizon` shader).
  2. `/ai/` — **Obsidian Amber Noir** (`#050404` + `#FFB340`, Split Glass Islands, `Noir Aurora Veil` shader, Shiny Metallic Tungsten Sweep на H1).
  3. `/telegram/` — **VisionOS Liquid Glass** (`#03060C` + `#64D2FF` / `#0A84FF`, Dynamic Island morphing header, `Liquid Glass Drops` shader, интерактивные iPhone 16 Pro витрины для **«Безработный»** и **«Расписание ГУУ»**).
- **2026-12-20 (Цены Telegram):** `25 000 ₽` (бот), `35 000 ₽` (Mini App), `55 000 ₽` (Бот + Mini App + AI). Все проекты под ключ; дальнейшее обслуживание обсуждается отдельно. Тогл «Под ключ / С поддержкой» убран.
- **2026-12-20 (Odometer bug fix):** в `renderOdometer` использовать проверку `!/^[0-9]$/.test(ch)`, чтобы неразрывные пробелы `\u00a0` / `\u202f` не превращались в лишние нули.
- **2026-12-20 (Приватность скриншотов TG):** боты обрезаны строго по правому окну переписки, личный сайдбар Telegram полностью исключён.
