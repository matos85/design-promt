import type { Project } from '../types/project'
import { normalizeProject } from './createProject'
import { uid } from './id'

export const PROJECT_FILE_FORMAT = 'design-method-studio'
export const PROJECT_FILE_VERSION = 1

export type ProjectFileEnvelope = {
  format: typeof PROJECT_FILE_FORMAT
  version: number
  exportedAt: string
  project: Project
}

function isRecord(x: unknown): x is Record<string, unknown> {
  return Boolean(x) && typeof x === 'object' && !Array.isArray(x)
}

function isProjectPayload(x: unknown): x is Project {
  return isRecord(x) && isRecord(x.meta)
}

/** Accepts raw Project JSON or envelope from «Сохранить проект» */
export function looksLikeStudioProject(raw: unknown): boolean {
  if (!isRecord(raw)) return false
  if (raw.format === PROJECT_FILE_FORMAT) return isProjectPayload(raw.project)
  return isProjectPayload(raw)
}

function extractProjectPayloads(raw: unknown): unknown[] {
  if (Array.isArray(raw)) return raw
  if (isRecord(raw) && raw.format === PROJECT_FILE_FORMAT) return [raw.project]
  return [raw]
}

export function exportProjectFile(project: Project): string {
  const envelope: ProjectFileEnvelope = {
    format: PROJECT_FILE_FORMAT,
    version: PROJECT_FILE_VERSION,
    exportedAt: new Date().toISOString(),
    project,
  }
  return JSON.stringify(envelope, null, 2)
}

export function projectFileName(project: Project): string {
  const base = (project.meta.name || 'project')
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '-')
    .replace(/\s+/g, '-')
    .slice(0, 60)
  return `${base || 'project'}.dms.json`
}

/** Parse one or many studio projects from a shared file */
export async function parseProjectsFromFile(file: File): Promise<Project[]> {
  const text = await file.text()
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch {
    throw new Error('Файл не похож на JSON проекта студии')
  }

  const payloads = extractProjectPayloads(raw)
  if (!payloads.length) throw new Error('В файле нет проектов')

  const projects: Project[] = []
  for (const item of payloads) {
    if (!isProjectPayload(item)) {
      throw new Error('Это не файл проекта Design Method Studio')
    }
    const p = normalizeProject(item)
    projects.push({
      ...p,
      // New id so a shared file never silently overwrites your other projects
      id: uid('proj'),
      meta: {
        ...p.meta,
        updatedAt: new Date().toISOString(),
      },
      currentStepId: p.currentStepId || 'start',
    })
  }
  return projects
}
