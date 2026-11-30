import { useState, type ReactNode } from 'react'
import { IconButton } from '../components/IconButton'
import {
  IconBook,
  IconCheck,
  IconChevronRight,
  IconCopy,
  IconDownload,
  IconHome,
  IconKeyboard,
  IconLayers,
  IconList,
  IconPlus,
  IconShield,
  IconSpark,
  IconUpload,
} from '../components/Icons'
import { PHASES, STEPS } from '../data/steps'

export type HelpSectionId =
  | 'start'
  | 'steps'
  | 'prompts'
  | 'files'
  | 'quality'
  | 'keys'
  | 'faq'

const SECTIONS: {
  id: HelpSectionId
  title: string
  blurb: string
  icon: ReactNode
}[] = [
  {
    id: 'start',
    title: 'Быстрый старт',
    blurb: 'С нуля до первого сайта',
    icon: <IconSpark />,
  },
  {
    id: 'steps',
    title: 'Шаги проекта',
    blurb: 'Что заполнять и зачем',
    icon: <IconLayers />,
  },
  {
    id: 'prompts',
    title: 'Промпты',
    blurb: 'Как копировать и отдавать нейросети',
    icon: <IconCopy />,
  },
  {
    id: 'files',
    title: 'Файлы',
    blurb: 'Экспорт, импорт, перенос',
    icon: <IconUpload />,
  },
  {
    id: 'quality',
    title: 'Качество',
    blurb: 'Режимы и обязательные поля',
    icon: <IconShield />,
  },
  {
    id: 'keys',
    title: 'Клавиши',
    blurb: 'Быстрая навигация',
    icon: <IconKeyboard />,
  },
  {
    id: 'faq',
    title: 'Частые вопросы',
    blurb: 'Если что-то не так',
    icon: <IconBook />,
  },
]

function HelpCard({
  icon,
  title,
  children,
}: {
  icon: ReactNode
  title: string
  children: ReactNode
}) {
  return (
    <div className="help-card">
      <div className="help-card__head">
        <span className="help-card__icon" aria-hidden>
          {icon}
        </span>
        <strong>{title}</strong>
      </div>
      <div className="help-card__body">{children}</div>
    </div>
  )
}

function StartPage() {
  return (
    <div className="help-stack">
      <p className="muted">
        Студия ведёт вас от цели сайта до готовых заданий для нейросети. Ниже — короткий
        маршрут без лишней теории.
      </p>
      <ol className="help-steps">
        <li>
          <span className="help-steps__icon">
            <IconPlus />
          </span>
          <div>
            <strong>Создайте проект</strong>
            <p className="muted">Или импортируйте JSON, если бриф уже был.</p>
          </div>
        </li>
        <li>
          <span className="help-steps__icon">
            <IconList />
          </span>
          <div>
            <strong>Пройдите шаги слева</strong>
            <p className="muted">Цель → контент → структура → бренд → первый экран.</p>
          </div>
        </li>
        <li>
          <span className="help-steps__icon">
            <IconCopy />
          </span>
          <div>
            <strong>Скопируйте промпты</strong>
            <p className="muted">Сначала визуал, затем код — в том же порядке в нейросеть.</p>
          </div>
        </li>
        <li>
          <span className="help-steps__icon">
            <IconDownload />
          </span>
          <div>
            <strong>Сохраните handoff</strong>
            <p className="muted">Markdown или JSON — чтобы не потерять решения.</p>
          </div>
        </li>
      </ol>
      <HelpCard icon={<IconCheck />} title="Готово, когда">
        <ul className="help-bullets">
          <li>заполнены обязательные пункты брифа;</li>
          <li>скопирован визуальный промпт и промпт для кода;</li>
          <li>нейросеть собрала сайт и вы проверили первый экран.</li>
        </ul>
      </HelpCard>
    </div>
  )
}

function StepsPage() {
  return (
    <div className="help-stack">
      <p className="muted">
        Проект разбит на фазы. Не нужно заполнять всё идеально с первого раза — можно
        возвращаться к шагам из списка замечаний.
      </p>
      <div className="help-phase-grid">
        {PHASES.map((phase) => {
          const steps = STEPS.filter((s) => s.phase === phase.id)
          return (
            <div className="help-phase" key={phase.id}>
              <div className="help-phase__title">
                <span className="help-phase__badge">{phase.id}</span>
                <div>
                  <strong>{phase.title}</strong>
                  <div className="muted">{phase.subtitle}</div>
                </div>
              </div>
              <ul className="help-phase__list">
                {steps.map((s) => (
                  <li key={s.id}>
                    <IconChevronRight size={14} />
                    <span>
                      <strong>{s.title}</strong>
                      <span className="muted"> — {s.hint}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function PromptsPage() {
  return (
    <div className="help-stack">
      <HelpCard icon={<IconCopy />} title="Порядок копирования">
        <ol className="help-ol">
          <li>Система и визуал — чтобы нейросеть поняла стиль.</li>
          <li>Код — только после визуала (или когда визуал уже готов).</li>
          <li>Проверка и правки — если нужно донастроить доступность и конверсию.</li>
        </ol>
      </HelpCard>
      <HelpCard icon={<IconSpark />} title="Как отдавать нейросети">
        <ul className="help-bullets">
          <li>Вставляйте один промпт за раз или пачкой, если всё уже доступно.</li>
          <li>Не меняйте бренд, оффер и модули «от себя» — они уже в задании.</li>
          <li>Если код недоступен — закройте обязательные пункты или сначала скопируйте визуал.</li>
        </ul>
      </HelpCard>
      <HelpCard icon={<IconList />} title="Чипы прогресса">
        <p className="muted" style={{ margin: 0 }}>
          Отметки «Система / Визуал / Код…» показывают, что уже копировали в этой сессии —
          это подсказка, а не оценка качества сайта.
        </p>
      </HelpCard>
    </div>
  )
}

function FilesPage() {
  return (
    <div className="help-stack">
      <HelpCard icon={<IconUpload />} title="Передать проект коллеге">
        <ol className="help-ol">
          <li>
            Иван нажимает <strong>Сохранить проект в файл</strong> (шапка или Handoff) → файл{' '}
            <code>.dms.json</code>.
          </li>
          <li>Отправляет файл вам (почта, мессенджер, диск).</li>
          <li>
            Вы в своей копии студии: <strong>Открыть файл проекта</strong> или перетаскиваете
            файл на стартовый экран.
          </li>
          <li>Проект открывается сразу — можно редактировать дальше.</li>
        </ol>
      </HelpCard>
      <div className="help-two">
        <HelpCard icon={<IconDownload />} title="Что сохраняется">
          <ul className="help-bullets">
            <li>Весь бриф, модули, wireframe, токены, промпт-настройки.</li>
            <li>Файл читается любой копией этой же студии.</li>
            <li>Markdown — только текстовая спека, не для обратного импорта.</li>
          </ul>
        </HelpCard>
        <HelpCard icon={<IconHome />} title="Где лежат данные">
          <p className="muted" style={{ margin: 0 }}>
            Локально проекты в браузере. Файл <code>.dms.json</code> — единственный надёжный
            способ переноса между компьютерами.
          </p>
        </HelpCard>
      </div>
    </div>
  )
}

function QualityPage() {
  return (
    <div className="help-stack">
      <HelpCard icon={<IconShield />} title="Уровень качества">
        <ul className="help-bullets">
          <li>
            <strong>Высокое качество</strong> — больше обязательных полей первого экрана,
            строже порядок «сначала визуал».
          </li>
          <li>
            <strong>Базовый</strong> — мягче требования, можно копировать код с пробелами в
            брифе.
          </li>
        </ul>
      </HelpCard>
      <HelpCard icon={<IconSpark />} title="Первый экран">
        <p className="muted">
          Для сильного результата заполните: бренд, заголовок, поддержку, CTA, атмосферу,
          типографику, движение и доказательство на объекте.
        </p>
      </HelpCard>
    </div>
  )
}

function KeysPage() {
  const rows: [string, string][] = [
    ['← / →', 'Предыдущий / следующий шаг'],
    ['[', 'Открыть меню шагов'],
    ['Esc', 'Закрыть меню'],
  ]
  return (
    <div className="help-stack">
      <HelpCard icon={<IconKeyboard />} title="Горячие клавиши">
        <table className="help-keys">
          <tbody>
            {rows.map(([k, v]) => (
              <tr key={k}>
                <td>
                  <kbd>{k}</kbd>
                </td>
                <td>{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </HelpCard>
      <p className="muted">
        Режим фокуса в шапке скрывает боковое меню — удобно на узком экране.
      </p>
    </div>
  )
}

function FaqPage() {
  const items: [string, string][] = [
    [
      'Почему нельзя скопировать код?',
      'Либо не закрыты обязательные пункты брифа, либо ещё не скопирован визуальный промпт.',
    ],
    [
      'Пропал текст после смены типа сайта?',
      'Контент по общим модулям сохраняется. Если модуль выключился — он просто скрыт, а не стёрт.',
    ],
    [
      'Как перенести проект коллеге?',
      '«Сохранить проект в файл» → отправить .dms.json → у коллеги «Открыть файл проекта».',
    ],
    [
      'Нужен ли интернет?',
      'Студия работает локально. Интернет нужен нейросети и шрифтам Google, если вы их используете на сайте.',
    ],
  ]
  return (
    <div className="help-stack">
      {items.map(([q, a]) => (
        <HelpCard key={q} icon={<IconBook />} title={q}>
          <p className="muted" style={{ margin: 0 }}>
            {a}
          </p>
        </HelpCard>
      ))}
    </div>
  )
}

function SectionBody({ id }: { id: HelpSectionId }) {
  switch (id) {
    case 'start':
      return <StartPage />
    case 'steps':
      return <StepsPage />
    case 'prompts':
      return <PromptsPage />
    case 'files':
      return <FilesPage />
    case 'quality':
      return <QualityPage />
    case 'keys':
      return <KeysPage />
    case 'faq':
      return <FaqPage />
  }
}

export function HelpPages({
  onBack,
  initialSection = 'start',
}: {
  onBack: () => void
  initialSection?: HelpSectionId
}) {
  const [section, setSection] = useState<HelpSectionId>(initialSection)
  const current = SECTIONS.find((s) => s.id === section) ?? SECTIONS[0]!

  return (
    <div className="help-shell">
      <header className="help-top">
        <div className="help-top__title">
          <span className="help-top__glyph" aria-hidden>
            <IconBook size={22} />
          </span>
          <div>
            <h1>Справка и инструкции</h1>
            <p className="muted">Как пользоваться Design Method Studio</p>
          </div>
        </div>
        <IconButton label="К проектам" icon={<IconHome />} variant="text" onClick={onBack} />
      </header>

      <div className="help-layout">
        <nav className="help-nav" aria-label="Разделы справки">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`help-nav__item${section === s.id ? ' active' : ''}`}
              onClick={() => setSection(s.id)}
            >
              <span className="help-nav__icon" aria-hidden>
                {s.icon}
              </span>
              <span className="help-nav__text">
                <strong>{s.title}</strong>
                <span className="muted">{s.blurb}</span>
              </span>
            </button>
          ))}
        </nav>

        <article className="help-content panel">
          <div className="help-content__head">
            <span className="help-content__icon" aria-hidden>
              {current.icon}
            </span>
            <div>
              <h2>{current.title}</h2>
              <p className="muted">{current.blurb}</p>
            </div>
          </div>
          <SectionBody id={section} />
        </article>
      </div>
    </div>
  )
}
