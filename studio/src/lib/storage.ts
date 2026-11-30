import type { Project } from '../types/project'
import { normalizeProject } from './createProject'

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

// Re-export transfer helpers so older imports keep working
export {
  exportProjectFile,
  parseProjectsFromFile,
  projectFileName,
} from './projectTransfer'
