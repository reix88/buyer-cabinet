import { POSITIONS, formatRub, plural } from '../domain/format'
import type { Action, Scenario, ScenarioId } from '../domain/scenarios'
import { PAYMENT, PROCESSING } from '../domain/statuses'
import type { OrderSummary } from '../domain/summary'
import type { Order } from '../domain/types'
import { InvoiceButton } from './InvoiceButton'
import { Badge, Icon } from './ui'

interface Props {
  order: Order
  scenario: Scenario
  summary: OrderSummary
  onGoto: (id: ScenarioId, label: string) => void
}

export function OrderHero({ order, scenario, summary, onGoto }: Props) {
  const processing = PROCESSING[scenario.processing]
  const payment = PAYMENT[scenario.payment]
  const { next } = scenario
  const handled = summary.pricedCount + summary.excludedCount
  const showProgress = scenario.processing === 'received' || summary.openCount > 0

  return (
    <section className="hero card" aria-labelledby="order-title">
      <div className="hero__top">
        <div>
          <h1 className="hero__number" id="order-title">
            Заявка № {order.number}
          </h1>
          <p className="hero__meta">
            от 14 декабря 2026 · {summary.count} {plural(summary.count, POSITIONS)}
          </p>
        </div>
        <div className="hero__badges">
          <span className="hero__badge-row">
            <span className="hero__badge-label">Заявка</span>
            <Badge tone={processing.tone}>{processing.label}</Badge>
          </span>
          <span className="hero__badge-row">
            <span className="hero__badge-label">Оплата</span>
            <Badge tone={payment.tone}>{payment.label}</Badge>
          </span>
        </div>
      </div>

      <h2 className="hero__headline">{scenario.headline}</h2>
      <p className="hero__text">{scenario.description}</p>

      {showProgress && (
        <div className="progress" aria-label={`Обработано ${handled} из ${summary.count} позиций`}>
          <div className="progress__bar">
            <span style={{ width: `${(handled / summary.count) * 100}%` }} />
          </div>
          <span className="progress__label">
            Обработано {handled} из {summary.count} {plural(summary.count, POSITIONS)}
          </span>
        </div>
      )}

      <div className={`next ${next.required ? 'next--required' : ''}`}>
        <div className="next__icon">
          <Icon name={next.required ? 'alert' : 'info'} size={20} />
        </div>
        <div className="next__body">
          <p className="next__kicker">{next.required ? 'Нужно ваше действие' : 'Что дальше'}</p>
          <p className="next__title">{next.title}</p>
          <p className="next__text">{next.text}</p>
          {scenario.invoice !== 'none' && next.actions.some((a) => a.kind === 'download') && (
            <p className="next__sum">
              {summary.isFinal ? 'К оплате' : 'По счёту'}: <strong>{formatRub(summary.pricedTotalKopecks)}</strong>
            </p>
          )}
          {next.actions.length > 0 && (
            <div className="next__actions">
              {next.actions.map((action) => (
                <ActionButton key={actionKey(action)} action={action} scenario={scenario} order={order} onGoto={onGoto} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

const actionKey = (a: Action) => (a.kind === 'download' ? 'download' : a.to)

function ActionButton({
  action,
  scenario,
  order,
  onGoto,
}: {
  action: Action
  scenario: Scenario
  order: Order
  onGoto: Props['onGoto']
}) {
  if (action.kind === 'download') {
    return <InvoiceButton invoice={order.invoice} state={scenario.invoice} />
  }
  return (
    <button
      type="button"
      className={`btn ${action.primary ? 'btn--primary' : 'btn--secondary'}`}
      onClick={() => onGoto(action.to, action.label)}
    >
      {action.label}
    </button>
  )
}
