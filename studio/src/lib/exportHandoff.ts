import { STEPS } from '../data/steps'
import type { Project } from '../types/project'
import { TARGET_LABELS } from '../types/project'
import { exportProjectFile } from './projectTransfer'

/** Full project file for sharing between studio copies */
export function exportProjectJson(project: Project): string {
  return exportProjectFile(project)
}

export function exportHandoffMarkdown(project: Project): string {
  const lines: string[] = []
  const p = project
  lines.push(`# Handoff: ${p.meta.name || 'Без названия'}`)
  lines.push('')
  lines.push(`Ниша: ${p.meta.niche}`)
  lines.push(`Язык: ${p.meta.language}`)
  lines.push(`Тип сайта: ${p.siteType || '—'}`)
  lines.push(`Targets: ${p.targets.map((t) => TARGET_LABELS[t]).join(', ')}`)
  lines.push(`Strategy: ${p.layoutStrategy}`)
  lines.push('')
  lines.push('## Цель и оффер')
  lines.push(`- Цель: ${p.goal.primaryGoal}`)
  lines.push(`- KPI: ${p.goal.conversionKpi}`)
  lines.push(`- Оффер: ${p.goal.offerText}`)
  lines.push(`- Тип оффера: ${p.goal.offerType || '—'}`)
  lines.push('')
  lines.push('## ТЗ')
  lines.push(p.techBrief.summary)
  lines.push('')
  lines.push(`Аудитория: ${p.techBrief.audience}`)
  lines.push(`Устройства: ${p.techBrief.devicesBlock}`)
  lines.push(`Функционал: ${p.techBrief.functional}`)
  lines.push(`Контент: ${p.techBrief.content}`)
  lines.push(`Интеграции: ${p.techBrief.integrations}`)
  lines.push(`Ограничения: ${p.techBrief.constraints}`)
  lines.push('')
  lines.push('## First-screen / HERO SPEC')
  const h = p.heroBrief
  lines.push(`- Brand: ${h?.brandSignal || p.brand.companyName || '—'}`)
  lines.push(`- H1: ${h?.headline || '—'}`)
  lines.push(`- Support: ${h?.support || '—'}`)
  lines.push(`- CTA: ${h?.primaryCta || '—'}`)
  lines.push(`- Visual: ${h?.visualType || '—'}`)
  lines.push(`- Art direction: ${h?.artDirectionKeywords || '—'}`)
  lines.push(`- Forbidden: ${h?.forbiddenInHero || '—'}`)
  lines.push(
    `- Уровень качества: ${p.craftTier === 'award-2026' ? 'высокий' : 'базовый'}`,
  )
  if (p.craftTier === 'award-2026') {
    lines.push(`- Composition: ${h?.composition || 'авто'} · theme: ${h?.themeCommitment || 'авто (dark)'}`)
    lines.push(`- Atmosphere: ${h?.atmosphere || '—'}`)
    lines.push(`- Type: ${h?.typeTreatment || '—'}`)
    lines.push(`- Signature motion: ${h?.signatureMotion || '—'}`)
    lines.push(`- Proof in visual: ${h?.proofDetail || '—'}`)
    lines.push(`- Precedents: ${p.awardPrecedents.join(', ') || 'default gallery'}`)
  }
  lines.push('')
  lines.push('## Conversion path')
  for (const j of p.journey) {
    lines.push(
      `- ${j.title}: pain «${j.pain || '—'}»; objection «${j.objection || '—'}»; module=${j.moduleKey || '—'}; CTA=${j.ctaHint || '—'}`,
    )
  }
  lines.push('')
  lines.push('## Контакты')
  const c = p.contacts
  lines.push(`- phone: ${c?.phone || '—'}`)
  lines.push(`- email: ${c?.email || '—'}`)
  lines.push(`- telegram: ${c?.telegram || '—'}`)
  lines.push(`- whatsapp: ${c?.whatsapp || '—'}`)
  lines.push(`- hide incomplete: ${c?.hideIncomplete ? 'yes' : 'no'}`)
  lines.push('')
  lines.push('## Исследование')
  for (const comp of p.competitors) {
    lines.push(
      `- ${comp.name}${comp.url ? ` (${comp.url})` : ''}: take «${comp.take}»; avoid «${comp.avoid}»`,
    )
  }
  for (const s of p.samples) {
    lines.push(`- Sample: ${s.title || s.url} [${s.target}] ${s.tags}${s.steal ? ` · steal: ${s.steal}` : ''}`)
  }
  for (const s of p.semantics) {
    lines.push(`- Query «${s.query}» → ${s.pageHint}`)
  }
  lines.push('')
  lines.push('## Дерево страниц')
  for (const page of p.pages) {
    lines.push(`- ${page.title}${page.parentId ? ' (дочерняя)' : ''}`)
  }
  lines.push('')
  lines.push('## Модули главной (включённые)')
  for (const m of p.moduleSchema.filter((x) => x.enabled)) {
    lines.push(`- **${m.title}** (${m.key})${m.notes ? `: ${m.notes}` : ''}`)
  }
  lines.push('')
  lines.push('## Контент модулей')
  for (const c of p.contentModules) {
    if (!c.body.trim()) continue
    lines.push(`### ${c.title}`)
    lines.push(c.body)
    if (c.cta) lines.push(`CTA: ${c.cta}`)
    lines.push('')
  }
  lines.push('## Бренд и токены')
  lines.push(`Компания: ${p.brand.companyName}`)
  lines.push(`Тон: ${p.brand.tone}`)
  lines.push(`Логотип: ${p.brand.logoNotes}`)
  lines.push('```')
  lines.push(JSON.stringify(p.tokens, null, 2))
  lines.push('```')
  lines.push('')
  lines.push('## Компоненты')
  for (const c of p.components) {
    lines.push(`- **${c.name}**: ${c.description}. States: ${c.states}. Targets: ${c.targetNotes || '—'}`)
  }
  lines.push('')
  for (const t of p.targets) {
    const layout = p.layouts[t]
    lines.push(`## Layout: ${TARGET_LABELS[t]}`)
    lines.push(`Утверждён: ${layout?.approved ? 'да' : 'нет'}`)
    lines.push(`Адаптация: ${layout?.adaptationNotes || '—'}`)
    lines.push('Wireframe:')
    for (const b of layout?.wireframe ?? []) {
      lines.push(`  - ${b.title}${b.note ? ` — ${b.note}` : ''}`)
    }
    lines.push('Заметки по страницам:')
    for (const page of p.pages) {
      const note = layout?.pageNotes[page.id]
      if (note) lines.push(`  - ${page.title}: ${note}`)
    }
    lines.push('')
  }
  lines.push('## Чеклисты')
  lines.push('Ошибки «не продаёт» (отмеченные как учтённые):')
  for (const c of p.errorChecklist.filter((x) => x.checked)) lines.push(`- [x] ${c.label}`)
  lines.push('A11y:')
  for (const c of p.a11yChecklist.filter((x) => x.checked)) lines.push(`- [x] ${c.label}`)
  lines.push('Финальный:')
  for (const c of p.sellingChecklist.filter((x) => x.checked)) lines.push(`- [x] ${c.label}`)
  lines.push('')
  lines.push('## Заметки handoff')
  lines.push(p.handoffNotes || '—')
  lines.push('')
  lines.push('## Прогресс шагов')
  for (const s of STEPS) {
    const done = s.isComplete(p) || p.stepStatus[s.id] === 'done'
    lines.push(`- ${done ? '✅' : '⬜'} ${s.title}`)
  }
  lines.push('')
  lines.push('## Карта модулей → конструктор (подсказка)')
  lines.push('hero → cover/header block; advantages → feature grid; pricing → pricing; cta_form → form; contacts → contacts/map; footer → footer.')
  return lines.join('\n')
}

export function downloadText(filename: string, content: string, mime = 'text/plain') {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  // Defer revoke: some browsers cancel the download if URL is revoked in the same tick
  window.setTimeout(() => URL.revokeObjectURL(url), 1500)
}
