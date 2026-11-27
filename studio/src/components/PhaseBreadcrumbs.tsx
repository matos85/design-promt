import { PHASES, STEPS, getStep } from '../data/steps'
import { useProject } from '../state/ProjectContext'
import type { PhaseId } from '../types/project'

export function PhaseBreadcrumbs() {
  const { project, setStep } = useProject()
  if (!project) return null
  const current = getStep(project.currentStepId)

  const jumpToPhase = (phaseId: PhaseId) => {
    const first = STEPS.find((s) => s.phase === phaseId)
    if (first) setStep(first.id)
  }

  return (
    <nav className="phase-crumbs" aria-label="Фазы проекта">
      {PHASES.map((phase, i) => {
        const phaseSteps = STEPS.filter((s) => s.phase === phase.id)
        const doneCount = phaseSteps.filter(
          (s) => s.isComplete(project) || project.stepStatus[s.id] === 'done',
        ).length
        const active = current?.phase === phase.id
        const complete = doneCount === phaseSteps.length
        return (
          <div className="phase-crumb-wrap" key={phase.id}>
            {i > 0 && <span className="phase-crumb-sep" aria-hidden="true">→</span>}
            <button
              type="button"
              className={`phase-crumb${active ? ' active' : ''}${complete ? ' complete' : ''}`}
              onClick={() => jumpToPhase(phase.id)}
              title={`${phase.title}: ${phase.subtitle}`}
            >
              <span className="phase-crumb-id">{phase.id}</span>
              <span className="phase-crumb-title">{phase.title}</span>
              <span className="phase-crumb-count">
                {doneCount}/{phaseSteps.length}
              </span>
            </button>
          </div>
        )
      })}
    </nav>
  )
}
