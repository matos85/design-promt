import { STEPS } from '../data/steps'
import type { LayoutStrategy, Project, SiteType, TargetId } from '../types/project'
import { ALL_TARGETS } from '../types/project'
import { emptyEnabledModules } from './contentGaps'
import { applySiteTypeDefaults, createProject, syncLayoutsForTargets } from './createProject'
import { buildPromptPack, type PromptMode } from './prompts'

export { emptyEnabledModules }

export function projectHealth(project: Project) {
  const incomplete = STEPS.filter(
    (s) => !s.isComplete(project) && project.stepStatus[s.id] !== 'done',
  )
  const emptyModules = emptyEnabledModules(project)
  const missingAdapt = project.targets.filter((t) => !project.layouts[t]?.adaptationNotes?.trim())
  const unapproved = project.targets.filter((t) => !project.layouts[t]?.approved)
  return {
    incompleteSteps: incomplete.map((s) => s.id),
    emptyModules,
    missingAdapt,
    unapproved,
    ok:
      incomplete.length === 0 &&
      emptyModules.length === 0 &&
      missingAdapt.length === 0 &&
      unapproved.length === 0,
  }
}

/** Комбинаторный прогон: targets × strategy × siteType не должны ронять промпты */
export function runComboSmoke(): { name: string; ok: boolean; error?: string }[] {
  const results: { name: string; ok: boolean; error?: string }[] = []
  const siteTypes: SiteType[] = ['landing', 'corporate', 'shop', 'other']
  const strategies: LayoutStrategy[] = ['responsive', 'separate']
  const targetCombos: TargetId[][] = [
    ['desktop'],
    ['mobile'],
    ['tablet'],
    ['desktop', 'mobile'],
    ['desktop', 'tablet'],
    ['tablet', 'mobile'],
    ['desktop', 'tablet', 'mobile'],
  ]
  const modes: PromptMode[] = ['single-target', 'all-targets-separate', 'combo-responsive']

  for (const siteType of siteTypes) {
    for (const strategy of strategies) {
      for (const targets of targetCombos) {
        const name = `${siteType}|${strategy}|${targets.join('+')}`
        try {
          const project = fakeMinimalProject(siteType, strategy, targets)
          for (const mode of modes) {
            const pack = buildPromptPack(project, mode, targets[0])
            if (!pack.length) throw new Error(`empty pack for ${mode}`)
            for (const item of pack) {
              if (!item.body.includes(project.meta.name)) {
                throw new Error(`prompt missing project name: ${item.id}`)
              }
              if (mode === 'all-targets-separate' && item.id.startsWith('visual-')) {
                const t = item.target
                if (t && t !== 'all' && !targets.includes(t)) {
                  throw new Error(`visual for inactive target ${t}`)
                }
              }
            }
            const code = pack.find((i) => i.id === 'code')
            if (!code?.body.includes('QUALITY KERNEL')) {
              throw new Error('code prompt missing QUALITY KERNEL')
            }
            if (!code.body.includes('Wireframe order')) {
              throw new Error('code prompt missing wireframe contract')
            }
            if (!code.body.includes('APPROVED VISUAL SPEC')) {
              throw new Error('code prompt missing APPROVED VISUAL SPEC')
            }
            if (!code.body.includes('FIRST VIEWPORT ACCEPTANCE')) {
              throw new Error('code prompt missing FIRST VIEWPORT ACCEPTANCE')
            }
            if (!pack.some((i) => i.id === 'code-fix')) {
              throw new Error('pack missing code-fix')
            }
            const visual = pack.find((i) => i.stage === 'visual')
            if (visual && !visual.body.includes('QUALITY KERNEL')) {
              throw new Error('visual prompt missing QUALITY KERNEL')
            }
          }
          const award: Project = { ...project, craftTier: 'award-2026' }
          for (const mode of modes) {
            const pack = buildPromptPack(award, mode, targets[0])
            for (const id of ['code', 'system']) {
              if (!pack.find((i) => i.id === id)?.body.includes('CRAFT BAR 2026')) {
                throw new Error(`award ${mode}: ${id} missing CRAFT BAR 2026`)
              }
            }
            const code = pack.find((i) => i.id === 'code')!
            if (!code.body.includes('CRAFT ACCEPTANCE 2026') || !code.body.includes('PRECEDENT MAP')) {
              throw new Error(`award ${mode}: code missing craft acceptance / precedent map`)
            }
            if (!code.body.includes('GUARANTEE LOOP 2026')) {
              throw new Error(`award ${mode}: code missing GUARANTEE LOOP 2026`)
            }
            for (const v of pack.filter((i) => i.stage === 'visual')) {
              if (!v.body.includes('HERO STORYBOARD')) {
                throw new Error(`award ${mode}: ${v.id} missing HERO STORYBOARD`)
              }
              if (!v.body.includes('GUARANTEE LOOP 2026')) {
                throw new Error(`award ${mode}: ${v.id} missing GUARANTEE LOOP 2026`)
              }
            }
          }
          if (buildPromptPack(project, 'combo-responsive').some((i) => i.body.includes('CRAFT BAR 2026'))) {
            throw new Error('conversion tier leaked CRAFT BAR 2026')
          }
          const foreign = ALL_TARGETS.filter((t) => !targets.includes(t))
          for (const t of foreign) {
            if (project.targets.includes(t)) throw new Error('foreign target in project.targets')
          }
          results.push({ name, ok: true })
        } catch (e) {
          results.push({ name, ok: false, error: e instanceof Error ? e.message : String(e) })
        }
      }
    }
  }
  return results
}

function fakeMinimalProject(
  siteType: SiteType,
  strategy: LayoutStrategy,
  targets: TargetId[],
): Project {
  let p = createProject({ name: 'Smoke', niche: 'test' })
  p = applySiteTypeDefaults(p, siteType)
  p = {
    ...p,
    craftTier: 'conversion',
    awardPrecedents: [],
    targets,
    layoutStrategy: strategy,
    goal: {
      primaryGoal: 'goal',
      conversionKpi: 'kpi',
      offerType: 'lead',
      offerText: 'offer',
    },
    techBrief: {
      ...p.techBrief,
      summary: 's',
      audience: 'a',
      devicesBlock: targets.join(','),
    },
    brand: { companyName: 'Brand', tone: 'tone', logoNotes: 'logo' },
    heroBrief: {
      brandSignal: 'Brand',
      headline: 'Headline for smoke',
      support: 'Support line',
      primaryCta: 'Order',
      visualType: 'product-scene',
      forbiddenInHero: 'stats',
      artDirectionKeywords: 'editorial product',
      composition: '',
      themeCommitment: '',
      atmosphere: '',
      typeTreatment: '',
      signatureMotion: '',
      proofDetail: '',
    },
    contacts: {
      phone: '+7 900 000-00-00',
      email: 'hello@example.com',
      telegram: 't.me/example',
      whatsapp: '',
      hideIncomplete: true,
    },
  }
  p = syncLayoutsForTargets(p)
  for (const t of targets) {
    const layout = p.layouts[t]!
    p.layouts[t] = {
      ...layout,
      approved: true,
      adaptationNotes: `adapt ${t}`,
      wireframe: p.moduleSchema
        .filter((m) => m.enabled)
        .map((m, i) => ({
          id: `wf${i}`,
          moduleKey: m.key,
          title: m.title,
          note: '',
        })),
      pageNotes: Object.fromEntries(p.pages.map((pg) => [pg.id, `spec ${pg.title} ${t}`])),
    }
  }
  p = {
    ...p,
    contentModules: p.contentModules.map((c) => ({
      ...c,
      body: c.body || `content ${c.key}`,
      cta: c.cta || 'CTA',
    })),
  }
  return p
}
