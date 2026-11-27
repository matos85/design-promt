/** Базовая схема продающего сайта (книга, гл.1 / гл.10) */
/** Порядок по умолчанию = путь убеждения из книги (+ about перед соцдоказательствами) */
export const DEFAULT_MODULE_SCHEMA = [
  { key: 'hero', title: 'Первый экран / оффер + CTA' },
  { key: 'advantages', title: 'Преимущества / топ-предложения' },
  { key: 'product', title: 'О продукте / услуге' },
  { key: 'benefit', title: 'Выгода / результат для клиента' },
  { key: 'workflow', title: 'Схема работы' },
  { key: 'pricing', title: 'Цены / тарифы' },
  { key: 'about', title: 'О компании / команда' },
  { key: 'social_proof', title: 'Отзывы / соцдоказательства' },
  { key: 'certificates', title: 'Сертификаты / лицензии' },
  { key: 'guarantees', title: 'Гарантии' },
  { key: 'delivery', title: 'Доставка и оплата' },
  { key: 'cta_form', title: 'Призыв + форма' },
  { key: 'contacts', title: 'Контакты / карта' },
  { key: 'footer', title: 'Подвал' },
] as const

export const SITE_TYPE_MODULE_HINTS: Record<string, string[]> = {
  landing: [
    'hero',
    'advantages',
    'product',
    'benefit',
    'workflow',
    'pricing',
    'about',
    'social_proof',
    'guarantees',
    'cta_form',
    'contacts',
    'footer',
  ],
  corporate: [
    'hero',
    'advantages',
    'about',
    'product',
    'workflow',
    'social_proof',
    'certificates',
    'cta_form',
    'contacts',
    'footer',
  ],
  shop: [
    'hero',
    'advantages',
    'product',
    'pricing',
    'social_proof',
    'guarantees',
    'delivery',
    'cta_form',
    'contacts',
    'footer',
  ],
  other: DEFAULT_MODULE_SCHEMA.map((m) => m.key),
}

export const CONTENT_TEMPLATES: Record<string, { title: string; placeholder: string; cta: string }> = {
  hero: {
    title: 'Оффер первого экрана',
    placeholder: 'Конкретное предложение под запрос ЦА. Пример: «Купить туристический рюкзак с доставкой за 1 день».',
    cta: 'Заказать / Купить',
  },
  advantages: {
    title: 'Преимущества',
    placeholder: '3–5 коротких выгод: доставка, гарантия, опыт, уникальность.',
    cta: '',
  },
  product: {
    title: 'О продукте',
    placeholder: 'Что это, кому подходит, ключевые характеристики.',
    cta: 'Подробнее',
  },
  benefit: {
    title: 'Выгода для клиента',
    placeholder: 'Не дрель, а отверстие в стене — опишите конечный результат.',
    cta: '',
  },
  pricing: {
    title: 'Цены / тарифы',
    placeholder: 'Тарифы или диапазон цен, что входит.',
    cta: 'Выбрать тариф',
  },
  about: {
    title: 'О компании',
    placeholder: 'Кто вы, опыт, лица команды — для доверия.',
    cta: '',
  },
  social_proof: {
    title: 'Отзывы',
    placeholder: 'Реальные отзывы со ссылками / видео.',
    cta: '',
  },
  guarantees: {
    title: 'Гарантии',
    placeholder: 'Возврат, качество, результат, сроки.',
    cta: '',
  },
  workflow: {
    title: 'Схема работы',
    placeholder: 'Шаги: заявка → бриф → договор → работа → результат.',
    cta: 'Оставить заявку',
  },
  cta_form: {
    title: 'Финальный CTA',
    placeholder: 'Повторите оффер и просьбу оставить контакты.',
    cta: 'Оставить заявку',
  },
  contacts: {
    title: 'Контакты',
    placeholder: 'Телефон, email, адрес, мессенджеры, карта.',
    cta: 'Написать',
  },
  delivery: {
    title: 'Доставка и оплата',
    placeholder: 'Способы оплаты, сроки и стоимость доставки.',
    cta: '',
  },
  certificates: {
    title: 'Сертификаты',
    placeholder: 'Лицензии, дипломы, награды.',
    cta: '',
  },
  footer: {
    title: 'Подвал',
    placeholder: 'Навигация, юр.инфо, соцсети.',
    cta: '',
  },
}
