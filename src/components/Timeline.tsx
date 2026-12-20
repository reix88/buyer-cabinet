import type { Scenario } from '../domain/scenarios'
import { PROCESSING, STAGES, stageIndex } from '../domain/statuses'
import { Card, Icon } from './ui'

type StepState = 'done' | 'current' | 'blocked' | 'upcoming'

export function Timeline({ scenario }: { scenario: Scenario }) {
  const status = PROCESSING[scenario.processing]
  const currentIdx = stageIndex(status.stage)
  // Отгрузка — последний этап: когда он наступил, заявка завершена.
  const finished = scenario.processing === 'shipped'

  return (
    <Card title="Ход обработки" id="timeline">
      <ol className="steps">
        {STAGES.map((stage, idx) => {
          let state: StepState = idx < currentIdx || (finished && idx === currentIdx) ? 'done' : 'upcoming'
          if (idx === currentIdx && !finished) state = scenario.next.required ? 'blocked' : 'current'
          const date = scenario.stageDates[stage.id]
          const sub =
            state === 'current' || state === 'blocked'
              ? status.label
              : state === 'done'
                ? (date ?? 'Готово')
                : (scenario.stageNotes?.[stage.id] ?? stage.upcoming)

          return (
            <li key={stage.id} className={`step step--${state}`} aria-current={state === 'current' || state === 'blocked' ? 'step' : undefined}>
              <span className="step__dot">
                {state === 'done' ? <Icon name="check" size={14} /> : state === 'blocked' ? '!' : idx + 1}
              </span>
              <span className="step__text">
                <span className="step__title">{stage.title}</span>
                <span className={`step__sub ${state === 'upcoming' && scenario.stageNotes?.[stage.id] ? 'step__sub--note' : ''}`}>
                  {sub}
                </span>
              </span>
            </li>
          )
        })}
      </ol>

      <details className="history">
        <summary>История заявки · {scenario.history.length}</summary>
        <ul>
          {scenario.history.map((e) => (
            <li key={e.date + e.text}>
              <time>{e.date}</time>
              <span>{e.text}</span>
            </li>
          ))}
        </ul>
      </details>
    </Card>
  )
}
