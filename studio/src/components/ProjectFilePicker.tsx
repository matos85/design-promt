import { useRef, useState, type DragEvent, type ReactNode } from 'react'
import { useToast } from './Toast'
import { IconButton } from './IconButton'
import { IconUpload } from './Icons'
import { parseProjectsFromFile } from '../lib/projectTransfer'
import { useProject } from '../state/ProjectContext'

export function useOpenProjectFile() {
  const { importProjects } = useProject()
  const { flash } = useToast()

  const openFile = async (file: File | null) => {
    if (!file) return false
    try {
      const list = await parseProjectsFromFile(file)
      if (!list.length) {
        flash('В файле нет проектов')
        return false
      }
      importProjects(list)
      const name = list[0]!.meta.name || 'без названия'
      flash(
        list.length === 1
          ? `Проект «${name}» открыт — можно редактировать`
          : `Открыто проектов: ${list.length}. Активен «${name}»`,
      )
      return true
    } catch (e) {
      flash(e instanceof Error ? e.message : 'Не удалось открыть файл проекта')
      return false
    }
  }

  return { openFile }
}

/** Hidden file input + button «Открыть файл проекта» */
export function OpenProjectButton({
  variant = 'text',
  label = 'Открыть файл проекта',
}: {
  variant?: 'icon' | 'text'
  label?: string
}) {
  const ref = useRef<HTMLInputElement>(null)
  const { openFile } = useOpenProjectFile()

  return (
    <>
      <IconButton
        label={label}
        icon={<IconUpload />}
        variant={variant}
        onClick={() => ref.current?.click()}
      />
      <input
        ref={ref}
        type="file"
        accept=".json,.dms.json,application/json"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0] ?? null
          void openFile(file).finally(() => {
            if (ref.current) ref.current.value = ''
          })
        }}
      />
    </>
  )
}

/** Drop zone for home screen */
export function ProjectDropZone({ children }: { children?: ReactNode }) {
  const { openFile } = useOpenProjectFile()
  const [over, setOver] = useState(false)

  const onDragOver = (e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setOver(true)
  }
  const onDragLeave = (e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setOver(false)
  }
  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setOver(false)
    const file = e.dataTransfer.files?.[0] ?? null
    void openFile(file)
  }

  return (
    <div
      className={`project-drop${over ? ' is-over' : ''}`}
      onDragOver={onDragOver}
      onDragEnter={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      {children ?? (
        <p className="muted" style={{ margin: 0 }}>
          Или перетащите сюда файл <code>.dms.json</code> / <code>.json</code> от коллеги
        </p>
      )}
    </div>
  )
}
