import type { Project } from '../types/project'
import { normalizeProject } from './createProject'
import { uid } from './id'

const KEY = 'dms.projects.v1'
const ACTIVE = 'dms.active.v1'

export function loadProjects(): Project[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const list = JSON.parse(raw) as Project[]
    return list.map((p) => normalizeProject(p))
  } catch {
    return []
  }
}

export function saveProjects(projects: Project[]) {
  localStorage.setItem(KEY, JSON.stringify(projects))
}

export function loadActiveId(): string | null {
  return localStorage.getItem(ACTIVE)
}

export function saveActiveId(id: string | null) {
  if (id) localStorage.setItem(ACTIVE, id)
  else localStorage.removeItem(ACTIVE)
}

/** Parse one or many projects from a downloaded JSON export */
export async function parseProjectsFromFile(file: File): Promise<Project[]> {
  const text = await file.text()
  const raw = JSON.parse(text) as unknown
  const list: unknown[] = Array.isArray(raw) ? raw : [raw]
  return list.map((item) => {
    const p = normalizeProject(item as Project)
    // Always assign a fresh id so import never silently overwrites an open project
    return {
      ...p,
      id: uid('proj'),
      meta: { ...p.meta, updatedAt: new Date().toISOString() },
    }
  })
}
