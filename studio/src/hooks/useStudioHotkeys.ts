import { useEffect } from 'react'
import { STEPS } from '../data/steps'
import { useProject } from '../state/ProjectContext'

function isTypingTarget(el: EventTarget | null) {
  if (!(el instanceof HTMLElement)) return false
  const tag = el.tagName
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true
  return el.isContentEditable
}

export function useStudioHotkeys({
  navOpen,
  onCloseNav,
  onOpenNav,
}: {
  navOpen: boolean
  onCloseNav: () => void
  onOpenNav: () => void
}) {
  const { project, setStep } = useProject()

  useEffect(() => {
    if (!project) return

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (navOpen) {
          e.preventDefault()
          onCloseNav()
        }
        return
      }

      if (isTypingTarget(e.target)) return

      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        const idx = STEPS.findIndex((s) => s.id === project.currentStepId)
        if (idx < 0) return
        const next = e.key === 'ArrowLeft' ? STEPS[idx - 1] : STEPS[idx + 1]
        if (!next) return
        e.preventDefault()
        setStep(next.id)
        return
      }

      if (e.key === '[' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault()
        if (navOpen) onCloseNav()
        else onOpenNav()
      }
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [project, project?.currentStepId, navOpen, onCloseNav, onOpenNav, setStep])
}
