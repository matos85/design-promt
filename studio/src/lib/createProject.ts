import { A11Y_CHECKLIST, ERROR_CHECKLIST, SELLING_CHECKLIST } from '../data/checklists'
import { DEFAULT_AWARD_PRECEDENT_IDS } from '../data/awardPrecedents'
import { CONTENT_TEMPLATES, DEFAULT_MODULE_SCHEMA, SITE_TYPE_MODULE_HINTS } from '../data/modules'
import type { LayoutSpec, Project, SiteType, TargetId } from '../types/project'
import { createEmptyLayout, defaultContacts, defaultHeroBrief } from '../types/project'
import { uid } from './id'

export function defaultTokens() {
  return {
    primary: '#0F3D3E',
    secondary: '#1A5F61',
    background: '#F4F7F5',
    surface: '#FFFFFF',
    text: '#14221F',
    accent: '#D97706',
    fontDisplay: 'Literata',
    fontBody: 'Onest',
    radius: '8px',
    spacingBase: '8px',
    mobileTapMin: '44px',
  }
}

export function createProject(partial?: Partial<Project['meta']>): Project {
  const now = new Date().toISOString()
  const base: Project = {
    id: uid('proj'),
    meta: {
      name: partial?.name ?? '',
      niche: partial?.niche ?? '',
      language: partial?.language ?? 'ru',
      createdAt: now,
      updatedAt: now,
    },
    goal: {
      primaryGoal: '',
      conversionKpi: '',
      offerType: 'lead',
      offerText: '',
    },
    journey: [
      {
        id: uid('j'),
        title: 'Узнал о проблеме / потребности',
        pain: '',
        objection: '',
        moduleKey: '',
        ctaHint: '',
      },
      {
        id: uid('j'),
        title: 'Ищет решение в поиске / рекламе',
        pain: '',
        objection: '',
        moduleKey: 'hero',
        ctaHint: '',
      },
      {
        id: uid('j'),
        title: 'Сравнивает варианты на сайте',
        pain: '',
        objection: '',
        moduleKey: 'pricing',
        ctaHint: '',
      },
      {
        id: uid('j'),
        title: 'Оставляет заявку / покупает',
        pain: '',
        objection: '',
        moduleKey: 'cta_form',
        ctaHint: '',
      },
    ],
    errorChecklist: ERROR_CHECKLIST.map((c) => ({ ...c })),
    siteType: '',
    targets: ['desktop', 'mobile'],
    layoutStrategy: 'responsive',
    techBrief: {
      summary: '',
      audience: '',
      functional: '',
      content: '',
      integrations: '',
      constraints: '',
      devicesBlock: syncDevicesBlock({
        targets: ['desktop', 'mobile'],
        layoutStrategy: 'responsive',
      } as Project),
    },
    competitors: [],
    samples: [],
    semantics: [],
    contentModules: [],
    pages: [{ id: uid('page'), title: 'Главная', parentId: null }],
    moduleSchema: DEFAULT_MODULE_SCHEMA.map((m) => ({
      id: uid('mod'),
      key: m.key,
      title: m.title,
      enabled: false,
      notes: '',
      imagery: '',
    })),
    layouts: {
      desktop: createEmptyLayout(),
      mobile: createEmptyLayout(),
    },
    brand: { companyName: '', logoNotes: '', tone: '' },
    tokens: defaultTokens(),
    a11yChecklist: A11Y_CHECKLIST.map((c) => ({ ...c })),
    components: [
      { id: uid('cmp'), name: 'Header', description: 'Лого, меню, контакты, CTA', states: 'default / sticky / mobile-burger', targetNotes: '' },
      { id: uid('cmp'), name: 'PrimaryButton', description: 'Основной CTA', states: 'default / hover / disabled', targetNotes: 'min 44px на mobile' },
      { id: uid('cmp'), name: 'ProductCard', description: 'Карточка товара/услуги', states: 'default / hover / selected', targetNotes: '' },
      { id: uid('cmp'), name: 'LeadForm', description: 'Форма заявки', states: 'empty / error / success', targetNotes: '' },
      { id: uid('cmp'), name: 'Footer', description: 'Подвал с навигацией и юр.инфо', states: 'default', targetNotes: '' },
    ],
    sellingChecklist: SELLING_CHECKLIST.map((c) => ({ ...c })),
    handoffNotes: '',
    heroBrief: defaultHeroBrief(),
    contacts: defaultContacts(),
    craftTier: 'award-2026',
    awardPrecedents: [...DEFAULT_AWARD_PRECEDENT_IDS],
    stepStatus: {},
    currentStepId: 'start',
  }
  return base
}

/** Backfill fields for projects saved before quality-leap schema */
export function normalizeProject(raw: Project): Project {
  const p = raw as Project & { heroBrief?: Project['heroBrief']; contacts?: Project['contacts'] }
  const craftTier = p.craftTier ?? 'award-2026'
  return {
    ...p,
    heroBrief: { ...defaultHeroBrief(), ...(p.heroBrief ?? {}) },
    contacts: { ...defaultContacts(), ...(p.contacts ?? {}) },
    craftTier,
    awardPrecedents:
      p.awardPrecedents?.length
        ? p.awardPrecedents
        : craftTier === 'award-2026'
          ? [...DEFAULT_AWARD_PRECEDENT_IDS]
          : [],
    samples: (p.samples ?? []).map((s) => ({ ...s, steal: s.steal ?? '' })),
    journey: (p.journey ?? []).map((j) => ({
      ...j,
      moduleKey: j.moduleKey ?? '',
      ctaHint: j.ctaHint ?? '',
    })),
    moduleSchema: (p.moduleSchema ?? []).map((m) => ({
      ...m,
      notes: m.notes ?? '',
      imagery: m.imagery ?? '',
    })),
  }
}

export function applySiteTypeDefaults(project: Project, siteType: SiteType): Project {
  const enabled = new Set(SITE_TYPE_MODULE_HINTS[siteType] ?? SITE_TYPE_MODULE_HINTS.other)
  const prevByKey = new Map(project.moduleSchema.map((m) => [m.key, m]))
  const prevContent = new Map(project.contentModules.map((c) => [c.key, c]))

  const moduleSchema = DEFAULT_MODULE_SCHEMA.map((m) => {
    const prev = prevByKey.get(m.key)
    return {
      id: prev?.id ?? uid('mod'),
      key: m.key,
      title: m.title,
      enabled: enabled.has(m.key),
      notes: prev?.notes ?? '',
      imagery: prev?.imagery ?? '',
    }
  })

  const contentModules = moduleSchema
    .filter((m) => m.enabled)
    .map((m) => {
      const prev = prevContent.get(m.key)
      const tpl = CONTENT_TEMPLATES[m.key]
      return {
        id: prev?.id ?? uid('cnt'),
        key: m.key,
        title: prev?.title || tpl?.title || m.title,
        body: prev?.body ?? '',
        cta: prev?.cta ?? tpl?.cta ?? '',
      }
    })

  return { ...project, siteType, moduleSchema, contentModules }
}

/** True if changing site type would discard filled module notes/content */
export function siteTypeChangeWouldLoseContent(project: Project): boolean {
  const hasNotes = project.moduleSchema.some((m) => m.notes?.trim() || m.imagery?.trim())
  const hasBodies = project.contentModules.some((c) => c.body?.trim())
  return hasNotes || hasBodies
}

export function syncLayoutsForTargets(project: Project): Project {
  const layouts: Project['layouts'] = { ...project.layouts }
  for (const t of project.targets) {
    if (!layouts[t]) layouts[t] = createEmptyLayout()
  }
  for (const key of Object.keys(layouts) as TargetId[]) {
    if (!project.targets.includes(key)) {
      // keep data but unused; or delete — keep for undo friendliness
    }
  }
  return { ...project, layouts }
}

export function seedWireframeFromSchema(project: Project, target: TargetId): LayoutSpec {
  const existing = project.layouts[target] ?? createEmptyLayout()
  const blocks = project.moduleSchema
    .filter((m) => m.enabled)
    .map((m) => ({
      id: uid('wf'),
      moduleKey: m.key,
      title: m.title,
      note: m.notes,
    }))
  return { ...existing, wireframe: blocks }
}

export function syncDevicesBlock(project: Project): string {
  const list = project.targets.join(', ')
  return `Целевые поверхности: ${list}. Стратегия: ${project.layoutStrategy === 'responsive' ? 'responsive (общая структура + адаптация)' : 'separate (отдельные раскладки на target)'}.`
}

/** Синхронизирует contentModules с включёнными модулями схемы, не затирая уже введённый текст */
export function syncContentWithSchema(project: Project): Project {
  const byKey = new Map(project.contentModules.map((c) => [c.key, c]))
  const contentModules = project.moduleSchema
    .filter((m) => m.enabled)
    .map((m) => {
      const existing = byKey.get(m.key)
      if (existing) return { ...existing, title: existing.title || m.title }
      const tpl = CONTENT_TEMPLATES[m.key]
      return {
        id: uid('cnt'),
        key: m.key,
        title: tpl?.title ?? m.title,
        body: '',
        cta: tpl?.cta ?? '',
      }
    })
  return { ...project, contentModules }
}

export function moveModule(project: Project, id: string, dir: -1 | 1): Project {
  const list = [...project.moduleSchema]
  const idx = list.findIndex((m) => m.id === id)
  if (idx < 0) return project
  const next = idx + dir
  if (next < 0 || next >= list.length) return project
  ;[list[idx], list[next]] = [list[next], list[idx]]
  return syncContentWithSchema({ ...project, moduleSchema: list })
}
