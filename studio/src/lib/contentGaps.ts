import type { Project } from '../types/project'

export function emptyEnabledModules(project: Project): string[] {
  // До выбора типа сайта схема ещё черновая — не шумим в health
  if (!project.siteType) return []
  return project.moduleSchema
    .filter((m) => m.enabled)
    .filter((m) => {
      const body = project.contentModules.find((c) => c.key === m.key)?.body?.trim()
      return !body
    })
    .map((m) => m.title)
}
