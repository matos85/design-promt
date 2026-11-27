import { useEffect, useState } from 'react'
import { IconTrash } from './Icons'
import { IconButton } from './IconButton'

/** Удаление: первое нажатие — «ещё раз», второе — действие */
export function ConfirmDangerButton({
  label,
  onConfirm,
  className = '',
}: {
  label: string
  onConfirm: () => void
  className?: string
}) {
  const [armed, setArmed] = useState(false)

  useEffect(() => {
    if (!armed) return
    const t = window.setTimeout(() => setArmed(false), 2500)
    return () => window.clearTimeout(t)
  }, [armed])

  return (
    <IconButton
      label={armed ? `Ещё раз: ${label}` : label}
      icon={<IconTrash />}
      tone="danger"
      className={`${className}${armed ? ' danger-armed' : ''}`.trim()}
      onClick={() => {
        if (!armed) {
          setArmed(true)
          return
        }
        setArmed(false)
        onConfirm()
      }}
    />
  )
}
