import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { createProject, syncLayoutsForTargets } from '../lib/createProject'
import { loadActiveId, loadProjects, saveActiveId, saveProjects } from '../lib/storage'
import type { Project } from '../types/project'

interface ProjectContextValue {
  projects: Project[]
  project: Project | null
  createNew: () => void
  selectProject: (id: string) => void
  clearActive: () => void
  updateProject: (updater: (p: Project) => Project) => void
  deleteProject: (id: string) => void
  setStep: (stepId: string) => void
  importProjects: (incoming: Project[]) => void
}

const ProjectContext = createContext<ProjectContextValue | null>(null)

export function ProjectProvider({ children }: { children: ReactNode }) {
  const [projects, setProjects] = useState<Project[]>(() => loadProjects())
  const [activeId, setActiveId] = useState<string | null>(() => loadActiveId())

  useEffect(() => {
    saveProjects(projects)
  }, [projects])

  useEffect(() => {
    saveActiveId(activeId)
  }, [activeId])

  const project = useMemo(
    () => projects.find((p) => p.id === activeId) ?? null,
    [projects, activeId],
  )

  const createNew = useCallback(() => {
    const p = createProject()
    setProjects((prev) => [p, ...prev])
    setActiveId(p.id)
  }, [])

  const selectProject = useCallback((id: string) => {
    setActiveId(id)
  }, [])

  const clearActive = useCallback(() => {
    setActiveId(null)
  }, [])

  const updateProject = useCallback((updater: (p: Project) => Project) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== activeId) return p
        const next = updater(p)
        return {
          ...syncLayoutsForTargets(next),
          meta: { ...next.meta, updatedAt: new Date().toISOString() },
        }
      }),
    )
  }, [activeId])

  const deleteProject = useCallback((id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id))
    setActiveId((curr) => (curr === id ? null : curr))
  }, [])

  const setStep = useCallback(
    (stepId: string) => {
      updateProject((p) => ({ ...p, currentStepId: stepId }))
    },
    [updateProject],
  )

  const importProjects = useCallback((incoming: Project[]) => {
    if (!incoming.length) return
    setProjects((prev) => [...incoming, ...prev])
    setActiveId(incoming[0]!.id)
  }, [])

  const value = useMemo(
    () => ({
      projects,
      project,
      createNew,
      selectProject,
      clearActive,
      updateProject,
      deleteProject,
      setStep,
      importProjects,
    }),
    [
      projects,
      project,
      createNew,
      selectProject,
      clearActive,
      updateProject,
      deleteProject,
      setStep,
      importProjects,
    ],
  )

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>
}

export function useProject() {
  const ctx = useContext(ProjectContext)
  if (!ctx) throw new Error('useProject outside provider')
  return ctx
}
