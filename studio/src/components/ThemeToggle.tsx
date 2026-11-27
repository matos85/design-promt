import { useTheme } from '../state/ThemeContext'
import { IconMoon, IconSun } from './Icons'

export function ThemeToggle({ className = '' }: { className?: string }) {
  const { theme, toggleTheme } = useTheme()
  const next = theme === 'light' ? 'тёмную' : 'светлую'

  return (
    <button
      type="button"
      className={`btn icon-btn ${className}`.trim()}
      onClick={toggleTheme}
      aria-label={`Переключить на ${next} тему`}
      title={theme === 'light' ? 'Тёмная тема' : 'Светлая тема'}
    >
      {theme === 'light' ? <IconMoon /> : <IconSun />}
    </button>
  )
}
