import { ERROR_CHECKLIST } from '../data/checklists'
import type { Project, TargetId } from '../types/project'
import { TARGET_HINTS, TARGET_LABELS } from '../types/project'
import { fontSubstitute } from '../data/fontCoverage'
import { emptyEnabledModules } from './contentGaps'
import {
  awardSectionPlan,
  compileApprovedVisualSpec,
  componentsBlock,
  contactsBlock,
  conversionPathBlock,
  craftAcceptance2026,
  firstViewportAcceptance,
  guaranteeLoop2026,
  heroSpecBlock,
  isAwardTier,
  precedentMapBlock,
  qualityKernel,
} from './promptKernel'

/** Acceptance block(s) for OUTPUT sections: first viewport + award craft score */
function acceptance(p: Project): string {
  return isAwardTier(p)
    ? `${firstViewportAcceptance()}\n\n${craftAcceptance2026()}\n\n${guaranteeLoop2026()}`
    : firstViewportAcceptance()
}

/** Award tier: visual step must hand over a buildable storyboard, not adjectives */
function awardVisualOutput(p: Project): string {
  if (!isAwardTier(p)) return ''
  return `
${awardSectionPlan(p)}

${precedentMapBlock(p)}

AWARD VISUAL DELIVERABLE (in addition to the format below):
- HERO STORYBOARD: z-ordered layer list (ground → subject → satellites → type → nav) with sizes in vw/svh, light direction, grain %, which glyphs of the display type overlap the subject.
- TYPE SPECIMEN: display + mono + body with px/clamp sizes, tracking, line-height.
- ACCENT LEDGER: list the ≤5 places the accent appears.
- MOTION SCRIPT: 3–5 motions → trigger → duration/easing → product claim proven.
- SECTION BOARD: per section — archetype, column split, background tone, macro moment (yes/no), precedent.
- IMAGE PROMPTS: 3–5 ready-to-run image-generation prompts (hero subject, ≥2 macros, people/place if about is enabled): subject, materials, light direction + colour temperature, lens/camera, background colour = --ground hex, aspect ratio, «no text, no logos». The code step renders them if it has an image tool.
`
}

export type PromptMode = 'single-target' | 'all-targets-separate' | 'combo-responsive'

export interface PromptPackItem {
  id: string
  title: string
  target?: TargetId | 'all'
  body: string
  /** Pipeline stage for UI ordering hints */
  stage?: 'system' | 'visual' | 'code' | 'a11y' | 'fix' | 'builder'
}

function fontLine(font: string, lang: string): string {
  const sub = fontSubstitute(font, lang)
  return sub
    ? `${font} — NO Cyrillic subset: set «${lang}» copy in ${sub} (same role/character); ${font} only for Latin/digits`
    : font
}

function tokensBlock(p: Project): string {
  const t = p.tokens
  const lang = p.meta.language
  return `Design tokens:
- primary: ${t.primary}
- secondary: ${t.secondary}
- background: ${t.background}
- surface: ${t.surface}
- text: ${t.text}
- accent: ${t.accent}
- display font: ${fontLine(t.fontDisplay, lang)}
- body font: ${fontLine(t.fontBody, lang)}
- radius: ${t.radius}
- spacing base: ${t.spacingBase}
- mobile min tap: ${t.mobileTapMin}`
}

function modulesBlock(p: Project): string {
  return p.moduleSchema
    .filter((m) => m.enabled)
    .map((m, i) => {
      const content = p.contentModules.find((c) => c.key === m.key)
      const body = content?.body?.trim()
      return `${i + 1}. ${m.title} (${m.key})
   Content: ${body || '[MISSING — fill content module before final design]'}
   CTA: ${content?.cta?.trim() || '—'}
   Notes: ${m.notes || '—'}
   Imagery: ${m.imagery || '—'}`
    })
    .join('\n')
}

function techBriefBlock(p: Project): string {
  const t = p.techBrief
  return `Tech brief:
- summary: ${t.summary || '—'}
- audience: ${t.audience || '—'}
- functional: ${t.functional || '—'}
- content: ${t.content || '—'}
- integrations: ${t.integrations || '—'}
- constraints: ${t.constraints || '—'}
- devices: ${t.devicesBlock || '—'}`
}

function researchBlock(p: Project): string {
  const comps = p.competitors
    .map((c) => {
      const url = c.url?.trim() ? ` ${c.url.trim()}` : ''
      const notes = c.notes?.trim() ? `; notes: ${c.notes.trim()}` : ''
      return `- ${c.name || 'Competitor'}${url}: take «${c.take || '—'}»; avoid «${c.avoid || '—'}»${notes}`
    })
    .join('\n')
  const sem = p.semantics
    .map((s) => `- «${s.query}» → ${s.pageHint || '—'}`)
    .join('\n')
  const samples = p.samples
    .map((s) => {
      const url = s.url?.trim() ? ` ${s.url.trim()}` : ''
      const steal = s.steal?.trim() ? `\n   STEAL: ${s.steal.trim()}` : ''
      return `- LAYOUT PRECEDENT: ${s.title || 'sample'}${url} [${s.target}] tags:${s.tags || '—'}; ${s.notes || ''}${steal}
   Repeat grid / hierarchy / section rhythm from this reference. Do NOT copy palette, fonts, or marketing copy.
   Differentiate using competitors.avoid above.`
    })
    .join('\n')
  return `Competitors:
${comps || '—'}

Semantic intents (H1 should echo primary query intent):
${sem || '—'}

Visual samples (layout precedents — structure only):
${samples || '—'}`
}

function a11yBlock(p: Project): string {
  return (
    p.a11yChecklist
      .filter((c) => c.checked)
      .map((c) => `- ${c.label}`)
      .join('\n') || '- Follow WCAG AA as baseline'
  )
}

/** Full error checklist as avoid-list; user-checked items marked PRIORITY */
function errorsBlock(p: Project): string {
  const checked = new Set(p.errorChecklist.filter((c) => c.checked).map((c) => c.label))
  const source = ERROR_CHECKLIST.length ? ERROR_CHECKLIST : p.errorChecklist
  return source
    .map((c) => {
      const label = c.label
      const pri = checked.has(label) ? ' [PRIORITY — flagged in studio]' : ''
      return `- Avoid: ${label}${pri}`
    })
    .join('\n')
}

function sellingBlock(p: Project): string {
  const checked = p.sellingChecklist.filter((c) => c.checked)
  if (!checked.length) return '—'
  return checked.map((c) => `- ${c.label}`).join('\n')
}

function gapsBlock(p: Project): string {
  const gaps = emptyEnabledModules(p)
  if (!gaps.length) return ''
  return `
DATA GAPS (resolve or invent carefully, mark as assumptions):
${gaps.map((g) => `- Empty content for enabled module: ${g}`).join('\n')}
`
}

function commonPreamble(p: Project): string {
  const handoff = p.handoffNotes?.trim()
    ? `\nHandoff notes:\n${p.handoffNotes.trim()}\n`
    : ''
  const role = isAwardTier(p)
    ? `You are an award-level art director + creative developer (DesignRush / Awwwards SOTD calibre) who also owns conversion. Craft tier: AWARD 2026 — a competent template is a FAIL.`
    : `You are a senior product designer + conversion-focused web designer.`
  return `${role}
Project: ${p.meta.name} (${p.meta.niche})
Language of UI copy: ${p.meta.language}
Site type: ${p.siteType}
Brand: ${p.brand.companyName}. Tone: ${p.brand.tone}. Logo notes: ${p.brand.logoNotes || '—'}
Primary goal: ${p.goal.primaryGoal}
Conversion KPI: ${p.goal.conversionKpi}
Offer type: ${p.goal.offerType || '—'}
Offer: ${p.goal.offerText}
Layout strategy: ${p.layoutStrategy}
Active targets: ${p.targets.map((t) => `${TARGET_LABELS[t]} (${TARGET_HINTS[t]})`).join(', ')}

${techBriefBlock(p)}

${tokensBlock(p)}

HERO SPEC (first screen contract):
${heroSpecBlock(p)}

Conversion path (journey → module → CTA):
${conversionPathBlock(p)}

Contact channels:
${contactsBlock(p)}

Research notes:
${researchBlock(p)}

Enabled homepage modules in order (do not reorder unless asked):
${modulesBlock(p)}
${gapsBlock(p)}
Selling checklist (acceptance — checked in studio):
${sellingBlock(p)}

Accessibility requirements:
${a11yBlock(p)}

Conversion constraints (do NOT violate):
${errorsBlock(p)}
${handoff}`
}

export function targetLayoutNotes(p: Project, t: TargetId): string {
  const layout = p.layouts[t]
  if (!layout) return 'No layout notes.'
  const pages = p.pages
    .map((pg) => `- ${pg.title.trim()}: ${layout.pageNotes[pg.id] || '—'}`)
    .join('\n')
  const wf = layout.wireframe
    .map((b, i) => {
      const key = b.moduleKey ? ` [${b.moduleKey}]` : ''
      return `${i + 1}. ${b.title}${key}${b.note ? ` — ${b.note}` : ''}`
    })
    .join('\n')
  const approved = layout.approved ? 'yes' : 'NO — treat as draft'
  return `Wireframe approved: ${approved}
Wireframe order:
${wf || '—'}

Adaptation / separate notes:
${layout.adaptationNotes || '—'}

Page specs:
${pages}`
}

function allTargetsLayoutContract(p: Project): string {
  return p.targets.map((t) => `### ${TARGET_LABELS[t]}\n${targetLayoutNotes(p, t)}`).join('\n\n')
}

function visualPrompt(p: Project, t: TargetId): string {
  return `${commonPreamble(p)}

${qualityKernel(p, 'composition')}

TASK: Design the homepage visual layout for TARGET = ${TARGET_LABELS[t]} (${TARGET_HINTS[t]}) only.
Do not design other breakpoints in this response.
Produce an APPROVED VISUAL SPEC the implementer can follow section-by-section.

${targetLayoutNotes(p, t)}

Components to respect:
${componentsBlock(p)}
${awardVisualOutput(p)}
OUTPUT FORMAT:
1) Short art direction (3–5 bullets) using named aesthetics (not vague “modern/clean”)
2) APPROVED VISUAL SPEC: section-by-section (structure, hierarchy, density tight|airy|full-bleed, imagery)
3) Explicit CTA placement mapped to conversion path
4) Notes for developer (sizes, grid, sticky header, motion)
5) ${acceptance(p)}
`
}

function comboPrompt(p: Project): string {
  return `${commonPreamble(p)}

${qualityKernel(p, 'composition')}

TASK: Design a coherent responsive system for ALL active targets together: ${p.targets.join(', ')}.
Describe how each homepage module adapts across breakpoints. Strategy=${p.layoutStrategy}.
Output must be usable as APPROVED VISUAL SPEC for the code step.

${allTargetsLayoutContract(p)}

Components to respect:
${componentsBlock(p)}
${awardVisualOutput(p)}
OUTPUT FORMAT:
1) Shared design system summary + art direction keywords
2) Per-breakpoint layout differences table
3) Homepage section flow for each target (density + imagery)
4) Edge cases (menu, forms, cards, sticky CTA)
5) ${acceptance(p)}
`
}

function systemPrompt(p: Project): string {
  return `${commonPreamble(p)}

${qualityKernel(p, 'system')}

TASK: Produce a compact design system / UI kit description for this project.

Components:
${componentsBlock(p)}

OUTPUT FORMAT:
- Color roles (incl. --accent-cta if white-on-accent fails contrast)
- Typography scale
- Spacing & radius
- Component specs (props/states)
- Do / Don't (must reflect Quality Kernel)${isAwardTier(p) ? `
- Display type specimen (clamp sizes, tracking, line-height) + mono label style
- Ground / texture recipe (gradient stops, grain %, vignette) and accent ledger (≤5 uses)
- Motion tokens (durations, easings) + reduced-motion fallbacks` : ''}
`
}

function codePrompt(p: Project): string {
  return `${commonPreamble(p)}

${qualityKernel(p, 'enforce')}

TASK: Implement a production-quality semantic HTML + CSS landing (multi-file folder OR single-file React) for targets: ${p.targets.join(', ')}.
Use CSS variables from the tokens. Mobile-first if mobile is included. Respect module order exactly.
Copy language: ${p.meta.language}. Do NOT invent a different brand, palette, or offer.
You MUST implement the APPROVED VISUAL SPEC below (compiled from studio). Do not invent a generic SaaS layout that ignores it.
If a separate visual-step answer exists, merge it with this spec — never drop brand-first hero or section densities.
${isAwardTier(p) ? `\n${guaranteeLoop2026()}\nFailure to run the screenshot→score→rewrite loop is a Critical defect.\n` : ''}

Pages in IA:
${p.pages.map((pg) => `- ${pg.title.trim()}`).join('\n')}

${compileApprovedVisualSpec(p)}

APPROVED LAYOUT CONTRACT (per target):
${allTargetsLayoutContract(p)}

Components:
${componentsBlock(p)}

OUTPUT FORMAT:
1) Multi-file static site folder preferred: index.html + inner pages from IA + css/ + js/ + assets/
2) HTML comments marking each module section (and ASSUMPTION blocks)
3) Responsive breakpoints matching targets; verify mentally at each active target width
4) Short README: how to open locally + list of assumptions + FIRST VIEWPORT checklist results${isAwardTier(p) ? ' + CRAFT ACCEPTANCE 2026 score table + motion → claim list' : ''}
5) ${acceptance(p)}
`
}

function a11yReviewPrompt(p: Project): string {
  return `${commonPreamble(p)}

${qualityKernel(p, 'review')}

TASK: Review a proposed web design/code for accessibility and conversion risks.
Focus on active targets: ${p.targets.join(', ')}.
Any Quality Kernel violation that hurts CTA contrast, contacts, or hero clutter is Critical.

Checklist to verify:
${a11yBlock(p)}

OUTPUT FORMAT:
- Critical issues (MUST PATCH — numbered)
- Medium issues
- Quick fixes
`
}

function codeFixPrompt(p: Project): string {
  return `${commonPreamble(p)}

${qualityKernel(p, 'enforce')}

TASK: Patch an existing landing implementation using the a11y + conversion review.
You will receive (or assume pasted below) Critical / Medium issues from the previous a11y step.

MUST PATCH section (fill from a11y Critical list — if empty, re-audit against Quality Kernel and fix any Critical gaps):
1. …
2. …

Rules:
- Do NOT redesign from scratch unless a Critical issue requires structural change.
- Preserve brand tokens, module order, and HERO SPEC.
- After fixes, re-check CTA contrast ≥4.5:1, contact deep links, form aria-invalid, mobile focus trap.

Layout contract reminder:
${allTargetsLayoutContract(p)}

OUTPUT FORMAT:
1) Updated multi-file site (or clear file-by-file diffs)
2) Checklist of Critical items → fixed / N/A
3) Remaining Medium deferred (if any)
4) Re-run: ${acceptance(p)}
`
}

function tildaPrompt(p: Project): string {
  return `${commonPreamble(p)}

TASK: Map the module schema to Tilda (or similar site builder) blocks and describe how to assemble the homepage.
Targets: ${p.targets.join(', ')}, strategy: ${p.layoutStrategy}.
Respect HERO SPEC and Quality Kernel composition rules even in a builder.

OUTPUT FORMAT:
- Ordered list: module → Tilda block type → settings
- Zero-block tips where needed
- Mobile adjustments
`
}

export function buildPromptPack(
  project: Project,
  mode: PromptMode,
  singleTarget?: TargetId,
): PromptPackItem[] {
  const items: PromptPackItem[] = [
    {
      id: 'system',
      title: 'Дизайн-система / UI kit',
      target: 'all',
      stage: 'system',
      body: systemPrompt(project),
    },
  ]

  if (mode === 'single-target') {
    const t =
      singleTarget && project.targets.includes(singleTarget)
        ? singleTarget
        : project.targets[0]
    if (t) {
      items.push({
        id: `visual-${t}`,
        title: `Визуал главной — ${TARGET_LABELS[t]}`,
        target: t,
        stage: 'visual',
        body: visualPrompt(project, t),
      })
    }
  } else if (mode === 'all-targets-separate') {
    for (const t of project.targets) {
      items.push({
        id: `visual-${t}`,
        title: `Визуал главной — ${TARGET_LABELS[t]}`,
        target: t,
        stage: 'visual',
        body: visualPrompt(project, t),
      })
    }
  } else {
    items.push({
      id: 'visual-combo',
      title: 'Визуал — комбинация targets',
      target: 'all',
      stage: 'visual',
      body: comboPrompt(project),
    })
  }

  items.push(
    {
      id: 'code',
      title: 'HTML/CSS или React-лендинг',
      target: 'all',
      stage: 'code',
      body: codePrompt(project),
    },
    {
      id: 'a11y',
      title: 'A11y + conversion review',
      target: 'all',
      stage: 'a11y',
      body: a11yReviewPrompt(project),
    },
    {
      id: 'code-fix',
      title: 'Code fix pass (после a11y)',
      target: 'all',
      stage: 'fix',
      body: codeFixPrompt(project),
    },
    {
      id: 'tilda',
      title: 'Сборка на Тильде / конструкторе',
      target: 'all',
      stage: 'builder',
      body: tildaPrompt(project),
    },
  )

  return items
}
