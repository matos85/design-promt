import { useCallback, useState } from 'react'
import { ConfirmDangerButton } from './components/ConfirmDangerButton'
import { IconButton } from './components/IconButton'
import {
  IconDownload,
  IconFocus,
  IconHelp,
  IconHome,
  IconMenu,
  IconOpen,
  IconPlus,
} from './components/Icons'
import { OpenProjectButton, ProjectDropZone } from './components/ProjectFilePicker'
import { PhaseBreadcrumbs } from './components/PhaseBreadcrumbs'
import { Sidebar } from './components/Sidebar'
import { ThemeToggle } from './components/ThemeToggle'
import { ToastProvider, useToast } from './components/Toast'
import { STEPS } from './data/steps'
import { useStudioHotkeys } from './hooks/useStudioHotkeys'
import { downloadText } from './lib/exportHandoff'
import { exportProjectFile, projectFileName } from './lib/projectTransfer'
import { HelpPages } from './pages/HelpPages'
import { ProjectProvider, useProject } from './state/ProjectContext'
import { ThemeProvider } from './state/ThemeContext'
import { CurrentStepForm } from './steps/StepForms'

const FOCUS_KEY = 'dms.focusMode.v1'

type AppScreen = 'list' | 'help' | 'studio'

function Progress() {
  const { project } = useProject()
  if (!project) return null
  const done = STEPS.filter(
    (s) => s.isComplete(project) || project.stepStatus[s.id] === 'done',
  ).length
  const pct = Math.round((done / STEPS.length) * 100)
  return (
    <div className="progress-wrap" title={`${done} из ${STEPS.length}`}>
      <div className="progress-bar">
        <span style={{ width: `${pct}%` }} />
      </div>
      <span className="muted progress-label">
        {done}/{STEPS.length}
      </span>
    </div>
  )
}

function SaveProjectButton({ variant = 'icon' as const }) {
  const { project } = useProject()
  const { flash } = useToast()
  if (!project) return null
  return (
    <IconButton
      label="Сохранить проект в файл"
      icon={<IconDownload />}
      variant={variant}
      onClick={() => {
        downloadText(projectFileName(project), exportProjectFile(project), 'application/json')
        flash('Файл проекта сохранён — можно передать коллеге')
      }}
    />
  )
}

function ProjectList({ onOpenHelp }: { onOpenHelp: () => void }) {
  const { projects, createNew, selectProject, deleteProject } = useProject()

  return (
    <div className="empty-state">
      <div className="empty-state__actions">
        <IconButton label="Справка" icon={<IconHelp />} variant="text" onClick={onOpenHelp} />
        <ThemeToggle />
      </div>
      <div className="panel">
        <h1>Design Method Studio</h1>
        <p className="muted">
          Пошаговый инструмент: от цели сайта до готовых заданий для нейросети. Можно передать
          проект коллеге файлом и продолжить работу у него.
        </p>
        <div className="row" style={{ justifyContent: 'center', flexWrap: 'wrap', gap: 8 }}>
          <IconButton
            label="Создать проект"
            icon={<IconPlus />}
            tone="primary"
            variant="text"
            onClick={createNew}
          />
          <OpenProjectButton />
          <IconButton label="Справка" icon={<IconHelp />} variant="text" onClick={onOpenHelp} />
        </div>
        <ProjectDropZone />
        {projects.length > 0 && (
          <div style={{ marginTop: 24, textAlign: 'left' }}>
            <h3>Сохранённые</h3>
            <div className="card-list">
              {projects.map((p) => (
                <div className="card project-card" key={p.id}>
                  <div>
                    <strong>{p.meta.name || 'Без названия'}</strong>
                    <div className="muted">{p.meta.niche || 'без ниши'}</div>
                  </div>
                  <div className="row">
                    <IconButton
                      label="Открыть"
                      icon={<IconOpen />}
                      tone="primary"
                      onClick={() => selectProject(p.id)}
                    />
                    <ConfirmDangerButton
                      label="Удалить проект"
                      onConfirm={() => deleteProject(p.id)}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function StudioWorkspace({ onOpenHelp }: { onOpenHelp: () => void }) {
  const { project, createNew, clearActive } = useProject()
  const { flash } = useToast()
  const [navOpen, setNavOpen] = useState(false)
  const [focusMode, setFocusMode] = useState(() => {
    try {
      return localStorage.getItem(FOCUS_KEY) === '1'
    } catch {
      return false
    }
  })

  const openNav = useCallback(() => setNavOpen(true), [])
  const closeNav = useCallback(() => setNavOpen(false), [])

  useStudioHotkeys({
    navOpen,
    onCloseNav: closeNav,
    onOpenNav: openNav,
  })

  if (!project) return null

  const toggleFocus = () => {
    setFocusMode((prev) => {
      const next = !prev
      try {
        localStorage.setItem(FOCUS_KEY, next ? '1' : '0')
      } catch {
        /* ignore */
      }
      flash(next ? 'Режим фокуса: сайдбар скрыт ([ — меню)' : 'Режим фокуса выключен')
      if (next) setNavOpen(false)
      return next
    })
  }

  return (
    <div className={`app-shell${focusMode ? ' focus-mode' : ''}`}>
      {navOpen && (
        <button
          type="button"
          className="nav-backdrop visible"
          aria-label="Закрыть меню"
          onClick={closeNav}
        />
      )}
      <Sidebar open={navOpen} onClose={closeNav} focusMode={focusMode} />
      <main className="main">
        <div className="topbar">
          <div className="topbar-left">
            <IconButton
              label="Меню шагов ([)"
              icon={<IconMenu />}
              className={focusMode ? 'nav-menu-btn-always' : 'nav-menu-btn'}
              onClick={openNav}
            />
            <div>
              <strong>{project.meta.name || 'Без названия'}</strong>
              <div className="muted topbar-sub">
                {project.meta.niche || 'ниша не задана'} · {project.targets.join(', ') || '—'} ·{' '}
                {project.layoutStrategy}
                <span className="hotkey-hint"> · ← → шаги · Esc меню · [ меню</span>
              </div>
            </div>
          </div>
          <div className="row topbar-actions">
            <Progress />
            <SaveProjectButton />
            <OpenProjectButton variant="icon" label="Открыть файл проекта" />
            <IconButton label="Справка" icon={<IconHelp />} onClick={onOpenHelp} />
            <IconButton
              label={focusMode ? 'Выйти из фокуса' : 'Режим фокуса'}
              icon={<IconFocus />}
              tone={focusMode ? 'primary' : 'default'}
              onClick={toggleFocus}
            />
            <ThemeToggle />
            <IconButton label="Новый проект" icon={<IconPlus />} onClick={createNew} />
            <IconButton
              label="К списку проектов"
              icon={<IconHome />}
              tone="ghost"
              onClick={clearActive}
            />
          </div>
        </div>
        <PhaseBreadcrumbs />
        <CurrentStepForm />
      </main>
    </div>
  )
}

function AppInner() {
  const { project } = useProject()
  const [screen, setScreen] = useState<AppScreen>('list')
  const [helpFrom, setHelpFrom] = useState<AppScreen>('list')

  const effective: AppScreen = screen === 'help' ? 'help' : project ? 'studio' : 'list'

  const openHelp = () => {
    setHelpFrom(project ? 'studio' : 'list')
    setScreen('help')
  }

  const closeHelp = () => {
    setScreen(helpFrom === 'studio' && project ? 'studio' : 'list')
  }

  if (effective === 'help') {
    return <HelpPages onBack={closeHelp} />
  }
  if (effective === 'studio') {
    return <StudioWorkspace onOpenHelp={openHelp} />
  }
  return <ProjectList onOpenHelp={openHelp} />
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <ProjectProvider>
          <AppInner />
        </ProjectProvider>
      </ToastProvider>
    </ThemeProvider>
  )
}
