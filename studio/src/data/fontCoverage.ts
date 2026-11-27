/**
 * Google/Fontshare faces that ship WITHOUT a Cyrillic subset, with the closest
 * Cyrillic-capable substitute of similar character.
 */
export const NO_CYRILLIC_FONTS: Record<string, string> = {
  fraunces: 'Literata',
  'dm sans': 'Onest',
  'dm serif display': 'Playfair Display',
  'space grotesk': 'Golos Text',
  syne: 'Unbounded',
  outfit: 'Manrope',
  sora: 'Manrope',
  'instrument serif': 'Cormorant',
  'bricolage grotesque': 'Onest',
  'clash display': 'Unbounded',
  'general sans': 'Onest',
  satoshi: 'Manrope',
}

const CYRILLIC_LANGS = /^(ru|uk|be|bg|sr|kk|mk)\b/i

export function fontSubstitute(font: string, language: string): string | null {
  if (!CYRILLIC_LANGS.test(language.trim())) return null
  return NO_CYRILLIC_FONTS[font.trim().toLowerCase()] ?? null
}
