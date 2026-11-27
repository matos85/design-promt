import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string
  icon: ReactNode
  /** Только иконка (круг) или иконка + текст */
  variant?: 'icon' | 'text'
  tone?: 'default' | 'primary' | 'accent' | 'danger' | 'ghost'
}

export function IconButton({
  label,
  icon,
  variant = 'icon',
  tone = 'default',
  className = '',
  ...rest
}: Props) {
  const toneClass =
    tone === 'primary'
      ? 'primary'
      : tone === 'accent'
        ? 'accent'
        : tone === 'danger'
          ? 'danger'
          : tone === 'ghost'
            ? 'ghost'
            : ''

  if (variant === 'text') {
    return (
      <button
        type="button"
        className={`btn btn-with-icon ${toneClass} ${className}`.trim()}
        title={label}
        aria-label={label}
        {...rest}
      >
        {icon}
        <span>{label}</span>
      </button>
    )
  }

  return (
    <button
      type="button"
      className={`btn icon-btn ${toneClass} ${className}`.trim()}
      title={label}
      aria-label={label}
      {...rest}
    >
      {icon}
    </button>
  )
}
