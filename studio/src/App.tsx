import { useCallback, useRef, useState } from 'react'
import { ConfirmDangerButton } from './components/ConfirmDangerButton'
import { IconButton } from './components/IconButton'
import { IconDownload, IconFocus, IconHome, IconMenu, IconOpen, IconPlus } from './components/Icons'
import { PhaseBreadcrumbs } from './components/PhaseBreadcrumbs'
import { Sidebar } from './components/Sidebar'
import { ThemeToggle } from './components/ThemeToggle'
import { ToastProvider, useToast } from './components/Toast'
import { STEPS } from './data/steps'
import { useStudioHotkeys } from './hooks/useStudioHotkeys'
import { parseProjectsFromFile } from './lib/storage'
import { ProjectProvider, useProject } from './state/ProjectContext'
import { ThemeProvider } from './state/ThemeContext'
import { CurrentStepForm } from './steps/StepForms'

const FOCUS_KEY = 'dms.focusMode.v1'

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

function ProjectList() {
  const { projects, createNew, selectProject, deleteProject, importProjects } = useProject()
  const { flash } = useToast()
  const fileRef = useRef<HTMLInputElement>(null)

  const onImportFile = async (file: File | null) => {
    if (!file) return
    try {
      const list = await parseProjectsFromFile(file)
      if (!list.length) {
        flash('В файле нет проектов')
        return
      }
      importProjects(list)
      flash(
        list.length === 1
          ? `Импортирован проект «${list[0]!.meta.name || 'без названия'}»`
          : `Импортировано проектов: ${list.length}`,
      )
    } catch {
      flash('Не удалось прочитать JSON — проверьте файл экспорта студии')
    } finally {
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  return (
    <div className="empty-state">
      <ThemeToggle className="theme-toggle-float" />
      <div className="panel">
        <h1>Design Method Studio</h1>
        <p className="muted">
          Пошаговый инструмент: от цели и targets до дизайн-пакета и промптов для нейросети.
        </p>
        <div className="row" style={{ justifyContent: 'center', flexWrap: 'wrap', gap: 8 }}>
          <IconButton
            label="Создать проект"
            icon={<IconPlus />}
            tone="primary"
            variant="text"
            onClick={createNew}
          />
          <IconButton
            label="Импорт JSON"
            icon={<IconDownload />}
            variant="text"
            onClick={() => fileRef.current?.click()}
          />
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => void onImportFile(e.target.files?.[0] ?? null)}
          />
        </div>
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

function StudioWorkspace() {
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
  return project ? <StudioWorkspace /> : <ProjectList />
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
