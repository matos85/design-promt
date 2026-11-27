export type TargetId = 'desktop' | 'tablet' | 'mobile'
export type LayoutStrategy = 'responsive' | 'separate'
export type SiteType = 'landing' | 'corporate' | 'shop' | 'other'
export type PhaseId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F'

export const ALL_TARGETS: TargetId[] = ['desktop', 'tablet', 'mobile']

export const TARGET_LABELS: Record<TargetId, string> = {
  desktop: 'Desktop',
  tablet: 'Tablet',
  mobile: 'Mobile',
}

export const TARGET_HINTS: Record<TargetId, string> = {
  desktop: 'от ~1280px',
  tablet: '~768–1279px',
  mobile: 'до ~767px',
}

export interface JourneyStep {
  id: string
  title: string
  pain: string
  objection: string
  /** Optional link to homepage module key for conversion path */
  moduleKey?: string
  /** CTA copy expected at this journey step */
  ctaHint?: string
}

export type HeroVisualType = 'product-scene' | 'photo' | 'illustration' | 'other'

/** conversion = solid landing without guarantee locks; award-2026 = DesignRush craft bar + non-waivable gates (default) */
export type CraftTier = 'conversion' | 'award-2026'

export type HeroComposition =
  | ''
  | 'floating-object'
  | 'type-poster'
  | 'full-bleed-scene'
  | 'asymmetric-editorial'

export type ThemeCommitment = '' | 'dark' | 'light' | 'flip-light-to-dark'

export interface HeroBrief {
  brandSignal: string
  headline: string
  support: string
  primaryCta: string
  visualType: HeroVisualType
  forbiddenInHero: string
  artDirectionKeywords: string
  /** Award tier: first-viewport composition archetype */
  composition: HeroComposition
  themeCommitment: ThemeCommitment
  /** Material, light, texture of the hero scene */
  atmosphere: string
  /** How the display type behaves: size, tracking, crop, overlap */
  typeTreatment: string
  /** One motion that proves the product claim */
  signatureMotion: string
  /** Instrument-style labels / data pinned to the visual */
  proofDetail: string
}

export interface ContactChannels {
  phone: string
  email: string
  telegram: string
  whatsapp: string
  /** If true, omit empty channels instead of inventing */
  hideIncomplete: boolean
}

export interface Competitor {
  id: string
  name: string
  url: string
  notes: string
  take: string
  avoid: string
}

export interface Sample {
  id: string
  title: string
  url: string
  tags: string
  target: TargetId | 'any'
  notes: string
  /** Exactly what to steal from this precedent (composition, type scale, rhythm) */
  steal: string
}

export interface SemanticGroup {
  id: string
  query: string
  pageHint: string
}

export interface ContentModule {
  id: string
  key: string
  title: string
  body: string
  cta: string
}

export interface TreePage {
  id: string
  title: string
  parentId: string | null
}

export interface ModuleSlot {
  id: string
  key: string
  title: string
  enabled: boolean
  notes: string
  /** Imagery intent: product-scene | team | quote | none | … */
  imagery?: string
}

export interface WireframeBlock {
  id: string
  moduleKey: string
  title: string
  note: string
}

export interface LayoutSpec {
  wireframe: WireframeBlock[]
  approved: boolean
  adaptationNotes: string
  pageNotes: Record<string, string>
}

export interface DesignTokens {
  primary: string
  secondary: string
  background: string
  surface: string
  text: string
  accent: string
  fontDisplay: string
  fontBody: string
  radius: string
  spacingBase: string
  mobileTapMin: string
}

export interface Brand {
  companyName: string
  logoNotes: string
  tone: string
}

export interface ComponentDef {
  id: string
  name: string
  description: string
  states: string
  targetNotes: string
}

export interface ChecklistItem {
  id: string
  label: string
  checked: boolean
}

export interface ProjectMeta {
  name: string
  niche: string
  language: string
  createdAt: string
  updatedAt: string
}

export interface GoalConversion {
  primaryGoal: string
  conversionKpi: string
  offerType: string
  offerText: string
}

export interface TechBrief {
  summary: string
  audience: string
  functional: string
  content: string
  integrations: string
  constraints: string
  devicesBlock: string
}

export interface Project {
  id: string
  meta: ProjectMeta
  goal: GoalConversion
  journey: JourneyStep[]
  errorChecklist: ChecklistItem[]
  siteType: SiteType | ''
  targets: TargetId[]
  layoutStrategy: LayoutStrategy
  techBrief: TechBrief
  competitors: Competitor[]
  samples: Sample[]
  semantics: SemanticGroup[]
  contentModules: ContentModule[]
  pages: TreePage[]
  moduleSchema: ModuleSlot[]
  layouts: Partial<Record<TargetId, LayoutSpec>>
  brand: Brand
  tokens: DesignTokens
  a11yChecklist: ChecklistItem[]
  components: ComponentDef[]
  sellingChecklist: ChecklistItem[]
  handoffNotes: string
  heroBrief: HeroBrief
  contacts: ContactChannels
  craftTier: CraftTier
  /** Ids from AWARD_PRECEDENTS gallery */
  awardPrecedents: string[]
  stepStatus: Record<string, 'todo' | 'done' | 'skipped'>
  currentStepId: string
}

export function defaultHeroBrief(): HeroBrief {
  return {
    brandSignal: '',
    headline: '',
    support: '',
    primaryCta: '',
    visualType: 'product-scene',
    forbiddenInHero: 'stats strips, promo chips, secondary marketing blocks',
    artDirectionKeywords: '',
    composition: '',
    themeCommitment: '',
    atmosphere: '',
    typeTreatment: '',
    signatureMotion: '',
    proofDetail: '',
  }
}

export function defaultContacts(): ContactChannels {
  return {
    phone: '',
    email: '',
    telegram: '',
    whatsapp: '',
    hideIncomplete: false,
  }
}

export function createEmptyLayout(): LayoutSpec {
  return {
    wireframe: [],
    approved: false,
    adaptationNotes: '',
    pageNotes: {},
  }
}
