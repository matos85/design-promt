import { useEffect, useMemo, useState } from 'react'
import { PHASES, STEPS, getStep } from '../data/steps'
import { projectHealth } from '../lib/validateProject'
import type { PhaseId } from '../types/project'
import { useProject } from '../state/ProjectContext'
import { IconChevronRight, IconClose, IconSearch } from './Icons'
import { IconButton } from './IconButton'

export function Sidebar({
  open,
  onClose,
  focusMode = false,
}: {
  open?: boolean
  onClose?: () => void
  focusMode?: boolean
}) {
  const { project, setStep } = useProject()
  const current = project ? getStep(project.currentStepId) : null
  const [query, setQuery] = useState('')
  const [openPhases, setOpenPhases] = useState<Record<PhaseId, boolean>>({
    A: true,
    B: false,
    C: false,
    D: false,
    E: false,
    F: false,
  })

  useEffect(() => {
    if (!current) return
    setOpenPhases((prev) => ({ ...prev, [current.phase]: true }))
  }, [current?.phase])

  const health = useMemo(() => (project ? projectHealth(project) : null), [project])

  const filteredSteps = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return null
    return STEPS.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.hint.toLowerCase().includes(q) ||
        s.phase.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q),
    )
  }, [query])

  if (!project || !health) return null

  const nextGap = STEPS.find(
    (s) => !s.isComplete(project) && project.stepStatus[s.id] !== 'done',
  )

  const togglePhase = (id: PhaseId) => {
    setOpenPhases((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  const go = (stepId: string) => {
    setStep(stepId)
    onClose?.()
  }

  return (
    <aside
      className={`sidebar${open ? ' open' : ''}${focusMode ? ' focus-hidden' : ''}`}
      aria-hidden={focusMode && !open ? true : undefined}
    >
      <div className="sidebar-head">
        <div className="brand">
          <strong>Design Method Studio</strong>
          <span>Методология → пакет → промпты</span>
        </div>
        {onClose && (
          <IconButton
            label="Закрыть меню"
            icon={<IconClose />}
            onClick={onClose}
            className="sidebar-close"
          />
        )}
      </div>

      <label className="sidebar-search">
        <IconSearch size={16} />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Поиск шага…"
          aria-label="Поиск шага"
        />
      </label>

      <div className={`health-card${health.ok ? ' ok' : ''}`}>
        <strong>{health.ok ? 'Пакет готов' : 'Есть пробелы'}</strong>
        {!health.ok && (
          <ul>
            {health.emptyModules.length > 0 && (
              <li>Пустой контент: {health.emptyModules.length}</li>
            )}
            {health.unapproved.length > 0 && (
              <li>Wireframe: {health.unapproved.join(', ')}</li>
            )}
            {health.missingAdapt.length > 0 && (
              <li>Адаптация: {health.missingAdapt.join(', ')}</li>
            )}
            {health.incompleteSteps.length > 0 && (
              <li>Шагов открыто: {health.incompleteSteps.length}</li>
            )}
          </ul>
        )}
        {nextGap && (
          <button
            type="button"
            className="btn btn-with-icon primary health-jump"
            onClick={() => go(nextGap.id)}
          >
            <IconChevronRight size={16} />
            <span>К шагу «{nextGap.title}»</span>
          </button>
        )}
      </div>

      <nav className="sidebar-nav" aria-label="Шаги проекта">
        {filteredSteps ? (
          <div className="phase-group">
            <div className="phase-label">Найдено: {filteredSteps.length}</div>
            {filteredSteps.length === 0 && (
              <p className="muted" style={{ padding: '0.35rem 0.5rem', fontSize: '0.85rem' }}>
                Ничего не найдено
              </p>
            )}
            {filteredSteps.map((step) => {
              const done = step.isComplete(project) || project.stepStatus[step.id] === 'done'
              const active = project.currentStepId === step.id
              return (
                <button
                  key={step.id}
                  type="button"
                  className={`step-btn${active ? ' active' : ''}${done ? ' done' : ''}`}
                  onClick={() => go(step.id)}
                >
                  <span className="dot" />
                  <span className="meta">
                    <strong>
                      {step.phase}. {step.title}
                    </strong>
                    <small>{step.hint}</small>
                  </span>
                </button>
              )
            })}
          </div>
        ) : (
          PHASES.map((phase) => {
            const phaseSteps = STEPS.filter((s) => s.phase === phase.id)
            const doneCount = phaseSteps.filter(
              (s) => s.isComplete(project) || project.stepStatus[s.id] === 'done',
            ).length
            const expanded = openPhases[phase.id]
            return (
              <div className="phase-group" key={phase.id}>
                <button
                  type="button"
                  className={`phase-toggle${expanded ? ' open' : ''}`}
                  onClick={() => togglePhase(phase.id)}
                  aria-expanded={expanded}
                >
                  <span>
                    Фаза {phase.id} · {phase.title}
                  </span>
                  <span className="phase-meta">
                    {doneCount}/{phaseSteps.length}
                    <IconChevronRight size={14} />
                  </span>
                </button>
                {expanded &&
                  phaseSteps.map((step) => {
                    const done = step.isComplete(project) || project.stepStatus[step.id] === 'done'
                    const active = project.currentStepId === step.id
                    return (
                      <button
                        key={step.id}
                        type="button"
                        className={`step-btn${active ? ' active' : ''}${done ? ' done' : ''}`}
                        onClick={() => go(step.id)}
                      >
                        <span className="dot" />
                        <span className="meta">
                          <strong>{step.title}</strong>
                          <small>{step.hint}</small>
                        </span>
                      </button>
                    )
                  })}
              </div>
            )
          })
        )}
      </nav>
    </aside>
  )
}
