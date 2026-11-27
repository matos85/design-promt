import type { ReactNode } from 'react'
import { STEPS, getStep } from '../data/steps'
import { useProject } from '../state/ProjectContext'
import { IconButton } from './IconButton'
import {
  IconCheck,
  IconChevronLeft,
  IconChevronRight,
  IconFinish,
  IconSkip,
} from './Icons'
import { useToast } from './Toast'

export function StepShell({
  children,
  finishMode = false,
}: {
  children: ReactNode
  finishMode?: boolean
}) {
  const { project, setStep, updateProject, clearActive } = useProject()
  const { flash } = useToast()
  if (!project) return null

  const step = getStep(project.currentStepId) ?? STEPS[0]
  const idx = STEPS.findIndex((s) => s.id === step.id)
  const prev = STEPS[idx - 1]
  const next = STEPS[idx + 1]
  const isLast = !next || finishMode || step.id === 'prompts'
  const done = step.isComplete(project)

  const markDone = () => {
    updateProject((p) => ({
      ...p,
      stepStatus: { ...p.stepStatus, [step.id]: 'done' },
    }))
    flash(isLast ? 'Проект отмечен как готовый' : 'Шаг отмечен готовым')
  }

  return (
    <section className="panel step-panel">
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <div>
          <div className="muted" style={{ fontSize: '0.8rem', marginBottom: 4 }}>
            Фаза {step.phase} · шаг {idx + 1}/{STEPS.length}
          </div>
          <h1>{step.title}</h1>
        </div>
        <span className={`status-pill${done ? ' ok' : ''}`}>{done ? 'Заполнено' : 'В работе'}</span>
      </div>
      <p className="why">{step.why}</p>
      {children}

      <div className="step-nav sticky-nav">
        <IconButton
          label="Назад"
          icon={<IconChevronLeft />}
          disabled={!prev}
          onClick={() => prev && setStep(prev.id)}
        />

        <div className="row">
          {!done && !isLast && (
            <IconButton
              label="Пропустить шаг"
              icon={<IconSkip />}
              tone="ghost"
              onClick={markDone}
            />
          )}

          {isLast ? (
            <>
              {!done && (
                <IconButton
                  label="Отметить готовым"
                  icon={<IconCheck />}
                  tone="accent"
                  variant="text"
                  onClick={markDone}
                />
              )}
              <IconButton
                label="Завершить и к списку"
                icon={<IconFinish />}
                tone="primary"
                variant="text"
                onClick={() => {
                  updateProject((p) => ({
                    ...p,
                    stepStatus: { ...p.stepStatus, [step.id]: 'done' },
                  }))
                  flash('Готово — можно вернуться к списку')
                  clearActive()
                }}
              />
            </>
          ) : (
            <IconButton
              label={done ? 'Далее' : 'Далее (шаг ещё не заполнен)'}
              icon={<IconChevronRight />}
              tone="primary"
              variant="text"
              onClick={() => setStep(next.id)}
            />
          )}
        </div>
      </div>
    </section>
  )
}
