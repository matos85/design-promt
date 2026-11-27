import {
  AWARD_PRECEDENTS,
  AWARD_SECTION_ARCHETYPES,
  DEFAULT_AWARD_PRECEDENT_IDS,
} from '../data/awardPrecedents'
import { fontSubstitute } from '../data/fontCoverage'
import type { HeroComposition, Project, TargetId, ThemeCommitment } from '../types/project'
import { TARGET_LABELS } from '../types/project'

export type KernelEmphasis = 'composition' | 'system' | 'enforce' | 'review'

/** Token font, or its Cyrillic-capable substitute when the copy language needs it */
export function faceFor(font: string, p: Project): string {
  const sub = fontSubstitute(font, p.meta.language)
  return sub ? `${sub} (substitute for ${font}: no Cyrillic)` : font
}

export function isAwardTier(p: Project): boolean {
  return p.craftTier === 'award-2026'
}

const COMPOSITION_RECIPES: Record<Exclude<HeroComposition, ''>, string> = {
  'floating-object':
    'FLOATING OBJECT — one hero subject suspended mid-viewport (≈45–60% of viewport height), 2–3 satellite fragments at other depths/blur, display type anchored to one edge and overlapping the subject’s bounding box',
  'type-poster':
    'TYPE POSTER — wordmark/H1 is the visual (≥18vw, may run as a marquee band); product render sits on/through the type',
  'full-bleed-scene':
    'FULL-BLEED SCENE — illustrated environment edge to edge (no column split); copy sits in a quiet zone of the scene, not in a separate panel',
  'asymmetric-editorial':
    'ASYMMETRIC EDITORIAL — 12-col with 7/5 or 8/4 split, type crossing the gutter into the visual, visual bleeds off the right edge',
}

function hexToRgb(hex: string): [number, number, number] | null {
  const m = hex.trim().replace('#', '')
  const full = m.length === 3 ? m.split('').map((c) => c + c).join('') : m
  if (!/^[0-9a-f]{6}$/i.test(full)) return null
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as [number, number, number]
}

/** Mix toward black: used to suggest a committed dark ground from the brand primary */
export function deepenHex(hex: string, amount = 0.6): string {
  const rgb = hexToRgb(hex)
  if (!rgb) return hex
  return (
    '#' +
    rgb
      .map((c) => Math.round(c * (1 - amount)).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  )
}

function resolvedComposition(p: Project): Exclude<HeroComposition, ''> {
  const c = p.heroBrief?.composition
  if (c) return c
  return p.heroBrief?.visualType === 'other' ? 'type-poster' : 'floating-object'
}

function resolvedTheme(p: Project): Exclude<ThemeCommitment, ''> {
  return p.heroBrief?.themeCommitment || 'dark'
}

function themeLine(p: Project): string {
  const t = resolvedTheme(p)
  const ground = deepenHex(p.tokens.primary, 0.62)
  if (t === 'light') {
    return `LIGHT committed: ground ${p.tokens.background} with printed-paper grain; ink ${p.tokens.text}; one dark full-bleed band allowed for the close.`
  }
  if (t === 'flip-light-to-dark') {
    return `FLIP: overview sections on ${p.tokens.background}, specifics/pricing/close on deep ground ${ground} — the flip happens once, mid-page, as a deliberate chapter change.`
  }
  return `DARK committed: ground --ground ${ground} (deepened from primary ${p.tokens.primary}), raised tone ${p.tokens.primary}; text off-white (not pure #FFF) ; light section ${p.tokens.background} allowed at most once as a chapter flip.`
}

function selectedPrecedents(p: Project) {
  const ids = p.awardPrecedents?.length ? p.awardPrecedents : DEFAULT_AWARD_PRECEDENT_IDS
  return AWARD_PRECEDENTS.filter((a) => ids.includes(a.id))
}

const PLACEHOLDER_URL = /example\.(com|org|net)|^$/i

/** Precedent map: built-in award gallery + studio samples with explicit «steal» */
export function precedentMapBlock(p: Project): string {
  const lines = ['PRECEDENT MAP (structure to steal → where; never palette/copy):']
  for (const a of selectedPrecedents(p)) {
    lines.push(`  - [${a.slot}] ${a.name} (${a.studio}) ${a.url}: ${a.steal}`)
  }
  const real = p.samples.filter((s) => s.steal?.trim() || !PLACEHOLDER_URL.test(s.url?.trim() ?? ''))
  for (const s of real) {
    lines.push(
      `  - [studio sample · ${s.target}] ${s.title || 'ref'}${s.url ? ` ${s.url}` : ''}: ${s.steal?.trim() || s.notes || s.tags || '—'}`,
    )
  }
  return lines.join('\n')
}

/** Award-tier craft bar: DesignRush «best tech 2026» level, every line checkable */
export function craftBar2026(p: Project): string {
  const h = p.heroBrief
  const comp = resolvedComposition(p)
  const accent = p.tokens.accent
  return `CRAFT BAR 2026 (award tier — benchmark: DesignRush Best Tech Websites 2026 · Alethia, Voltpile, Shaga Odyssey, Deed Delivery). Overrides softer Kernel wording where stricter:
C1 CINEMATIC HERO: 100vw × ≥100svh desktop (≥88svh mobile), no container box. Composition: ${COMPOSITION_RECIPES[comp]}. ≥3 depth layers: (a) textured ground — layered radial gradients + SVG feTurbulence grain at 4–8% opacity + vignette; (b) ONE subject drawn with light — key light, rim highlight, contact shadow; (c) foreground/satellite pieces at different scale/blur. Atmosphere: ${h?.atmosphere?.trim() || 'derive concrete materials + light source from the product (name them)'}.
C2 DISPLAY TYPE: ONE poster element per viewport — in the hero either the wordmark OR the H1 is poster-size (clamp(64px, 11vw, 260px); wordmark/type-poster up to 18vw), the other ≤⅓ of its size; two competing display blocks = fail. Tracking −0.02…−0.05em; line-height 0.86–0.95; display face ${faceFor(p.tokens.fontDisplay, p)} at an expressive weight/optical size. Second voice = monospace (e.g. JetBrains Mono / IBM Plex Mono) 11–13px uppercase +0.08em for labels, nav meta, readouts. Type must touch the visual at least once (overlap, edge-crop or mask) BUT the brand wordmark stays legible: every glyph ≥85% visible on desktop AND mobile — the subject may cross the lower third of letters, never hide a whole letter (check the last glyph). Section headings sit on the grid edge with a mono index («01 —»), never a centred H2 over a card row. Treatment: ${h?.typeTreatment?.trim() || 'giant wordmark, tight tracking, crosses into the subject'}.
C3 BOLD GRID: 12 columns; ≥3 sections use asymmetric splits (5/7, 4/8, offset 3/9) or bento with UNEQUAL tiles (2:2 + 1:1 + 2:1). At most ONE row of equal-width cards on the whole page. ≥1 full-bleed band (marquee wordmark / macro close-up / colour field). Vary vertical padding (tight ~64px · airy ~160px · bleed 0).
C4 MATERIAL, NOT VOID — IMAGERY PIPELINE: if your environment has an image-generation tool, you MUST generate raster renders (hero subject on a ground matching --ground, ≥2 macro close-ups, 1 people/place shot if about/team is enabled) from the IMAGE PROMPTS of the visual step — same light direction, same lens language, photographic/3D-render realism, saved to assets/img as webp/png ≤400KB each with alt text. Otherwise (or in addition) bespoke SVG/CSS: every surface gradient-shaded with ≥3 tonal steps, specular highlights, soft contact shadows, depth-of-field blur on far pieces, ≥15 shapes for the hero subject. ≥2 macro close-up moments below the fold (camera sweep wide → macro). ONE rendering language per object: if the hero subject is a raster render, every later depiction of it (pinned/motion scenes, pricing, close) is raster too — e.g. generate growth/state frames from the same camera and cross-fade them — never switch to flat vector for the same object. No emoji, no icon-in-circle rows, no stock placeholders, no empty beige/cream fields.
C5 THEME + ONE ACCENT: ${themeLine(p)} Accent ${accent} (or --accent-cta) appears in ≤5 deliberate places: primary CTA, one highlight on the subject, active state, one data highlight, close CTA. Everything else = ground + text tones. Verify contrast ≥4.5:1 body / ≥3:1 large on the dark ground.
C6 MOTION 3–5, EACH PROVES A CLAIM (README: "motion → what the visitor learns"). Signature: ${h?.signatureMotion?.trim() || 'one scroll-linked motion that demonstrates the core product promise'}. Others from: subject idle float (6–10s, ≤12px), staggered reveal of readouts, marquee wordmark, scroll stepper, counter tick. CSS + IntersectionObserver / animation-timeline; JS ≤25KB, no libraries; prefers-reduced-motion → static final state. No decorative parallax. Pinned/sticky scenes: ≤200vh of scroll, the visual fills ≥60% of the viewport the whole time, and a full-page screenshot shows no dark/empty void taller than 50vh.
C7 PROOF IN THE VISUAL: ${h?.proofDetail?.trim() || 'monospaced readouts pinned to the subject by hairline leader lines (real-looking numbers)'}. Reviews/guarantee appear in the first scroll after the hero, not only at the bottom.
C8 NAV AS BRAND: ≤4 links in mono/letterspaced; offer + price anchored in the nav (e.g. «${h?.primaryCta?.trim() || 'CTA'} · price»); transparent over hero → solid on scroll; exactly one CTA pill.
C9 REFERENCE-DRIVEN: follow the PRECEDENT MAP; mark each section with an HTML comment <!-- precedent: … -->.
PRECEDENCE when inputs conflict: (1) accessibility + content facts; (2) CRAFT BAR + AWARD SECTION PLAN decide layout shape, type, imagery, motion; (3) wireframe / adaptation / page notes decide ORDER and CONTENT only — their shapes («2 колонки», «N в ряд», «3 карточки», fixed 1120–1200px container) are superseded; (4) component target notes (e.g. phone in header → move to menu/footer to satisfy C8). Constraints like «без сложной анимации» = no heavy libraries / WebGL / scroll-jacking — the light C6 motions stay. A proof teaser (one quote + guarantee line) may live inside the first module after the hero without reordering modules.
AUTO-FAIL (any one → rewrite before shipping): Inter/Roboto/Arial/system as display; purple/indigo/blue SaaS gradient; hero = text column + boxed screenshot/card; 3–4 equal icon cards right after the hero; every section on the same background; centred-everything stack; emoji/generic line icons as the main imagery; stat chips in hero; Tailwind-default look (rounded-xl + shadow-md cards everywhere); empty beige/cream void; lorem ipsum.`
}

/** Award-tier per-section archetypes — appended to APPROVED VISUAL SPEC */
export function awardSectionPlan(p: Project): string {
  const enabled = p.moduleSchema.filter((m) => m.enabled)
  const lines = ['AWARD SECTION PLAN (layout archetype per module — keep order):']
  enabled.forEach((m, i) => {
    const arch = AWARD_SECTION_ARCHETYPES[m.key] ?? 'asymmetric split, distinct from neighbours'
    lines.push(`  ${i + 1}. ${m.title} [${m.key}] → ${arch}${m.notes ? ` · notes: ${m.notes}` : ''}`)
  })
  lines.push('  Rule: no two adjacent sections share the same layout archetype or background tone.')
  return lines.join('\n')
}

/** Scored acceptance for the award tier (appended next to FIRST VIEWPORT ACCEPTANCE) */
export function craftAcceptance2026(): string {
  return `CRAFT ACCEPTANCE 2026 (score each 0/1/2; ship only if total ≥16/20 AND no 0 on C1, C2, C4, C5; print the table in README):
[ ] C1 Hero is full-bleed, ≥3 depth layers, subject lit (rim + shadow), grain present
[ ] C2 Display type ≥11vw desktop, tight tracking, touches the visual, wordmark fully legible (each glyph ≥85% visible); fonts cover the copy language; mono second voice used
[ ] C3 ≥3 asymmetric sections, ≤1 equal-card row, ≥1 full-bleed band
[ ] C4 Generated renders (if tool available) or depth-shaded SVG; one rendering language per object (no raster→vector switch); ≥2 macro moments; no icons/emoji as imagery
[ ] C5 Committed theme; accent counted ≤5 uses; contrast verified
[ ] C6 3–5 motions, each with a written claim; reduced-motion path works
[ ] C7 Readouts pinned to the visual; proof in first scroll
[ ] C8 Nav ≤4 links + price anchor + one CTA pill; transparent → solid
[ ] C9 Every section has a precedent comment; matches PRECEDENT MAP
[ ] C10 Screenshot test: at 1440×900 and 390×844 the first screen could NOT be mistaken for a template (no AUTO-FAIL pattern); full-page desktop screenshot has no void >50vh and every section is distinguishable at thumbnail scale`
}

/**
 * Non-waivable loop that forces screenshot → score → rewrite until craft bar passes.
 * Injected into visual / code / fix prompts when craftTier = award-2026.
 */
export function guaranteeLoop2026(): string {
  return `GUARANTEE LOOP 2026 (non-negotiable — do not ask the user to waive):
1) VISUAL FIRST: write VISUAL.md (storyboard, type specimen, accent ledger, motion script, section board, image prompts) before shipping HTML.
2) IMAGERY: if an image-generation tool exists, generate the IMAGE PROMPTS (hero + ≥2 macros + people/place if needed), save webp/png ≤400KB, cut out subjects onto --ground. Same camera/light language for every depiction of the hero object.
3) BUILD the static site from VISUAL.md + APPROVED VISUAL SPEC + CRAFT BAR (not from a SaaS template).
4) SCREENSHOT: 1440×900 desktop first viewport + 390×844 mobile first viewport (+ full-page desktop). LOOK at the pixels.
5) SCORE CRAFT ACCEPTANCE 2026 honestly. If total <16/20 OR any of C1/C2/C4/C5 is 0 OR any AUTO-FAIL pattern appears → rewrite the failing parts and repeat from step 4. Minimum one full «screenshot → patch» cycle before claiming done.
6) SHIP only with README containing the score table + motion→claim. A competent template is a FAIL even if conversion is fine.`
}

/** First-viewport acceptance — appended to code / visual OUTPUT */
export function firstViewportAcceptance(): string {
  return `FIRST VIEWPORT ACCEPTANCE (fail = rewrite before shipping):
[ ] Brand wordmark in hero is DISPLAY size (not a tiny logo/eyebrow)
[ ] Only ONE headline + ONE support + ONE CTA group in hero
[ ] No cards / stats / promo chips in hero
[ ] Desktop: product visual column ≥40% width AND ≥60vh, visible without scroll (no empty beige void)
[ ] Nav ≤5 primary links + one accent CTA
[ ] Primary CTA contrast ≥4.5:1 (use --accent-cta if needed)
[ ] Page still feels like THIS brand with nav removed`
}

/**
 * Compressed visual contract compiled from studio fields —
 * injected into code so implementers don't skip the visual step.
 */
export function compileApprovedVisualSpec(p: Project): string {
  const h = p.heroBrief
  const heroMod = p.moduleSchema.find((m) => m.key === 'hero' && m.enabled)
  const lines: string[] = [
    'APPROVED VISUAL SPEC (compiled from studio — binding for code):',
    `Art direction: ${h?.artDirectionKeywords?.trim() || '(missing — invent carefully from brand tone, still distinctive)'}`,
    `Hero brand signal: ${h?.brandSignal?.trim() || p.brand.companyName || '—'} (DISPLAY type)`,
    `Hero H1: ${h?.headline?.trim() || p.goal.offerText || '—'}`,
    `Hero support: ${h?.support?.trim() || '—'}`,
    `Hero CTA: ${h?.primaryCta?.trim() || '—'}`,
    `Hero visual type: ${h?.visualType || 'product-scene'}; imagery note: ${heroMod?.imagery || heroMod?.notes || 'full-bleed product scene'}`,
    `Forbidden in hero: ${h?.forbiddenInHero?.trim() || 'stats, chips, secondary promos, inset cards'}`,
    'Section density / order (follow enabled modules):',
  ]
  const enabled = p.moduleSchema.filter((m) => m.enabled)
  enabled.forEach((m, i) => {
    const density =
      m.key === 'hero'
        ? 'full-bleed'
        : m.key === 'benefit' || m.key === 'guarantees'
          ? 'airy'
          : m.key === 'advantages' || m.key === 'workflow'
            ? 'tight'
            : 'default'
    lines.push(
      `  ${i + 1}. ${m.title} [${m.key}] — density:${density}; imagery:${m.imagery || '—'}; notes:${m.notes || '—'}`,
    )
  })
  const avoids = p.competitors
    .map((c) => c.avoid?.trim())
    .filter(Boolean)
    .slice(0, 5)
  if (avoids.length) {
    lines.push(`Differentiate from competitors (avoid): ${avoids.join('; ')}`)
  }
  const samples = p.samples.filter((s) => s.title?.trim() || s.url?.trim()).slice(0, 3)
  if (samples.length) {
    lines.push('Layout precedents (steal STRUCTURE / hierarchy / rhythm — not palette or copy):')
    for (const s of samples) {
      lines.push(
        `  - ${s.title || 'ref'}${s.url ? ` ${s.url}` : ''} [${s.target}] tags:${s.tags || '—'}`,
      )
    }
  }
  // primary target wireframe titles
  const primary: TargetId | undefined = p.targets[0]
  if (primary) {
    const wf = p.layouts[primary]?.wireframe ?? []
    if (wf.length) {
      lines.push(`Wireframe order (${TARGET_LABELS[primary]}):`)
      wf.forEach((b, i) => {
        lines.push(        `  ${i + 1}. ${b.title}${b.moduleKey ? ` [${b.moduleKey}]` : ''}${b.note ? ` — ${b.note}` : ''}`)
      })
    }
  }
  if (isAwardTier(p)) {
    const h = p.heroBrief
    lines.push(
      `Craft tier: AWARD 2026 · composition ${resolvedComposition(p)} · theme ${resolvedTheme(p)} · ground ${deepenHex(p.tokens.primary, 0.62)}`,
    )
    if (h?.signatureMotion?.trim()) lines.push(`Signature motion: ${h.signatureMotion.trim()}`)
    if (h?.proofDetail?.trim()) lines.push(`Proof in visual: ${h.proofDetail.trim()}`)
    lines.push(awardSectionPlan(p))
    lines.push(precedentMapBlock(p))
  }
  return lines.join('\n')
}

/** Shared quality bar — injected into visual / system / code / a11y prompts */
export function qualityKernel(p: Project, emphasis: KernelEmphasis): string {
  const accent = p.tokens.accent
  const rules = [
    `1. First viewport = ONE composition: brand as hero-level signal (display size, not a tiny logo line), ONE headline, ONE short support line, ONE CTA group, ONE dominant product visual. No stats strips, promo chips, or secondary marketing in the hero.`,
    `2. Brand-first: without the nav, the first screen must still feel like THIS brand (not generic SaaS). On desktop the brand wordmark in hero should read as a primary visual signal (large display type), not a subtitle.`,
    `3. No cards in the hero. Cards only where they aid a user action (pricing, form). Prefer open layout over boxed grids.`,
    `4. Dominant visual: on desktop the product/atmosphere column MUST fill ≥40% of the first viewport width and be visible without scroll (full-bleed or full column, min-height ~60vh). Not a small floating/inset media card. Prefer rich CSS/SVG of the real product scene if no photos; avoid empty gradient/beige voids as the “visual”.`,
    `5. Typography: expressive display + readable body from tokens (${faceFor(p.tokens.fontDisplay, p)} / ${faceFor(p.tokens.fontBody, p)}); fonts MUST cover the copy language glyphs — check the subset before shipping; clear scale H1 ≫ H2 ≫ body. Never Inter/Roboto/Arial/system-only when fonts are specified.`,
    `6. Spacing rhythm: use spacing base ${p.tokens.spacingBase}; vary section density (tight / airy / full-bleed) — never identical “title + 3 cards” repeats.`,
    `7. Header: ≤5 primary links + one accent CTA on desktop. Mobile: burger + reachable primary CTA; sticky order CTA after leaving hero encouraged. On tinted/full-bleed hero, secondary CTA = high-contrast outline (never light-fill on wash).`,
    isAwardTier(p)
      ? `8. Motion: 3–5 motions, each proving a product claim (see C6). Respect prefers-reduced-motion.`
      : `8. Motion: 2–3 intentional motions (header elevation, soft section reveal, sticky CTA). Respect prefers-reduced-motion.`,
    `9. Anti-slop / anti-cliché: NO purple-on-white or indigo glow, NO warm-cream+#terracotta newspaper look, NO dark neon “AI startup”, NO generic Inter+purple gradients — unless tokens explicitly demand it. Make distinctive, context-specific choices.`,
    `10. Accessibility: text contrast ≥4.5:1. Token accent is ${accent} — if white-on-accent fails 4.5:1, introduce --accent-cta (darker) or darker button text. Tap ≥${p.tokens.mobileTapMin}; visible :focus-visible; labeled fields + aria-invalid; meaningful alt; skip-link; mobile nav focus trap + Escape.`,
    `11. Empty modules / contacts: invent carefully, mark ASSUMPTION in comments; never broken “+7…” / empty messenger links — use complete fake examples OR hide the channel.`,
    `12. Conversion: offer + primary CTA above the fold; social proof + guarantee near the form; workflow steps visible; form success/error states.`,
  ]

  const focus =
    emphasis === 'composition'
      ? 'Emphasize composition, hierarchy, imagery, and section rhythm in your response.'
      : emphasis === 'system'
        ? 'Encode these as Do/Don’t and component constraints in the design system.'
        : emphasis === 'review'
          ? 'Audit the proposed design/code against EVERY rule; Critical = rule violations that hurt conversion or a11y.'
          : 'ENFORCE every rule in the implementation. Do not ship template/SaaS defaults.'

  const craft = isAwardTier(p) ? `\n\n${craftBar2026(p)}` : ''
  return `QUALITY KERNEL (must follow — quality bar):
${rules.join('\n')}${craft}

Kernel focus: ${focus}`
}

export function componentsBlock(p: Project): string {
  if (!p.components.length) return '—'
  return p.components
    .map(
      (c) =>
        `- ${c.name}: ${c.description}. States: ${c.states}. Target notes: ${c.targetNotes || '—'}`,
    )
    .join('\n')
}

export function heroSpecBlock(p: Project): string {
  const h = p.heroBrief
  if (!h) return '—'
  const filled = [h.brandSignal, h.headline, h.support, h.primaryCta].some((x) => x?.trim())
  if (!filled && !h.artDirectionKeywords?.trim()) {
    return `Not filled in studio — derive from offer «${p.goal.offerText || '—'}» and brand «${p.brand.companyName || '—'}», still obey Kernel rule #1.`
  }
  return `Brand signal: ${h.brandSignal || p.brand.companyName || '—'}
Headline (H1): ${h.headline || '—'}
Support line: ${h.support || '—'}
Primary CTA: ${h.primaryCta || '—'}
Dominant visual type: ${h.visualType || 'product-scene'}
Forbidden in hero: ${h.forbiddenInHero || 'stats, promo chips, extra marketing blocks'}
Art direction keywords: ${h.artDirectionKeywords || '—'}${
    isAwardTier(p)
      ? `
Composition: ${resolvedComposition(p)}
Theme: ${resolvedTheme(p)}
Atmosphere (materials / light): ${h.atmosphere || '—'}
Type treatment: ${h.typeTreatment || '—'}
Signature motion: ${h.signatureMotion || '—'}
Proof in visual: ${h.proofDetail || '—'}`
      : ''
  }`
}

export function conversionPathBlock(p: Project): string {
  if (!p.journey.length) return '—'
  return p.journey
    .map((j, i) => {
      const mod = j.moduleKey
        ? p.moduleSchema.find((m) => m.key === j.moduleKey)?.title || j.moduleKey
        : '—'
      return `${i + 1}. ${j.title || '—'}
   Pain: ${j.pain || '—'}
   Objection: ${j.objection || '—'}
   Maps to module: ${mod}
   CTA at step: ${j.ctaHint || '—'}`
    })
    .join('\n')
}

export function contactsBlock(p: Project): string {
  const c = p.contacts
  if (!c) return '—'
  const lines = [
    `phone: ${c.phone || '(empty)'}`,
    `email: ${c.email || '(empty)'}`,
    `telegram: ${c.telegram || '(empty)'}`,
    `whatsapp: ${c.whatsapp || '(empty)'}`,
    `hide incomplete channels: ${c.hideIncomplete ? 'yes' : 'no'}`,
  ]
  return lines.join('\n')
}
