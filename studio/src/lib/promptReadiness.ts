import type { Project } from '../types/project'
import { fontSubstitute } from '../data/fontCoverage'
import { emptyEnabledModules } from './contentGaps'

export interface PromptReadinessIssue {
  id: string
  severity: 'critical' | 'warn'
  message: string
}

export interface PromptReadiness {
  issues: PromptReadinessIssue[]
  critical: PromptReadinessIssue[]
  ok: boolean
  /** User may override critical gates with “allow ASSUMPTION” — false on Award 2026 */
  canOverride: boolean
  /** Code step needs visual pass first (UI gate) */
  visualReady: boolean
  heroReady: boolean
  /** Award path: skip-visual / ASSUMPTION overrides are forbidden */
  guaranteeLocked: boolean
}

const PLACEHOLDER_PHONE = /^\+7\s*\.?\.?\.?$|^\+7…$/i

export function promptReadiness(project: Project): PromptReadiness {
  const issues: PromptReadinessIssue[] = []
  const award = project.craftTier === 'award-2026'

  const gaps = emptyEnabledModules(project)
  for (const g of gaps) {
    issues.push({
      id: `empty-module:${g}`,
      severity: 'critical',
      message: `Пустой контент модуля «${g}» — в промпте будет MISSING / ASSUMPTION`,
    })
  }

  for (const t of project.targets) {
    const layout = project.layouts[t]
    if (!layout?.wireframe?.length) {
      issues.push({
        id: `wireframe-empty:${t}`,
        severity: 'critical',
        message: `Нет wireframe для ${t}`,
      })
    } else if (!layout.approved) {
      issues.push({
        id: `wireframe-unapproved:${t}`,
        severity: 'critical',
        message: `Wireframe ${t} не утверждён (approve)`,
      })
    }
    if (!layout?.adaptationNotes?.trim()) {
      issues.push({
        id: `adapt:${t}`,
        severity: award ? 'critical' : 'warn',
        message: `Нет adaptation notes для ${t}`,
      })
    }
  }

  const hero = project.heroBrief
  const brandOk = Boolean(hero?.brandSignal?.trim() || project.brand.companyName.trim())
  const headlineOk = Boolean(hero?.headline?.trim())
  const ctaOk = Boolean(hero?.primaryCta?.trim())
  const artOk = Boolean(hero?.artDirectionKeywords?.trim())
  const forbiddenOk = Boolean(hero?.forbiddenInHero?.trim())
  const supportOk = Boolean(hero?.support?.trim())

  if (!brandOk) {
    issues.push({
      id: 'hero-brand',
      severity: 'critical',
      message: 'First-screen: нет brand signal (и нет имени бренда)',
    })
  }
  if (!headlineOk) {
    issues.push({
      id: 'hero-headline',
      severity: 'critical',
      message: 'First-screen: обязателен Headline (H1)',
    })
  }
  if (!ctaOk) {
    issues.push({
      id: 'hero-cta',
      severity: 'critical',
      message: 'First-screen: обязателен Primary CTA',
    })
  }
  if (!artOk) {
    issues.push({
      id: 'hero-art',
      severity: 'critical',
      message: 'First-screen: обязательны Art direction keywords (не «modern/clean»)',
    })
  }
  if (!forbiddenOk) {
    issues.push({
      id: 'hero-forbidden',
      severity: award ? 'critical' : 'warn',
      message: 'First-screen: заполните Forbidden in hero',
    })
  }
  if (!supportOk) {
    issues.push({
      id: 'hero-support',
      severity: award ? 'critical' : 'warn',
      message: 'First-screen: нет support line',
    })
  }

  const heroMod = project.moduleSchema.find((m) => m.key === 'hero' && m.enabled)
  if (heroMod && !heroMod.imagery?.trim() && !heroMod.notes?.trim()) {
    issues.push({
      id: 'hero-imagery',
      severity: award ? 'critical' : 'warn',
      message: 'Модуль hero без imagery/notes — сцена станет пустым бежем',
    })
  }

  for (const [role, font] of [
    ['display', project.tokens.fontDisplay],
    ['body', project.tokens.fontBody],
  ] as const) {
    const sub = fontSubstitute(font, project.meta.language)
    if (sub) {
      issues.push({
        id: `font-subset:${role}`,
        severity: 'warn',
        message: `Шрифт ${font} (${role}) без кириллицы — в промпте подставится ${sub}; лучше сменить токен`,
      })
    }
  }

  if (award) {
    const awardFields: [keyof NonNullable<typeof hero>, string][] = [
      ['atmosphere', 'Award 2026: опишите атмосферу hero — материалы и свет'],
      ['typeTreatment', 'Award 2026: задайте поведение display-типографики (размер/трекинг/кроп)'],
      ['signatureMotion', 'Award 2026: нужен signature motion, доказывающий оффер'],
      ['proofDetail', 'Award 2026: доказательство в визуале (readouts / подписи на объекте)'],
      ['composition', 'Award 2026: выберите композицию hero (floating-object / type-poster / …)'],
      ['themeCommitment', 'Award 2026: зафиксируйте тему (dark / light / flip)'],
    ]
    for (const [key, message] of awardFields) {
      if (!String(hero?.[key] ?? '').trim()) {
        issues.push({ id: `award-${key}`, severity: 'critical', message })
      }
    }
    if (/без\s+(сложн\w*\s+)?анимац|no\s+(complex\s+)?animation/i.test(project.techBrief.constraints)) {
      issues.push({
        id: 'award-motion-constraint',
        severity: 'warn',
        message:
          'Award 2026: в ограничениях «без анимации» — промпт трактует как «без тяжёлых библиотек», лёгкие C6-motion остаются',
      })
    }
    if (!project.awardPrecedents?.length) {
      issues.push({
        id: 'award-precedents',
        severity: 'critical',
        message: 'Award 2026: выберите ≥1 precedent из галереи (Alethia / Voltpile / …)',
      })
    }
    const placeholders = project.samples.filter(
      (s) => /example\.(com|org|net)/i.test(s.url) && !s.steal?.trim(),
    )
    if (placeholders.length) {
      issues.push({
        id: 'award-sample-placeholders',
        severity: 'warn',
        message: `Award 2026: ${placeholders.length} образца с example.com без «что украсть» — в PRECEDENT MAP пойдёт только галерея`,
      })
    }
  }

  if (!project.samples.length && !award) {
    issues.push({
      id: 'samples',
      severity: 'warn',
      message: 'Нет visual samples — layout precedent в промпте будет пустым',
    })
  }

  const c = project.contacts
  if (c) {
    const phone = c.phone.trim()
    if (phone && PLACEHOLDER_PHONE.test(phone)) {
      issues.push({
        id: 'phone-placeholder',
        severity: 'critical',
        message: 'Телефон-плейсхолдер «+7…» запрещён — укажите полный пример или очистите поле',
      })
    }
    const anyChannel = [c.phone, c.email, c.telegram, c.whatsapp].some((x) => x.trim())
    if (!anyChannel && !c.hideIncomplete) {
      issues.push({
        id: 'contacts-empty',
        severity: award ? 'critical' : 'warn',
        message: 'Контакты пусты — заполните каналы или включите «скрывать пустые»',
      })
    }
  }

  if (!project.brand.companyName.trim()) {
    issues.push({
      id: 'brand',
      severity: 'critical',
      message: 'Не задано имя бренда',
    })
  }

  const critical = issues.filter((i) => i.severity === 'critical')
  const awardHeroOk =
    !award ||
    Boolean(
      hero?.atmosphere?.trim() &&
        hero?.typeTreatment?.trim() &&
        hero?.signatureMotion?.trim() &&
        hero?.proofDetail?.trim() &&
        hero?.composition &&
        hero?.themeCommitment,
    )
  const heroReady =
    brandOk && headlineOk && ctaOk && artOk && (!award || (supportOk && forbiddenOk && awardHeroOk))
  return {
    issues,
    critical,
    ok: critical.length === 0,
    canOverride: !award,
    guaranteeLocked: award,
    visualReady: heroReady && project.targets.every((t) => project.layouts[t]?.approved),
    heroReady,
  }
}

/** Map readiness issue id → studio step id for one-click navigation */
export function readinessIssueStepId(issueId: string): string {
  if (issueId.startsWith('empty-module:')) return 'content'
  if (issueId.startsWith('wireframe-') || issueId.startsWith('adapt:')) return 'wireframe'
  if (issueId.startsWith('hero-') || issueId.startsWith('award-')) {
    if (issueId === 'award-precedents') return 'samples'
    if (issueId === 'award-motion-constraint') return 'brief'
    if (issueId === 'award-sample-placeholders') return 'samples'
    return 'hero'
  }
  if (issueId.startsWith('font-subset:')) return 'tokens'
  if (issueId === 'phone-placeholder' || issueId === 'contacts-empty') return 'contactsChannels'
  if (issueId === 'brand') return 'brand'
  if (issueId === 'samples') return 'samples'
  return 'prompts'
}
