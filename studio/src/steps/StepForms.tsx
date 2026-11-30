import { useMemo, useRef, useState } from 'react'
import { CONTENT_TEMPLATES } from '../data/modules'
import { AWARD_PRECEDENTS, DEFAULT_AWARD_PRECEDENT_IDS } from '../data/awardPrecedents'
import {
  applySiteTypeDefaults,
  moveModule,
  seedWireframeFromSchema,
  siteTypeChangeWouldLoseContent,
  syncContentWithSchema,
  syncDevicesBlock,
} from '../lib/createProject'
import { emptyEnabledModules } from '../lib/contentGaps'
import { useToast } from '../components/Toast'
import { downloadText, exportHandoffMarkdown, exportProjectJson } from '../lib/exportHandoff'
import { uid } from '../lib/id'
import { buildPromptPack, type PromptMode } from '../lib/prompts'
import { promptReadiness, readinessIssueStepId } from '../lib/promptReadiness'
import { parseProjectsFromFile } from '../lib/storage'
import { useProject } from '../state/ProjectContext'
import {
  ALL_TARGETS,
  TARGET_HINTS,
  TARGET_LABELS,
  defaultContacts,
  defaultHeroBrief,
  type CraftTier,
  type HeroComposition,
  type HeroVisualType,
  type LayoutStrategy,
  type ThemeCommitment,
  type SiteType,
  type TargetId,
} from '../types/project'
import { ConfirmDangerButton } from '../components/ConfirmDangerButton'
import { IconButton } from '../components/IconButton'
import {
  IconCheck,
  IconCopy,
  IconDown,
  IconDownload,
  IconPlus,
  IconUp,
} from '../components/Icons'
import { SelectField, TextArea, TextInput } from '../components/ui'
import { StepShell } from '../components/StepShell'

export function CurrentStepForm() {
  const { project } = useProject()
  if (!project) return null
  switch (project.currentStepId) {
    case 'start':
      return <StartStep />
    case 'goal':
      return <GoalStep />
    case 'journey':
      return <JourneyStep />
    case 'errors':
      return <ErrorsStep />
    case 'siteType':
      return <SiteTypeStep />
    case 'targets':
      return <TargetsStep />
    case 'brief':
      return <BriefStep />
    case 'competitors':
      return <CompetitorsStep />
    case 'samples':
      return <SamplesStep />
    case 'semantics':
      return <SemanticsStep />
    case 'content':
      return <ContentStep />
    case 'tree':
      return <TreeStep />
    case 'schema':
      return <SchemaStep />
    case 'wireframe':
      return <WireframeStep />
    case 'brand':
      return <BrandStep />
    case 'tokens':
      return <TokensStep />
    case 'a11y':
      return <A11yStep />
    case 'components':
      return <ComponentsStep />
    case 'hero':
      return <HeroBriefStep />
    case 'contactsChannels':
      return <ContactsChannelsStep />
    case 'screens':
      return <ScreensStep />
    case 'adaptation':
      return <AdaptationStep />
    case 'finalCheck':
      return <FinalCheckStep />
    case 'handoff':
      return <HandoffStep />
    case 'prompts':
      return <PromptsStep />
    default:
      return (
        <StepShell>
          <p>Неизвестный шаг</p>
        </StepShell>
      )
  }
}

function StartStep() {
  const { project, updateProject } = useProject()
  if (!project) return null
  return (
    <StepShell>
      <div className="grid-2">
        <TextInput
          label="Название проекта"
          value={project.meta.name}
          onChange={(e) =>
            updateProject((p) => ({ ...p, meta: { ...p.meta, name: e.target.value } }))
          }
          placeholder="Например: Сайт клиники «Норд»"
        />
        <TextInput
          label="Ниша / тема"
          value={project.meta.niche}
          onChange={(e) =>
            updateProject((p) => ({ ...p, meta: { ...p.meta, niche: e.target.value } }))
          }
          placeholder="Стоматология, онлайн-школа…"
        />
        <SelectField
          label="Язык интерфейса и текстов"
          value={project.meta.language}
          onChange={(e) =>
            updateProject((p) => ({ ...p, meta: { ...p.meta, language: e.target.value } }))
          }
        >
          <option value="ru">Русский</option>
          <option value="en">English</option>
        </SelectField>
      </div>
    </StepShell>
  )
}

function GoalStep() {
  const { project, updateProject } = useProject()
  if (!project) return null
  return (
    <StepShell>
      <div className="grid-2">
        <TextArea
          label="Одна главная цель сайта"
          value={project.goal.primaryGoal}
          onChange={(e) =>
            updateProject((p) => ({ ...p, goal: { ...p.goal, primaryGoal: e.target.value } }))
          }
          placeholder="Увеличить заявки на консультацию"
        />
        <TextInput
          label="KPI конверсии"
          value={project.goal.conversionKpi}
          onChange={(e) =>
            updateProject((p) => ({ ...p, goal: { ...p.goal, conversionKpi: e.target.value } }))
          }
          placeholder="Заявка с формы / покупка"
        />
        <SelectField
          label="Тип оффера"
          value={project.goal.offerType}
          onChange={(e) =>
            updateProject((p) => ({ ...p, goal: { ...p.goal, offerType: e.target.value } }))
          }
        >
          <option value="lead">Заявка / лид</option>
          <option value="sale">Прямая продажа</option>
          <option value="subscribe">Подписка</option>
          <option value="booking">Бронь</option>
        </SelectField>
        <TextArea
          label="Текст оффера (УТП)"
          value={project.goal.offerText}
          onChange={(e) =>
            updateProject((p) => ({ ...p, goal: { ...p.goal, offerText: e.target.value } }))
          }
          placeholder="Конкретное предложение под запрос ЦА"
        />
      </div>
    </StepShell>
  )
}

function JourneyStep() {
  const { project, updateProject } = useProject()
  if (!project) return null
  return (
    <StepShell>
      <div className="card-list">
        {project.journey.map((j, idx) => (
          <div className="card" key={j.id}>
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <strong>
                Шаг {idx + 1}
              </strong>
              <ConfirmDangerButton
                label="Удалить шаг"
                onConfirm={() =>
                  updateProject((p) => ({
                    ...p,
                    journey: p.journey.filter((x) => x.id !== j.id),
                  }))
                }
              />
            </div>
            <div className="grid-2" style={{ marginTop: 8 }}>
              <TextInput
                label="Этап пути"
                value={j.title}
                onChange={(e) =>
                  updateProject((p) => ({
                    ...p,
                    journey: p.journey.map((x) =>
                      x.id === j.id ? { ...x, title: e.target.value } : x,
                    ),
                  }))
                }
              />
              <TextInput
                label="Боль"
                value={j.pain}
                onChange={(e) =>
                  updateProject((p) => ({
                    ...p,
                    journey: p.journey.map((x) =>
                      x.id === j.id ? { ...x, pain: e.target.value } : x,
                    ),
                  }))
                }
              />
              <TextInput
                label="Возражение"
                value={j.objection}
                onChange={(e) =>
                  updateProject((p) => ({
                    ...p,
                    journey: p.journey.map((x) =>
                      x.id === j.id ? { ...x, objection: e.target.value } : x,
                    ),
                  }))
                }
              />
              <SelectField
                label="Модуль на этом шаге"
                value={j.moduleKey || ''}
                onChange={(e) =>
                  updateProject((p) => ({
                    ...p,
                    journey: p.journey.map((x) =>
                      x.id === j.id ? { ...x, moduleKey: e.target.value } : x,
                    ),
                  }))
                }
              >
                <option value="">— не задан —</option>
                {project.moduleSchema
                  .filter((m) => m.enabled)
                  .map((m) => (
                    <option key={m.key} value={m.key}>
                      {m.title}
                    </option>
                  ))}
              </SelectField>
              <TextInput
                label="CTA на шаге"
                value={j.ctaHint || ''}
                onChange={(e) =>
                  updateProject((p) => ({
                    ...p,
                    journey: p.journey.map((x) =>
                      x.id === j.id ? { ...x, ctaHint: e.target.value } : x,
                    ),
                  }))
                }
                placeholder="Напр. Заказать пробный бокс"
              />
            </div>
          </div>
        ))}
      </div>
      <div className="row" style={{ marginTop: 12 }}>
        <IconButton
          label="Добавить шаг journey"
          icon={<IconPlus />}
          variant="text"
          onClick={() =>
            updateProject((p) => ({
              ...p,
              journey: [
                ...p.journey,
                {
                  id: uid('j'),
                  title: 'Новый шаг',
                  pain: '',
                  objection: '',
                  moduleKey: '',
                  ctaHint: '',
                },
              ],
            }))
          }
        />
      </div>
    </StepShell>
  )
}

function ErrorsStep() {
  const { project, updateProject } = useProject()
  if (!project) return null
  return (
    <StepShell>
      <p className="muted">Отметьте риски, которые учитываете в этом проекте (минимум 3).</p>
      <div className="checklist">
        {project.errorChecklist.map((c) => (
          <label key={c.id}>
            <input
              type="checkbox"
              checked={c.checked}
              onChange={(e) =>
                updateProject((p) => ({
                  ...p,
                  errorChecklist: p.errorChecklist.map((x) =>
                    x.id === c.id ? { ...x, checked: e.target.checked } : x,
                  ),
                }))
              }
            />
            <span>{c.label}</span>
          </label>
        ))}
      </div>
    </StepShell>
  )
}

function SiteTypeStep() {
  const { project, updateProject } = useProject()
  const { flash } = useToast()
  if (!project) return null
  const choose = (siteType: SiteType) => {
    if (siteType === project.siteType) return
    const risky = siteTypeChangeWouldLoseContent(project)
    if (risky) {
      const ok = window.confirm(
        'В модулях уже есть текст/заметки. Сменить тип сайта? Контент по общим ключам сохранится, отключённые модули просто выключатся.',
      )
      if (!ok) return
    }
    updateProject((p) => applySiteTypeDefaults(p, siteType))
    flash(risky ? 'Тип сайта обновлён, контент перенесён по ключам модулей' : 'Тип сайта обновлён')
  }
  return (
    <StepShell>
      <div className="row">
        {(
          [
            ['landing', 'Лендинг'],
            ['corporate', 'Корпоративный'],
            ['shop', 'Интернет-магазин'],
            ['other', 'Другое'],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={`chip${project.siteType === id ? ' active' : ''}`}
            onClick={() => choose(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="muted" style={{ marginTop: 12 }}>
        Выбор подставит типичный набор модулей. Уже набранный текст по ключам модулей сохраняется.
      </p>
    </StepShell>
  )
}

function TargetsStep() {
  const { project, updateProject } = useProject()
  if (!project) return null

  const toggle = (t: TargetId) => {
    updateProject((p) => {
      const has = p.targets.includes(t)
      let targets = has ? p.targets.filter((x) => x !== t) : [...p.targets, t]
      if (targets.length === 0) targets = [t]
      const ordered = ALL_TARGETS.filter((x) => targets.includes(x))
      const devicesBlock = syncDevicesBlock({ ...p, targets: ordered })
      return {
        ...p,
        targets: ordered,
        techBrief: {
          ...p.techBrief,
          devicesBlock: p.techBrief.devicesBlock.trim() ? p.techBrief.devicesBlock : devicesBlock,
        },
      }
    })
  }

  const applyPreset = (targets: TargetId[], strategy: LayoutStrategy) => {
    updateProject((p) => ({
      ...p,
      targets,
      layoutStrategy: strategy,
      techBrief: {
        ...p.techBrief,
        devicesBlock: syncDevicesBlock({ ...p, targets, layoutStrategy: strategy }),
      },
    }))
  }

  return (
    <StepShell>
      <p className="muted">Любая комбинация. Невыбранные targets не блокируют Done.</p>
      <div className="row" style={{ marginBottom: 12 }}>
        <button type="button" className="btn" onClick={() => applyPreset(['desktop'], 'separate')}>
          Только desktop
        </button>
        <button type="button" className="btn" onClick={() => applyPreset(['mobile'], 'separate')}>
          Только mobile
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => applyPreset(['desktop', 'mobile'], 'responsive')}
        >
          Desktop + mobile
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => applyPreset(['desktop', 'tablet', 'mobile'], 'responsive')}
        >
          Полный адаптив
        </button>
      </div>
      <div className="row">
        {ALL_TARGETS.map((t) => (
          <button
            key={t}
            type="button"
            className={`chip${project.targets.includes(t) ? ' active' : ''}`}
            onClick={() => toggle(t)}
          >
            {TARGET_LABELS[t]} <span className="muted">({TARGET_HINTS[t]})</span>
          </button>
        ))}
      </div>
      <div className="grid-2" style={{ marginTop: 16 }}>
        <SelectField
          label="Стратегия раскладки"
          value={project.layoutStrategy}
          onChange={(e) =>
            updateProject((p) => ({
              ...p,
              layoutStrategy: e.target.value as LayoutStrategy,
              techBrief: {
                ...p.techBrief,
                devicesBlock: syncDevicesBlock({
                  ...p,
                  layoutStrategy: e.target.value as LayoutStrategy,
                }),
              },
            }))
          }
        >
          <option value="responsive">responsive — одна структура + адаптация</option>
          <option value="separate">separate — отдельные раскладки на target</option>
        </SelectField>
        <TextArea
          label="Блок устройств в ТЗ (авто)"
          value={project.techBrief.devicesBlock || syncDevicesBlock(project)}
          onChange={(e) =>
            updateProject((p) => ({
              ...p,
              techBrief: { ...p.techBrief, devicesBlock: e.target.value },
            }))
          }
        />
      </div>
    </StepShell>
  )
}

function BriefStep() {
  const { project, updateProject } = useProject()
  if (!project) return null
  return (
    <StepShell>
      <div className="grid-2">
        <TextArea
          label="Краткое описание проекта"
          value={project.techBrief.summary}
          onChange={(e) =>
            updateProject((p) => ({
              ...p,
              techBrief: { ...p.techBrief, summary: e.target.value },
            }))
          }
        />
        <TextArea
          label="Аудитория"
          value={project.techBrief.audience}
          onChange={(e) =>
            updateProject((p) => ({
              ...p,
              techBrief: { ...p.techBrief, audience: e.target.value },
            }))
          }
        />
        <TextArea
          label="Функционал"
          value={project.techBrief.functional}
          onChange={(e) =>
            updateProject((p) => ({
              ...p,
              techBrief: { ...p.techBrief, functional: e.target.value },
            }))
          }
        />
        <TextArea
          label="Контент / материалы"
          value={project.techBrief.content}
          onChange={(e) =>
            updateProject((p) => ({
              ...p,
              techBrief: { ...p.techBrief, content: e.target.value },
            }))
          }
        />
        <TextArea
          label="Интеграции"
          value={project.techBrief.integrations}
          onChange={(e) =>
            updateProject((p) => ({
              ...p,
              techBrief: { ...p.techBrief, integrations: e.target.value },
            }))
          }
        />
        <TextArea
          label="Ограничения"
          value={project.techBrief.constraints}
          onChange={(e) =>
            updateProject((p) => ({
              ...p,
              techBrief: { ...p.techBrief, constraints: e.target.value },
            }))
          }
        />
        <TextArea
          label="Устройства / targets"
          value={project.techBrief.devicesBlock}
          onChange={(e) =>
            updateProject((p) => ({
              ...p,
              techBrief: { ...p.techBrief, devicesBlock: e.target.value },
            }))
          }
        />
      </div>
    </StepShell>
  )
}

function CompetitorsStep() {
  const { project, updateProject } = useProject()
  if (!project) return null
  return (
    <StepShell>
      <div className="card-list">
        {project.competitors.map((c) => (
          <div className="card" key={c.id}>
            <div className="grid-2">
              <TextInput
                label="Название"
                value={c.name}
                onChange={(e) =>
                  updateProject((p) => ({
                    ...p,
                    competitors: p.competitors.map((x) =>
                      x.id === c.id ? { ...x, name: e.target.value } : x,
                    ),
                  }))
                }
              />
              <TextInput
                label="URL"
                value={c.url}
                onChange={(e) =>
                  updateProject((p) => ({
                    ...p,
                    competitors: p.competitors.map((x) =>
                      x.id === c.id ? { ...x, url: e.target.value } : x,
                    ),
                  }))
                }
              />
              <TextArea
                label="Что взять"
                value={c.take}
                onChange={(e) =>
                  updateProject((p) => ({
                    ...p,
                    competitors: p.competitors.map((x) =>
                      x.id === c.id ? { ...x, take: e.target.value } : x,
                    ),
                  }))
                }
              />
              <TextArea
                label="Чего избегать"
                value={c.avoid}
                onChange={(e) =>
                  updateProject((p) => ({
                    ...p,
                    competitors: p.competitors.map((x) =>
                      x.id === c.id ? { ...x, avoid: e.target.value } : x,
                    ),
                  }))
                }
              />
            </div>
            <div style={{ marginTop: 8 }}>
              <ConfirmDangerButton
                label="Удалить конкурента"
                onConfirm={() =>
                  updateProject((p) => ({
                    ...p,
                    competitors: p.competitors.filter((x) => x.id !== c.id),
                  }))
                }
              />
            </div>
          </div>
        ))}
      </div>
      <button
        type="button"
        className="btn"
        style={{ marginTop: 12 }}
        onClick={() =>
          updateProject((p) => ({
            ...p,
            competitors: [
              ...p.competitors,
              { id: uid('comp'), name: '', url: '', notes: '', take: '', avoid: '' },
            ],
          }))
        }
      >
        + Конкурент
      </button>
    </StepShell>
  )
}

function SamplesStep() {
  const { project, updateProject } = useProject()
  if (!project) return null
  return (
    <StepShell>
      <div className="card-list">
        {project.samples.map((s) => (
          <div className="card" key={s.id}>
            <div className="grid-2">
              <TextInput
                label="Название"
                value={s.title}
                onChange={(e) =>
                  updateProject((p) => ({
                    ...p,
                    samples: p.samples.map((x) =>
                      x.id === s.id ? { ...x, title: e.target.value } : x,
                    ),
                  }))
                }
              />
              <TextInput
                label="URL"
                value={s.url}
                onChange={(e) =>
                  updateProject((p) => ({
                    ...p,
                    samples: p.samples.map((x) =>
                      x.id === s.id ? { ...x, url: e.target.value } : x,
                    ),
                  }))
                }
              />
              <TextInput
                label="Теги (хедер, оффер…)"
                value={s.tags}
                onChange={(e) =>
                  updateProject((p) => ({
                    ...p,
                    samples: p.samples.map((x) =>
                      x.id === s.id ? { ...x, tags: e.target.value } : x,
                    ),
                  }))
                }
              />
              <SelectField
                label="Target"
                value={s.target}
                onChange={(e) =>
                  updateProject((p) => ({
                    ...p,
                    samples: p.samples.map((x) =>
                      x.id === s.id
                        ? { ...x, target: e.target.value as TargetId | 'any' }
                        : x,
                    ),
                  }))
                }
              >
                <option value="any">any</option>
                {ALL_TARGETS.map((t) => (
                  <option key={t} value={t}>
                    {TARGET_LABELS[t]}
                  </option>
                ))}
              </SelectField>
              <TextArea
                label="Заметки"
                value={s.notes}
                onChange={(e) =>
                  updateProject((p) => ({
                    ...p,
                    samples: p.samples.map((x) =>
                      x.id === s.id ? { ...x, notes: e.target.value } : x,
                    ),
                  }))
                }
              />
              <TextArea
                label="Что украсть (структура, не палитра)"
                value={s.steal ?? ''}
                placeholder="напр. объект парит по центру, словомарк режет край экрана, mono-подписи на выносках"
                onChange={(e) =>
                  updateProject((p) => ({
                    ...p,
                    samples: p.samples.map((x) =>
                      x.id === s.id ? { ...x, steal: e.target.value } : x,
                    ),
                  }))
                }
              />
            </div>
          </div>
        ))}
      </div>
      <AwardGallery />
      <button
        type="button"
        className="btn"
        style={{ marginTop: 12 }}
        onClick={() =>
          updateProject((p) => ({
            ...p,
            samples: [
              ...p.samples,
              { id: uid('smp'), title: '', url: '', tags: '', target: 'any', notes: '', steal: '' },
            ],
          }))
        }
      >
        + Образец
      </button>
    </StepShell>
  )
}

/** Built-in award reference gallery → PRECEDENT MAP in award-tier prompts */
function AwardGallery() {
  const { project, updateProject } = useProject()
  if (!project) return null
  const selected = new Set(
    project.awardPrecedents.length ? project.awardPrecedents : DEFAULT_AWARD_PRECEDENT_IDS,
  )
  const toggle = (id: string) =>
    updateProject((p) => {
      const cur = new Set(p.awardPrecedents.length ? p.awardPrecedents : DEFAULT_AWARD_PRECEDENT_IDS)
      if (cur.has(id)) cur.delete(id)
      else cur.add(id)
      return { ...p, awardPrecedents: [...cur] }
    })
  return (
    <div className="card" style={{ marginTop: 16 }}>
      <strong>Референс-галерея 2026 (DesignRush best tech)</strong>
      <p className="muted" style={{ marginTop: 4 }}>
        Для craft tier «Award 2026»: отмеченные паттерны попадут в PRECEDENT MAP. Берём структуру,
        не палитру.
      </p>
      {AWARD_PRECEDENTS.map((a) => (
        <label className="schema-check" key={a.id} style={{ alignItems: 'flex-start' }}>
          <input type="checkbox" checked={selected.has(a.id)} onChange={() => toggle(a.id)} />
          <span>
            <strong>{a.name}</strong> · {a.slot} — <span className="muted">{a.steal}</span>
          </span>
        </label>
      ))}
    </div>
  )
}

function SemanticsStep() {
  const { project, updateProject } = useProject()
  if (!project) return null
  return (
    <StepShell>
      <div className="card-list">
        {project.semantics.map((s) => (
          <div className="card grid-2" key={s.id}>
            <TextInput
              label="Запрос"
              value={s.query}
              onChange={(e) =>
                updateProject((p) => ({
                  ...p,
                  semantics: p.semantics.map((x) =>
                    x.id === s.id ? { ...x, query: e.target.value } : x,
                  ),
                }))
              }
            />
            <TextInput
              label="Страница / оффер"
              value={s.pageHint}
              onChange={(e) =>
                updateProject((p) => ({
                  ...p,
                  semantics: p.semantics.map((x) =>
                    x.id === s.id ? { ...x, pageHint: e.target.value } : x,
                  ),
                }))
              }
            />
          </div>
        ))}
      </div>
      <button
        type="button"
        className="btn"
        style={{ marginTop: 12 }}
        onClick={() =>
          updateProject((p) => ({
            ...p,
            semantics: [...p.semantics, { id: uid('sem'), query: '', pageHint: '' }],
          }))
        }
      >
        + Группа запросов
      </button>
    </StepShell>
  )
}

function ContentStep() {
  const { project, updateProject } = useProject()
  if (!project) return null
  const gaps = emptyEnabledModules(project)
  return (
    <StepShell>
      {gaps.length > 0 && (
        <div className="callout warn">
          Пустой текст у включённых модулей (попадёт в промпт как MISSING): {gaps.join(', ')}
        </div>
      )}
      <div className="card-list">
        {project.contentModules.map((m) => {
          const tpl = CONTENT_TEMPLATES[m.key]
          const empty = !m.body.trim()
          return (
            <div className={`card${empty ? ' card-warn' : ''}`} key={m.id}>
              <strong>{m.title}</strong>
              {empty && <span className="status-pill">пусто</span>}
              {tpl && <p className="muted">{tpl.placeholder}</p>}
              <TextArea
                label="Текст"
                value={m.body}
                onChange={(e) =>
                  updateProject((p) => ({
                    ...p,
                    contentModules: p.contentModules.map((x) =>
                      x.id === m.id ? { ...x, body: e.target.value } : x,
                    ),
                  }))
                }
              />
              <TextInput
                label="CTA"
                value={m.cta}
                onChange={(e) =>
                  updateProject((p) => ({
                    ...p,
                    contentModules: p.contentModules.map((x) =>
                      x.id === m.id ? { ...x, cta: e.target.value } : x,
                    ),
                  }))
                }
              />
            </div>
          )
        })}
      </div>
      {project.contentModules.length === 0 && (
        <p className="muted">Сначала выберите тип сайта — подставятся шаблоны модулей.</p>
      )}
    </StepShell>
  )
}

function TreeStep() {
  const { project, updateProject } = useProject()
  if (!project) return null
  return (
    <StepShell>
      <div className="card-list">
        {project.pages.map((pg) => (
          <div className="card row" key={pg.id} style={{ justifyContent: 'space-between' }}>
            <TextInput
              label="Страница"
              value={pg.title}
              onChange={(e) =>
                updateProject((p) => ({
                  ...p,
                  pages: p.pages.map((x) =>
                    x.id === pg.id ? { ...x, title: e.target.value } : x,
                  ),
                }))
              }
            />
            <ConfirmDangerButton
              label="Удалить страницу"
              onConfirm={() =>
                updateProject((p) => ({
                  ...p,
                  pages: p.pages.filter((x) => x.id !== pg.id),
                }))
              }
            />
          </div>
        ))}
      </div>
      <div className="row" style={{ marginTop: 12 }}>
        <button
          type="button"
          className="btn"
          onClick={() =>
            updateProject((p) => ({
              ...p,
              pages: [...p.pages, { id: uid('page'), title: 'Новая страница', parentId: null }],
            }))
          }
        >
          + Страница
        </button>
        <button
          type="button"
          className="btn"
          onClick={() =>
            updateProject((p) => {
              const extras = ['О компании', 'Контакты', 'Доставка и оплата'].filter(
                (title) => !p.pages.some((x) => x.title.trim() === title),
              )
              return {
                ...p,
                pages: [
                  ...p.pages,
                  ...extras.map((title) => ({ id: uid('page'), title, parentId: null })),
                ],
              }
            })
          }
        >
          + Типовые страницы
        </button>
      </div>
    </StepShell>
  )
}

function SchemaStep() {
  const { project, updateProject } = useProject()
  if (!project) return null
  return (
    <StepShell>
      <p className="muted">
        Включайте модули, порядок, заметки и imagery — всё уходит в Quality Kernel / промпты.
      </p>
      <div className="card-list">
        {project.moduleSchema.map((m, index) => (
          <div className="card schema-row" key={m.id}>
            <label className="schema-check">
              <input
                type="checkbox"
                checked={m.enabled}
                onChange={(e) =>
                  updateProject((p) =>
                    syncContentWithSchema({
                      ...p,
                      moduleSchema: p.moduleSchema.map((x) =>
                        x.id === m.id ? { ...x, enabled: e.target.checked } : x,
                      ),
                    }),
                  )
                }
              />
              <span>
                <strong>
                  {index + 1}. {m.title}
                </strong>{' '}
                <span className="muted">({m.key})</span>
              </span>
            </label>
            <div className="row">
              <IconButton
                label="Выше"
                icon={<IconUp />}
                disabled={index === 0}
                onClick={() => updateProject((p) => moveModule(p, m.id, -1))}
              />
              <IconButton
                label="Ниже"
                icon={<IconDown />}
                disabled={index === project.moduleSchema.length - 1}
                onClick={() => updateProject((p) => moveModule(p, m.id, 1))}
              />
            </div>
            {m.enabled && (
              <div className="grid-2" style={{ marginTop: 8, width: '100%' }}>
                <TextInput
                  label="Заметки модуля (layout)"
                  value={m.notes}
                  onChange={(e) =>
                    updateProject((p) => ({
                      ...p,
                      moduleSchema: p.moduleSchema.map((x) =>
                        x.id === m.id ? { ...x, notes: e.target.value } : x,
                      ),
                    }))
                  }
                  placeholder="Колонки, media left/right, плотность…"
                />
                <SelectField
                  label="Imagery"
                  value={m.imagery || ''}
                  onChange={(e) =>
                    updateProject((p) => ({
                      ...p,
                      moduleSchema: p.moduleSchema.map((x) =>
                        x.id === m.id ? { ...x, imagery: e.target.value } : x,
                      ),
                    }))
                  }
                >
                  <option value="">—</option>
                  <option value="product-scene">product-scene</option>
                  <option value="team">team</option>
                  <option value="quote">quote</option>
                  <option value="none">none</option>
                </SelectField>
              </div>
            )}
          </div>
        ))}
      </div>
    </StepShell>
  )
}

function WireframeStep() {
  const { project, updateProject } = useProject()
  const [target, setTarget] = useState<TargetId | null>(null)
  if (!project) return null
  const active = target && project.targets.includes(target) ? target : project.targets[0]
  if (!active) {
    return (
      <StepShell>
        <p>Сначала выберите targets.</p>
      </StepShell>
    )
  }
  const layout = project.layouts[active]
  const blocks = layout?.wireframe ?? []

  return (
    <StepShell>
      <div className="target-switch">
        {project.targets.map((t) => (
          <button
            key={t}
            type="button"
            className={`chip${active === t ? ' active' : ''}`}
            onClick={() => setTarget(t)}
          >
            {TARGET_LABELS[t]}
            {project.layouts[t]?.approved ? ' ✓' : ''}
          </button>
        ))}
      </div>
      <div className="row" style={{ marginBottom: 12 }}>
        <button
          type="button"
          className="btn"
          onClick={() =>
            updateProject((p) => ({
              ...p,
              layouts: { ...p.layouts, [active]: seedWireframeFromSchema(p, active) },
            }))
          }
        >
          Заполнить из схемы модулей
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => {
            const baseTarget = project.targets[0]
            const base = baseTarget ? project.layouts[baseTarget] : undefined
            if (!base || baseTarget === active) return
            updateProject((p) => ({
              ...p,
              layouts: {
                ...p.layouts,
                [active]: {
                  ...base,
                  approved: false,
                  wireframe: base.wireframe.map((b) => ({ ...b, id: uid('wf') })),
                },
              },
            }))
          }}
        >
          Скопировать с первого target
        </button>
        <button
          type="button"
          className={`btn${layout?.approved ? ' primary' : ' accent'}`}
          onClick={() =>
            updateProject((p) => ({
              ...p,
              layouts: {
                ...p.layouts,
                [active]: {
                  ...(p.layouts[active] ?? {
                    wireframe: [],
                    approved: false,
                    adaptationNotes: '',
                    pageNotes: {},
                  }),
                  approved: !p.layouts[active]?.approved,
                },
              },
            }))
          }
        >
          {layout?.approved ? 'Снять утверждение' : 'Утвердить wireframe'}
        </button>
      </div>
      <div className="wf-layout">
        {blocks.length > 0 && (
          <nav className="wf-minimap" aria-label="Карта модулей wireframe">
            <div className="wf-minimap-title">Модули</div>
            {blocks.map((b, i) => (
              <a key={b.id} className="wf-minimap-link" href={`#wf-${b.id}`}>
                <span>{i + 1}</span>
                {b.title}
              </a>
            ))}
          </nav>
        )}
        <div className="wf-list">
          {blocks.map((b, i) => (
            <div className="wf-item" key={b.id} id={`wf-${b.id}`}>
              <span className="idx">{i + 1}</span>
              <div style={{ flex: 1 }}>
                <strong>{b.title}</strong>
                <input
                  style={{ width: '100%', marginTop: 4 }}
                  value={b.note}
                  placeholder="Заметка к блоку"
                  onChange={(e) =>
                    updateProject((p) => {
                      const cur = p.layouts[active]
                      if (!cur) return p
                      return {
                        ...p,
                        layouts: {
                          ...p.layouts,
                          [active]: {
                            ...cur,
                            wireframe: cur.wireframe.map((x) =>
                              x.id === b.id ? { ...x, note: e.target.value } : x,
                            ),
                          },
                        },
                      }
                    })
                  }
                />
              </div>
            </div>
          ))}
        </div>
      </div>
      {project.layoutStrategy === 'separate' && (
        <p className="muted" style={{ marginTop: 12 }}>
          Режим separate: утвердите wireframe отдельно для каждого target.
        </p>
      )}
    </StepShell>
  )
}

function BrandStep() {
  const { project, updateProject } = useProject()
  if (!project) return null
  return (
    <StepShell>
      <div className="grid-2">
        <TextInput
          label="Название компании / бренда"
          value={project.brand.companyName}
          onChange={(e) =>
            updateProject((p) => ({ ...p, brand: { ...p.brand, companyName: e.target.value } }))
          }
        />
        <TextInput
          label="Тон коммуникации"
          value={project.brand.tone}
          onChange={(e) =>
            updateProject((p) => ({ ...p, brand: { ...p.brand, tone: e.target.value } }))
          }
          placeholder="Спокойный экспертный / тёплый заботливый…"
        />
        <TextArea
          label="Логотип — заметки"
          value={project.brand.logoNotes}
          onChange={(e) =>
            updateProject((p) => ({ ...p, brand: { ...p.brand, logoNotes: e.target.value } }))
          }
        />
      </div>
    </StepShell>
  )
}

function TokensStep() {
  const { project, updateProject } = useProject()
  if (!project) return null
  const t = project.tokens
  const set = (key: keyof typeof t, value: string) =>
    updateProject((p) => ({ ...p, tokens: { ...p.tokens, [key]: value } }))
  const swatches: { key: keyof typeof t; label: string }[] = [
    { key: 'primary', label: 'Primary' },
    { key: 'secondary', label: 'Secondary' },
    { key: 'background', label: 'Background' },
    { key: 'surface', label: 'Surface' },
    { key: 'text', label: 'Text' },
    { key: 'accent', label: 'Accent' },
  ]
  return (
    <StepShell>
      <div className="grid-2">
        {(
          [
            ['primary', 'Primary'],
            ['secondary', 'Secondary'],
            ['background', 'Background'],
            ['surface', 'Surface'],
            ['text', 'Text'],
            ['accent', 'Accent'],
            ['fontDisplay', 'Display font'],
            ['fontBody', 'Body font'],
            ['radius', 'Radius'],
            ['spacingBase', 'Spacing base'],
            ['mobileTapMin', 'Mobile tap min'],
          ] as const
        ).map(([key, label]) => (
          <TextInput key={key} label={label} value={t[key]} onChange={(e) => set(key, e.target.value)} />
        ))}
      </div>
      <p className="muted" style={{ marginTop: 12 }}>
        Превью ниже живое: меняй hex/шрифт — блок обновляется сразу. Если почти не видно разницы,
        значения близки к дефолту студии.
      </p>
      <div className="row" style={{ marginTop: 8, gap: 8 }}>
        {swatches.map((s) => (
          <div key={s.key} style={{ textAlign: 'center' }}>
            <div
              title={`${s.label}: ${t[s.key]}`}
              style={{
                width: 44,
                height: 44,
                borderRadius: 8,
                background: t[s.key],
                border: '1px solid var(--panel-border)',
              }}
            />
            <div className="muted" style={{ fontSize: 11, marginTop: 4 }}>
              {s.label}
            </div>
            <div className="mono" style={{ fontSize: 10, maxHeight: 'none', padding: '2px 4px' }}>
              {t[s.key]}
            </div>
          </div>
        ))}
      </div>
      <div
        style={{
          marginTop: 16,
          padding: t.spacingBase,
          background: t.background,
          border: `1px solid ${t.primary}`,
          borderRadius: t.radius,
        }}
      >
        <div
          style={{
            background: t.surface,
            color: t.text,
            borderRadius: t.radius,
            padding: `calc(${t.spacingBase} * 2)`,
            border: `1px solid ${t.secondary}`,
          }}
        >
          <div style={{ fontFamily: `"${t.fontDisplay}", serif`, fontSize: '1.5rem', color: t.primary }}>
            Корень — превью {t.fontDisplay}
          </div>
          <p style={{ fontFamily: `"${t.fontBody}", sans-serif`, margin: '8px 0 12px' }}>
            Текст ({t.fontBody}) на surface {t.surface}, фон снаружи {t.background}.
          </p>
          <button
            type="button"
            style={{
              background: t.accent,
              border: `1px solid ${t.accent}`,
              color: '#fff',
              borderRadius: t.radius,
              minHeight: t.mobileTapMin,
              minWidth: t.mobileTapMin,
              padding: `0 calc(${t.spacingBase} * 2)`,
              fontWeight: 600,
              cursor: 'default',
            }}
          >
            CTA · radius {t.radius} · tap {t.mobileTapMin}
          </button>
        </div>
      </div>
    </StepShell>
  )
}

function A11yStep() {
  const { project, updateProject } = useProject()
  if (!project) return null
  return (
    <StepShell>
      <div className="checklist">
        {project.a11yChecklist.map((c) => (
          <label key={c.id}>
            <input
              type="checkbox"
              checked={c.checked}
              onChange={(e) =>
                updateProject((p) => ({
                  ...p,
                  a11yChecklist: p.a11yChecklist.map((x) =>
                    x.id === c.id ? { ...x, checked: e.target.checked } : x,
                  ),
                }))
              }
            />
            <span>{c.label}</span>
          </label>
        ))}
      </div>
    </StepShell>
  )
}

function ComponentsStep() {
  const { project, updateProject } = useProject()
  if (!project) return null
  return (
    <StepShell>
      <div className="card-list">
        {project.components.map((c) => (
          <div className="card grid-2" key={c.id}>
            <TextInput
              label="Имя"
              value={c.name}
              onChange={(e) =>
                updateProject((p) => ({
                  ...p,
                  components: p.components.map((x) =>
                    x.id === c.id ? { ...x, name: e.target.value } : x,
                  ),
                }))
              }
            />
            <TextInput
              label="Состояния"
              value={c.states}
              onChange={(e) =>
                updateProject((p) => ({
                  ...p,
                  components: p.components.map((x) =>
                    x.id === c.id ? { ...x, states: e.target.value } : x,
                  ),
                }))
              }
            />
            <TextArea
              label="Описание"
              value={c.description}
              onChange={(e) =>
                updateProject((p) => ({
                  ...p,
                  components: p.components.map((x) =>
                    x.id === c.id ? { ...x, description: e.target.value } : x,
                  ),
                }))
              }
            />
            <TextArea
              label="Заметки по targets"
              value={c.targetNotes}
              onChange={(e) =>
                updateProject((p) => ({
                  ...p,
                  components: p.components.map((x) =>
                    x.id === c.id ? { ...x, targetNotes: e.target.value } : x,
                  ),
                }))
              }
            />
          </div>
        ))}
      </div>
      <button
        type="button"
        className="btn"
        style={{ marginTop: 12 }}
        onClick={() =>
          updateProject((p) => ({
            ...p,
            components: [
              ...p.components,
              {
                id: uid('cmp'),
                name: 'NewComponent',
                description: '',
                states: 'default',
                targetNotes: '',
              },
            ],
          }))
        }
      >
        + Компонент
      </button>
    </StepShell>
  )
}

function HeroBriefStep() {
  const { project, updateProject } = useProject()
  if (!project) return null
  const h = project.heroBrief ?? defaultHeroBrief()
  const set = (patch: Partial<typeof h>) =>
    updateProject((p) => ({
      ...p,
      heroBrief: { ...(p.heroBrief ?? defaultHeroBrief()), ...patch },
    }))
  return (
    <StepShell>
      <p className="muted">
        Контракт первого экрана → HERO SPEC в каждом visual/code промпте. Одна композиция, без
        мусора в hero.
      </p>
      <div className="grid-2">
        <TextInput
          label="Brand signal (словомарк / имя)"
          value={h.brandSignal}
          onChange={(e) => set({ brandSignal: e.target.value })}
          placeholder={project.brand.companyName || 'Название бренда'}
        />
        <TextInput
          label="Primary CTA"
          value={h.primaryCta}
          onChange={(e) => set({ primaryCta: e.target.value })}
          placeholder="Заказать…"
        />
        <TextInput
          label="Headline (H1)"
          value={h.headline}
          onChange={(e) => set({ headline: e.target.value })}
        />
        <SelectField
          label="Dominant visual"
          value={h.visualType}
          onChange={(e) => set({ visualType: e.target.value as HeroVisualType })}
        >
          <option value="product-scene">product-scene</option>
          <option value="photo">photo</option>
          <option value="illustration">illustration</option>
          <option value="other">other</option>
        </SelectField>
      </div>
      <TextArea
        label="Support line"
        value={h.support}
        onChange={(e) => set({ support: e.target.value })}
        placeholder="Одна короткая поддерживающая фраза"
      />
      <TextArea
        label="Forbidden in hero"
        value={h.forbiddenInHero}
        onChange={(e) => set({ forbiddenInHero: e.target.value })}
      />
      <TextInput
        label="Art direction keywords"
        value={h.artDirectionKeywords}
        onChange={(e) => set({ artDirectionKeywords: e.target.value })}
        placeholder="напр. подоконниковый editorial, тёплый home-grow — не «modern clean»"
      />
      <CraftTierToggle />
      <div className="card" style={{ marginTop: 12 }}>
        <strong>Art direction hero (для Award 2026)</strong>
        <p className="muted" style={{ marginTop: 4 }}>
          Конкретика вместо «красиво»: композиция, свет/материал, поведение типографики, motion,
          доказательство в визуале.
        </p>
        <div className="grid-2">
          <SelectField
            label="Композиция первого экрана"
            value={h.composition}
            onChange={(e) => set({ composition: e.target.value as HeroComposition })}
          >
            <option value="">авто (по visual type)</option>
            <option value="floating-object">floating-object — объект парит (Alethia)</option>
            <option value="type-poster">type-poster — словомарк как визуал (Voltpile)</option>
            <option value="full-bleed-scene">full-bleed-scene — сцена от края до края</option>
            <option value="asymmetric-editorial">asymmetric-editorial — 7/5, тип через гаттер</option>
          </SelectField>
          <SelectField
            label="Тема"
            value={h.themeCommitment}
            onChange={(e) => set({ themeCommitment: e.target.value as ThemeCommitment })}
          >
            <option value="">авто (dark)</option>
            <option value="dark">dark — глубокий фон из primary</option>
            <option value="light">light — бумага + зерно</option>
            <option value="flip-light-to-dark">flip — светлый обзор → тёмные детали</option>
          </SelectField>
        </div>
        <TextArea
          label="Атмосфера: материалы и свет"
          value={h.atmosphere}
          onChange={(e) => set({ atmosphere: e.target.value })}
          placeholder="напр. влажный кокосовый субстрат, крафт-картон, утренний боковой свет из окна, зерно 6%"
        />
        <TextInput
          label="Типографика display"
          value={h.typeTreatment}
          onChange={(e) => set({ typeTreatment: e.target.value })}
          placeholder="напр. словомарк 16vw, tracking −0.04em, нижний край режет ростки"
        />
        <TextInput
          label="Signature motion (доказывает оффер)"
          value={h.signatureMotion}
          onChange={(e) => set({ signatureMotion: e.target.value })}
          placeholder="напр. скролл растит ростки день 1 → 7"
        />
        <TextInput
          label="Доказательство в визуале (readouts)"
          value={h.proofDetail}
          onChange={(e) => set({ proofDetail: e.target.value })}
          placeholder="напр. mono-подписи на выносках: «ДЕНЬ 6 · 4,2 СМ · ВСХОЖЕСТЬ 96%»"
        />
      </div>
    </StepShell>
  )
}

function CraftTierToggle() {
  const { project, updateProject } = useProject()
  if (!project) return null
  return (
    <SelectField
      label="Craft tier"
      value={project.craftTier}
      onChange={(e) => {
        const craftTier = e.target.value as CraftTier
        updateProject((p) => ({
          ...p,
          craftTier,
          awardPrecedents:
            craftTier === 'award-2026' && !p.awardPrecedents.length
              ? [...DEFAULT_AWARD_PRECEDENT_IDS]
              : p.awardPrecedents,
        }))
      }}
    >
      <option value="award-2026">Award 2026 — гарантия craft (DesignRush bar, без обхода гейтов)</option>
      <option value="conversion">Conversion — без гарантии (можно ASSUMPTION / skip visual)</option>
    </SelectField>
  )
}

function ContactsChannelsStep() {
  const { project, updateProject } = useProject()
  if (!project) return null
  const c = project.contacts ?? defaultContacts()
  const set = (patch: Partial<typeof c>) =>
    updateProject((p) => ({
      ...p,
      contacts: { ...(p.contacts ?? defaultContacts()), ...patch },
    }))
  return (
    <StepShell>
      <p className="muted">
        Полные примеры каналов или «скрывать пустые». Плейсхолдер «+7…» блокирует readiness.
      </p>
      <div className="grid-2">
        <TextInput
          label="Телефон"
          value={c.phone}
          onChange={(e) => set({ phone: e.target.value })}
          placeholder="+7 900 000-00-00"
        />
        <TextInput
          label="Email"
          value={c.email}
          onChange={(e) => set({ email: e.target.value })}
          placeholder="hello@example.com"
        />
        <TextInput
          label="Telegram"
          value={c.telegram}
          onChange={(e) => set({ telegram: e.target.value })}
          placeholder="t.me/brand_example"
        />
        <TextInput
          label="WhatsApp"
          value={c.whatsapp}
          onChange={(e) => set({ whatsapp: e.target.value })}
          placeholder="wa.me/79000000000"
        />
      </div>
      <label className="schema-check" style={{ marginTop: 12 }}>
        <input
          type="checkbox"
          checked={c.hideIncomplete}
          onChange={(e) => set({ hideIncomplete: e.target.checked })}
        />
        <span>Скрывать пустые каналы в промпте (не выдумывать)</span>
      </label>
    </StepShell>
  )
}

function ScreensStep() {
  const { project, updateProject } = useProject()
  const [target, setTarget] = useState<TargetId | null>(null)
  if (!project) return null
  const active = target && project.targets.includes(target) ? target : project.targets[0]
  if (!active) {
    return (
      <StepShell>
        <p>Нет активных targets.</p>
      </StepShell>
    )
  }
  const layout = project.layouts[active]
  return (
    <StepShell>
      <div className="target-switch">
        {project.targets.map((t) => (
          <button
            key={t}
            type="button"
            className={`chip${active === t ? ' active' : ''}`}
            onClick={() => setTarget(t)}
          >
            {TARGET_LABELS[t]}
          </button>
        ))}
      </div>
      <div className="card-list">
        {project.pages.map((pg) => (
          <div className="card" key={pg.id}>
            <TextArea
              label={`Спека: ${pg.title} · ${TARGET_LABELS[active]}`}
              value={layout?.pageNotes[pg.id] ?? ''}
              onChange={(e) =>
                updateProject((p) => {
                  const cur = p.layouts[active] ?? {
                    wireframe: [],
                    approved: false,
                    adaptationNotes: '',
                    pageNotes: {},
                  }
                  return {
                    ...p,
                    layouts: {
                      ...p.layouts,
                      [active]: {
                        ...cur,
                        pageNotes: { ...cur.pageNotes, [pg.id]: e.target.value },
                      },
                    },
                  }
                })
              }
              placeholder="Иерархия, CTA, что важно на этом экране…"
            />
          </div>
        ))}
      </div>
    </StepShell>
  )
}

function AdaptationStep() {
  const { project, updateProject } = useProject()
  if (!project) return null
  return (
    <StepShell>
      <p className="muted">
        Strategy: <strong>{project.layoutStrategy}</strong>. Опишите поведение модулей на каждом
        активном target.
      </p>
      <div className="card-list">
        {project.targets.map((t) => (
          <div className="card" key={t}>
            <TextArea
              label={`${TARGET_LABELS[t]} — правила адаптации / separate-раскладка`}
              value={project.layouts[t]?.adaptationNotes ?? ''}
              onChange={(e) =>
                updateProject((p) => {
                  const cur = p.layouts[t] ?? {
                    wireframe: [],
                    approved: false,
                    adaptationNotes: '',
                    pageNotes: {},
                  }
                  return {
                    ...p,
                    layouts: {
                      ...p.layouts,
                      [t]: { ...cur, adaptationNotes: e.target.value },
                    },
                  }
                })
              }
              placeholder={
                project.layoutStrategy === 'responsive'
                  ? 'Что стопкается, прячется, меняет порядок; размеры CTA…'
                  : 'Полная отдельная раскладка для этого target…'
              }
            />
          </div>
        ))}
      </div>
    </StepShell>
  )
}

function FinalCheckStep() {
  const { project, updateProject } = useProject()
  if (!project) return null
  return (
    <StepShell>
      <h3>Чеклист продающего сайта</h3>
      <div className="checklist">
        {project.sellingChecklist.map((c) => (
          <label key={c.id}>
            <input
              type="checkbox"
              checked={c.checked}
              onChange={(e) =>
                updateProject((p) => ({
                  ...p,
                  sellingChecklist: p.sellingChecklist.map((x) =>
                    x.id === c.id ? { ...x, checked: e.target.checked } : x,
                  ),
                }))
              }
            />
            <span>{c.label}</span>
          </label>
        ))}
      </div>
    </StepShell>
  )
}

function HandoffStep() {
  const { project, updateProject, importProjects } = useProject()
  const { flash } = useToast()
  const fileRef = useRef<HTMLInputElement>(null)
  if (!project) return null
  const md = useMemo(() => exportHandoffMarkdown(project), [project])
  const gaps = emptyEnabledModules(project)
  return (
    <StepShell>
      {gaps.length > 0 && (
        <div className="callout warn">
          Перед экспортом желательно заполнить контент: {gaps.join(', ')}
        </div>
      )}
      <TextArea
        label="Заметки для разработчика / конструктора"
        value={project.handoffNotes}
        onChange={(e) => updateProject((p) => ({ ...p, handoffNotes: e.target.value }))}
        placeholder="Приоритеты, исключения, доступы, что не трогать…"
      />
      <div className="row" style={{ margin: '12px 0' }}>
        <IconButton
          label="Скачать Markdown"
          icon={<IconDownload />}
          tone="primary"
          variant="text"
          onClick={() => {
            downloadText(`${project.meta.name || 'project'}-handoff.md`, md, 'text/markdown')
            updateProject((p) => ({
              ...p,
              stepStatus: { ...p.stepStatus, handoff: 'done' },
            }))
            flash('Markdown скачан · handoff отмечен')
          }}
        />
        <IconButton
          label="Скачать JSON"
          icon={<IconDownload />}
          variant="text"
          onClick={() => {
            downloadText(
              `${project.meta.name || 'project'}.json`,
              exportProjectJson(project),
              'application/json',
            )
            flash('JSON скачан')
          }}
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
          onChange={(e) => {
            const file = e.target.files?.[0]
            if (!file) return
            void parseProjectsFromFile(file)
              .then((list) => {
                if (!list.length) {
                  flash('В файле нет проектов')
                  return
                }
                importProjects(list)
                flash(`Импортировано: ${list.length}`)
              })
              .catch(() => flash('Не удалось прочитать JSON'))
              .finally(() => {
                if (fileRef.current) fileRef.current.value = ''
              })
          }}
        />
      </div>
      <pre className="mono">{md.slice(0, 4000)}{md.length > 4000 ? '\n…' : ''}</pre>
    </StepShell>
  )
}

function PromptsStep() {
  const { project, updateProject, setStep } = useProject()
  const { flash } = useToast()
  /** Pipeline default: visual per target, then code — not a dump of everything first */
  const [mode, setMode] = useState<PromptMode>('all-targets-separate')
  const [single, setSingle] = useState<TargetId>('desktop')
  const [copied, setCopied] = useState<string | null>(null)
  const [openId, setOpenId] = useState<string | null>('system')
  const [allowAssumption, setAllowAssumption] = useState(false)
  const [skipVisualGate, setSkipVisualGate] = useState(false)
  const [copiedStages, setCopiedStages] = useState<Set<string>>(() => new Set())
  if (!project) return null
  const activeSingle = project.targets.includes(single) ? single : project.targets[0]

  const pack = buildPromptPack(
    project,
    mode,
    mode === 'single-target' ? activeSingle : undefined,
  )
  const readiness = promptReadiness(project)
  const locked = readiness.guaranteeLocked
  const effectiveSkipVisual = locked ? false : skipVisualGate
  const effectiveAllowAssumption = locked ? false : allowAssumption
  const visualCopied = copiedStages.has('visual') || effectiveSkipVisual
  const readinessBlocksCode = !readiness.ok && !effectiveAllowAssumption
  const visualBlocksCode = !visualCopied
  const codeBlocked = readinessBlocksCode || visualBlocksCode
  const blockedPack = pack.filter(
    (x) => (x.stage === 'code' || x.stage === 'fix') && codeBlocked,
  )
  const packAvailable = pack.filter((x) => !blockedPack.includes(x))
  const packBlockReason = readinessBlocksCode
    ? `${readiness.critical.length} критических пробелов в брифе`
    : 'visual-first gate: скопируйте хотя бы один visual-промпт'

  const markCopied = (id: string, stage?: string | string[]) => {
    setCopied(id)
    if (stage) {
      const list = Array.isArray(stage) ? stage : [stage]
      setCopiedStages((prev) => new Set([...prev, ...list]))
    }
    updateProject((p) => ({
      ...p,
      stepStatus: { ...p.stepStatus, prompts: 'done' },
    }))
  }

  const copyItem = async (item: (typeof pack)[0]) => {
    if ((item.stage === 'code' || item.stage === 'fix') && codeBlocked) {
      if (readinessBlocksCode) {
        flash('Сначала закройте critical readiness или включите ASSUMPTION')
      } else {
        flash('Сначала скопируйте visual (или снимите visual-first gate)')
      }
      return
    }
    await navigator.clipboard.writeText(item.body)
    markCopied(item.id, item.stage)
    flash('Промпт в буфере')
  }

  const pipelineHint = [
    { stage: 'system', label: '1. System' },
    { stage: 'visual', label: '2. Visual' },
    { stage: 'code', label: '3. Code' },
    { stage: 'a11y', label: '4. A11y' },
    { stage: 'fix', label: '5. Fix' },
  ]

  return (
    <StepShell finishMode>
      <p className="muted">
        Pipeline: <strong>system → visual → code → a11y → fix</strong>. Award 2026 (по умолчанию)
        блокирует code без готового brief + visual; в промпте — GUARANTEE LOOP (screenshot → score →
        rewrite до ≥16/20).
      </p>
      {locked && (
        <div className="callout" style={{ marginBottom: 12 }}>
          <strong>Гарантия Award 2026 включена</strong>
          <p className="muted" style={{ marginTop: 6 }}>
            Обход readiness и visual-first отключён. Заполните hero (atmosphere, type, motion,
            proof, composition, theme) и утвердите wireframe — иначе code не скопируется.
          </p>
        </div>
      )}
      <div className="row" style={{ flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        {pipelineHint.map((s) => (
          <span
            key={s.stage}
            className={`chip${copiedStages.has(s.stage) ? ' active' : ''}`}
            title={copiedStages.has(s.stage) ? 'скопировано' : 'ещё не копировали'}
          >
            {copiedStages.has(s.stage) ? '✓ ' : ''}
            {s.label}
          </span>
        ))}
      </div>
      {readiness.issues.length > 0 && (
        <div className="callout warn">
          <strong>Prompt readiness</strong>
          {!readiness.heroReady && (
            <p className="muted" style={{ marginTop: 6 }}>
              Hero brief неполный — code/visual будут слабее (нужны H1, CTA, art direction).
            </p>
          )}
          <ul style={{ margin: '8px 0 0', paddingLeft: 18 }}>
            {readiness.issues.map((i) => (
              <li key={i.id}>
                [{i.severity}]{' '}
                <button
                  type="button"
                  className="btn ghost"
                  style={{ padding: 0, height: 'auto', font: 'inherit', textAlign: 'left' }}
                  onClick={() => setStep(readinessIssueStepId(i.id))}
                  title="Перейти к шагу"
                >
                  {i.message}
                </button>
              </li>
            ))}
          </ul>
          {!readiness.ok && readiness.canOverride && (
            <label className="schema-check" style={{ marginTop: 10 }}>
              <input
                type="checkbox"
                checked={allowAssumption}
                onChange={(e) => setAllowAssumption(e.target.checked)}
              />
              <span>Allow ASSUMPTION — копировать code/fix несмотря на critical gaps</span>
            </label>
          )}
          {!readiness.ok && locked && (
            <p className="muted" style={{ marginTop: 10 }}>
              Award 2026: ASSUMPTION-обход недоступен — закройте critical пункты выше.
            </p>
          )}
        </div>
      )}
      {visualBlocksCode && (
        <div className="callout warn">
          <strong>Visual-first gate</strong>
          <p className="muted" style={{ marginTop: 6 }}>
            Скопируйте хотя бы один visual-промпт, прежде чем копировать code/fix.
          </p>
          <div className="row" style={{ marginTop: 8, flexWrap: 'wrap', gap: 8 }}>
            {pack
              .filter((i) => i.stage === 'visual')
              .map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="btn"
                  onClick={() => void copyItem(item)}
                >
                  Скопировать: {item.title}
                </button>
              ))}
          </div>
          {!locked && (
            <label className="schema-check" style={{ marginTop: 8 }}>
              <input
                type="checkbox"
                checked={skipVisualGate}
                onChange={(e) => setSkipVisualGate(e.target.checked)}
              />
              <span>Пропустить gate (только если visual уже прогнан во внешней модели)</span>
            </label>
          )}
          {locked && (
            <p className="muted" style={{ marginTop: 8 }}>
              Award 2026: skip visual запрещён.
            </p>
          )}
        </div>
      )}
      <div className="grid-2">
        <SelectField
          label="Режим генерации"
          value={mode}
          onChange={(e) => setMode(e.target.value as PromptMode)}
        >
          <option value="all-targets-separate">Pipeline: visual по каждому target</option>
          <option value="single-target">Один target</option>
          <option value="combo-responsive">Combo visual на все targets</option>
        </SelectField>
        <CraftTierToggle />
        {mode === 'single-target' && (
          <SelectField
            label="Target"
            value={activeSingle}
            onChange={(e) => setSingle(e.target.value as TargetId)}
          >
            {project.targets.map((t) => (
              <option key={t} value={t}>
                {TARGET_LABELS[t]}
              </option>
            ))}
          </SelectField>
        )}
      </div>
      <div className="row" style={{ margin: '8px 0 12px' }}>
        <IconButton
          label={
            blockedPack.length
              ? `Копировать пачку (${packAvailable.length} из ${pack.length} — код заблокирован)`
              : 'Копировать всю пачку'
          }
          icon={<IconCopy />}
          tone="accent"
          variant="text"
          onClick={async () => {
            if (!packAvailable.length) {
              flash(`Нечего копировать: ${packBlockReason}`)
              return
            }
            const all = packAvailable
              .map((x) => `### ${x.title}\n\n${x.body}`)
              .join('\n\n---\n\n')
            await navigator.clipboard.writeText(all)
            const stages = [
              ...new Set(packAvailable.map((x) => x.stage).filter(Boolean) as string[]),
            ]
            markCopied('all', stages)
            if (blockedPack.length) {
              flash(
                `Скопировано ${packAvailable.length} из ${pack.length}. Код и fix не скопированы: ${packBlockReason}`,
              )
            } else {
              flash('Промпт в буфере')
            }
          }}
        />
      </div>
      <div className="card-list">
        {pack.map((item) => {
          const open = openId === item.id
          const blocked =
            (item.stage === 'code' || item.stage === 'fix') && codeBlocked
          return (
            <div className="card" key={item.id}>
              <div className="row" style={{ justifyContent: 'space-between' }}>
                <button
                  type="button"
                  className="btn ghost"
                  onClick={() => setOpenId(open ? null : item.id)}
                >
                  {open ? '▾' : '▸'} {item.title}
                  {item.stage ? (
                    <span className="muted" style={{ marginLeft: 8 }}>
                      · {item.stage}
                    </span>
                  ) : null}
                </button>
                <IconButton
                  label={
                    blocked
                      ? 'Заблокировано'
                      : copied === item.id
                        ? 'Скопировано'
                        : 'Копировать'
                  }
                  icon={copied === item.id ? <IconCheck /> : <IconCopy />}
                  tone="primary"
                  onClick={() => void copyItem(item)}
                />
              </div>
              {open && (
                <pre className="mono" style={{ marginTop: 10 }}>
                  {item.body}
                </pre>
              )}
            </div>
          )
        })}
      </div>
    </StepShell>
  )
}
