import type { PhaseId, Project } from '../types/project'

export interface StepDef {
  id: string
  phase: PhaseId
  title: string
  hint: string
  /** Почему шаг важен — для новичка */
  why: string
  isRelevant?: (p: Project) => boolean
  isComplete: (p: Project) => boolean
}

export const PHASES: { id: PhaseId; title: string; subtitle: string }[] = [
  { id: 'A', title: 'Основание', subtitle: 'Цель, путь, тип, targets, ТЗ' },
  { id: 'B', title: 'Исследование', subtitle: 'Конкуренты, образцы, контент' },
  { id: 'C', title: 'Структура', subtitle: 'Дерево, модули, wireframe' },
  { id: 'D', title: 'Система', subtitle: 'Бренд, токены, a11y, UI' },
  { id: 'E', title: 'Экраны', subtitle: 'Страницы по targets' },
  { id: 'F', title: 'Выход', subtitle: 'Handoff и Prompt Studio' },
]

export const STEPS: StepDef[] = [
  {
    id: 'start',
    phase: 'A',
    title: 'Старт проекта',
    hint: 'Название, ниша, язык',
    why: 'Фиксирует контекст: о чём сайт и на каком языке готовим тексты и промпты.',
    isComplete: (p) => Boolean(p.meta.name.trim() && p.meta.niche.trim()),
  },
  {
    id: 'goal',
    phase: 'A',
    title: 'Цель и конверсия',
    hint: 'Одна цель, KPI, оффер',
    why: 'Без одной главной цели дизайн расползается. Книга: одна цель на сайт.',
    isComplete: (p) =>
      Boolean(p.goal.primaryGoal.trim() && p.goal.offerText.trim() && p.goal.conversionKpi.trim()),
  },
  {
    id: 'journey',
    phase: 'A',
    title: 'User journey',
    hint: 'Путь до заявки',
    why: 'Помогает понять, какие модули закрывают боли и возражения до CTA.',
    isComplete: (p) => p.journey.length >= 2 && p.journey.every((j) => j.title.trim()),
  },
  {
    id: 'errors',
    phase: 'A',
    title: 'Чеклист «не продаёт»',
    hint: 'Anti-patterns проекта',
    why: 'Превращает типичные ошибки книги в живые правила вашего проекта.',
    isComplete: (p) => p.errorChecklist.filter((c) => c.checked).length >= 3,
  },
  {
    id: 'siteType',
    phase: 'A',
    title: 'Тип сайта',
    hint: 'Лендинг / корп / магазин',
    why: 'Тип задаёт набор модулей и ожидания пользователя.',
    isComplete: (p) => Boolean(p.siteType),
  },
  {
    id: 'targets',
    phase: 'A',
    title: 'Целевые поверхности',
    hint: 'Desktop / tablet / mobile',
    why: 'Определяет, для каких экранов делаем дизайн — по отдельности или в комбинации.',
    isComplete: (p) => p.targets.length > 0,
  },
  {
    id: 'brief',
    phase: 'A',
    title: 'Техническое задание',
    hint: 'Структурированное ТЗ',
    why: 'ТЗ снижает хаос и даёт нейросети жёсткий бриф.',
    isComplete: (p) =>
      Boolean(p.techBrief.summary.trim() && p.techBrief.audience.trim() && p.techBrief.devicesBlock.trim()),
  },
  {
    id: 'competitors',
    phase: 'B',
    title: 'Конкуренты',
    hint: 'Что брать и не брать',
    why: 'Анализ конкурентов — основа базы образцов и отличий оффера.',
    isComplete: (p) => p.competitors.length >= 1 && p.competitors.every((c) => c.name.trim()),
  },
  {
    id: 'samples',
    phase: 'B',
    title: 'База образцов',
    hint: 'Референсы по модулям',
    why: 'Образцы помогают объяснить нейросети визуальный язык без умения рисовать.',
    isComplete: (p) => p.samples.length >= 1,
  },
  {
    id: 'semantics',
    phase: 'B',
    title: 'Семантика (light)',
    hint: 'Запросы → страницы',
    why: 'Связывает оффер и структуру с тем, что люди ищут.',
    isComplete: (p) => p.semantics.length >= 1 && p.semantics.every((s) => s.query.trim()),
  },
  {
    id: 'content',
    phase: 'B',
    title: 'Контент модулей',
    hint: 'Тексты под блоки',
    why: 'Дизайн без текста — декорация. Шаблоны закрывают пробел копирайтинга.',
    isComplete: (p) => {
      const enabled = p.moduleSchema.filter((m) => m.enabled)
      if (!enabled.length) return false
      const filled = enabled.filter((m) =>
        Boolean(p.contentModules.find((c) => c.key === m.key)?.body.trim()),
      )
      // минимум 3 и без дыр у включённых — иначе промпт тащит MISSING
      return filled.length >= 3 && filled.length === enabled.length
    },
  },
  {
    id: 'tree',
    phase: 'C',
    title: 'Внутренняя структура',
    hint: 'Дерево страниц',
    why: 'Страницы и вложенность — каркас навигации и промптов.',
    isComplete: (p) => p.pages.length >= 1 && p.pages.some((pg) => /главн|home|main/i.test(pg.title) || pg.parentId === null),
  },
  {
    id: 'schema',
    phase: 'C',
    title: 'Схема модулей',
    hint: 'Порядок блоков главной',
    why: 'Схема продающего сайта из книги — скелет главной.',
    isComplete: (p) => p.moduleSchema.filter((m) => m.enabled).length >= 4,
  },
  {
    id: 'wireframe',
    phase: 'C',
    title: 'Прототип (wireframe)',
    hint: 'Раскладка по targets',
    why: 'Утверждённый прототип до «красоты» — ключ книги. Approve по каждому target.',
    isComplete: (p) =>
      p.targets.length > 0 &&
      p.targets.every((t) => {
        const layout = p.layouts[t]
        return Boolean(layout && layout.wireframe.length > 0 && layout.approved)
      }),
  },
  {
    id: 'brand',
    phase: 'D',
    title: 'Бренд',
    hint: 'Имя, тон, логотип',
    why: 'Фирменный тон и логотип задают характер всех экранов.',
    isComplete: (p) => Boolean(p.brand.companyName.trim() && p.brand.tone.trim()),
  },
  {
    id: 'tokens',
    phase: 'D',
    title: 'Дизайн-токены',
    hint: 'Цвет, шрифт, отступы',
    why: 'Токены делают дизайн воспроизводимым в коде и в промптах.',
    isComplete: (p) => Boolean(p.tokens.primary && p.tokens.fontBody && p.tokens.background),
  },
  {
    id: 'a11y',
    phase: 'D',
    title: 'A11y-гейты',
    hint: 'Доступность',
    why: 'Контраст и tap-зоны — профессиональный минимум, которого нет в книге.',
    isComplete: (p) => p.a11yChecklist.filter((c) => c.checked).length >= 4,
  },
  {
    id: 'components',
    phase: 'D',
    title: 'Компоненты',
    hint: 'Кнопка, карточка, хедер…',
    why: 'Компоненты дают нейросети и разработчику переиспользуемые кирпичи.',
    isComplete: (p) => p.components.length >= 3 && p.components.every((c) => c.name.trim()),
  },
  {
    id: 'hero',
    phase: 'E',
    title: 'First-screen brief',
    hint: 'Hero-контракт',
    why: 'Жёсткая спецификация первого экрана — главный рычаг качества промптов и сайтов.',
    isComplete: (p) =>
      Boolean(
        p.heroBrief?.headline?.trim() &&
          p.heroBrief?.primaryCta?.trim() &&
          p.heroBrief?.artDirectionKeywords?.trim() &&
          (p.heroBrief?.brandSignal?.trim() || p.brand.companyName.trim()),
      ),
  },
  {
    id: 'contactsChannels',
    phase: 'E',
    title: 'Контакты (каналы)',
    hint: 'Тел / email / мессенджеры',
    why: 'Запрещает «+7…» в промптах и чинит конверсию «сложно связаться».',
    isComplete: (p) => {
      const c = p.contacts
      if (!c) return false
      if (c.hideIncomplete) return true
      return Boolean(c.phone.trim() || c.email.trim() || c.telegram.trim() || c.whatsapp.trim())
    },
  },
  {
    id: 'screens',
    phase: 'E',
    title: 'Экраны и страницы',
    hint: 'Спеки по targets',
    why: 'Описываем каждую страницу для активных поверхностей — основа визуальных промптов.',
    isComplete: (p) =>
      p.targets.every((t) => {
        const notes = p.layouts[t]?.pageNotes ?? {}
        const home = p.pages[0]?.id
        return Boolean(home && notes[home]?.trim())
      }),
  },
  {
    id: 'adaptation',
    phase: 'E',
    title: 'Адаптация / separate',
    hint: 'Правила по strategy',
    why: 'Фиксирует, как модули ведут себя на каждом target.',
    isComplete: (p) =>
      p.targets.every((t) => Boolean(p.layouts[t]?.adaptationNotes.trim())),
  },
  {
    id: 'finalCheck',
    phase: 'E',
    title: 'Финальный чеклист',
    hint: 'Продажи + a11y',
    why: 'Контрольный проход перед handoff и генерацией промптов.',
    isComplete: (p) => p.sellingChecklist.filter((c) => c.checked).length >= 5,
  },
  {
    id: 'handoff',
    phase: 'F',
    title: 'Handoff',
    hint: 'Экспорт спеки',
    why: 'Пакет для разработчика/конструктора без потери решений.',
    isComplete: (p) => Boolean(p.handoffNotes.trim()) || p.stepStatus.handoff === 'done',
  },
  {
    id: 'prompts',
    phase: 'F',
    title: 'Prompt Studio',
    hint: 'Промпты для нейросети',
    why: 'Главный выход для айтишника без дизайна: нейросеть делает визуал и код по вашему брифу.',
    isComplete: (p) => p.stepStatus.prompts === 'done',
  },
]

export function stepsForPhase(phase: PhaseId) {
  return STEPS.filter((s) => s.phase === phase)
}

export function getStep(id: string) {
  return STEPS.find((s) => s.id === id)
}
