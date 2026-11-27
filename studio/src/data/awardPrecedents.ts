/**
 * Built-in reference gallery (DesignRush «Best Tech Websites 2026» + neighbours).
 * Used when studio samples are placeholders — each entry is a STRUCTURE precedent,
 * never a palette/copy source.
 */
export interface AwardPrecedent {
  id: string
  name: string
  studio: string
  url: string
  /** Where on the page the pattern applies */
  slot: 'hero' | 'nav' | 'type' | 'motion' | 'sections' | 'proof'
  /** Concrete, buildable pattern to steal */
  steal: string
}

export const AWARD_PRECEDENTS: AwardPrecedent[] = [
  {
    id: 'alethia',
    name: 'Alethia',
    studio: '++hellohello',
    url: 'https://alethia.earth',
    slot: 'hero',
    steal:
      'Near-black forest ground; ONE hero object floating mid-air, lit like a photo (rim light + soft cast shadow), 2–3 smaller satellites at different depths; monospaced data labels pinned to the object with hairline leader lines.',
  },
  {
    id: 'voltpile',
    name: 'Voltpile',
    studio: 'Type and Space',
    url: 'https://voltpile.com',
    slot: 'type',
    steal:
      'Oversized brand wordmark (≥ 18vw) runs as a horizontal marquee band in the single accent colour; nav collapsed to Menu pill + Contact pill; tiny letterspaced claim row along the bottom edge.',
  },
  {
    id: 'shaga',
    name: 'Shaga Odyssey',
    studio: 'Phenomenon Studio',
    url: 'https://www.designrush.com/best-designs/websites/trends/best-tech-websites',
    slot: 'nav',
    steal:
      'Price fixed in the nav («PRE ORDER $499»), letterspaced centred wordmark with interpuncts, colon-prefixed terminal-style links; one saturated accent ring on black; floating live counter panel in a corner; camera sweeps from wide shot to macro close-ups on scroll.',
  },
  {
    id: 'deed',
    name: 'Deed Delivery',
    studio: 'Outcrowd',
    url: 'https://www.designrush.com/best-designs/websites/trends/best-tech-websites',
    slot: 'motion',
    steal:
      'Motion that PROVES the product claim (van tracing the route); bespoke illustration world instead of stock; theme flips light → dark when content moves from overview to specifics.',
  },
  {
    id: 'conreality',
    name: 'Conreality',
    studio: 'Bambuk Studio',
    url: 'https://www.designrush.com/best-designs/websites/trends/best-tech-websites',
    slot: 'proof',
    steal:
      'Readouts drawn ON the visual (leader lines to labels) so the visitor sees what the product produces; accent used exactly ~4 times on the page; heavy uppercase display down one edge.',
  },
  {
    id: 'existence',
    name: 'Existence',
    studio: 'eDesign Interactive',
    url: 'https://www.designrush.com/best-designs/websites/trends/best-tech-websites',
    slot: 'sections',
    steal:
      'Dark textured grounds; each section owns a colour that carries meaning; copy appears only where it earns its place; paced scrollytelling.',
  },
  {
    id: 'emerald24',
    name: 'Emerald24',
    studio: 'Goodface',
    url: 'https://www.designrush.com/best-designs/websites/trends/best-tech-websites',
    slot: 'sections',
    steal:
      'Steps/products as a scroll-linked stepper (one open, rest collapsed headings); proof marks in the first scroll; one controlled accent.',
  },
  {
    id: 'squarespace',
    name: 'Squarespace',
    studio: 'in-house',
    url: 'https://www.squarespace.com',
    slot: 'type',
    steal:
      'Headline set as a poster-size type specimen; primary CTA repeated at every depth so nobody scrolls back up.',
  },
]

export const DEFAULT_AWARD_PRECEDENT_IDS = ['alethia', 'voltpile', 'shaga', 'deed']

/** Award-tier layout archetype per module key (overridable by module notes) */
export const AWARD_SECTION_ARCHETYPES: Record<string, string> = {
  hero: 'full-bleed cinematic scene (see C1) — display type interacting with the subject',
  advantages:
    'asymmetric 5/7: oversized numerals 01–04 as a list on one side, ONE macro illustration on the other — not 4 equal cards',
  product:
    'exploded view of the product with hairline leader-line labels (mono) OR unequal bento (2:2 + 1:1 + 2:1)',
  benefit: 'full-bleed type statement (poster size) over or beside a macro close-up',
  pricing: 'asymmetric: featured plan spans ~7 cols with object reprise, secondary plan ~5 cols quieter',
  about: 'editorial 4/8 offset: pull-line + illustrated portrait / workplace scene',
  social_proof:
    'one huge pull-quote in display face, offset; remaining quotes small in mono — not 3 equal testimonial cards',
  certificates: 'proof marks strip inline with the reading flow, monochrome',
  guarantees: 'colour-field band (accent or light flip) with one sentence promise at display size',
  delivery: 'map-like illustration or route line with mono labels',
  workflow:
    'scroll-linked stepper / timeline (one step open, rest collapsed) — host for the signature motion',
  cta_form:
    'dark full-bleed close: hero object reprise + form in 5 cols; CTA repeated, no new info',
  contacts: 'compact mono list of complete channels, merged into footer band',
  footer: 'giant brand wordmark cropped at the bottom edge + small mono links',
}
