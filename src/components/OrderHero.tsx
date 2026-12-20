import { POSITIONS, formatRub, plural } from '../domain/format'
import { ORDER_CREATED } from '../domain/mock'
import { processingTone, type Action, type Scenario, type ScenarioId } from '../domain/scenarios'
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
  const tone = processingTone(scenario)
  const payment = PAYMENT[scenario.payment]
  const { next } = scenario
  const handled = summary.pricedCount + summary.excludedCount
  const showProgress = scenario.processing === 'received' || summary.openCount > 0
  const showSum = scenario.invoice !== 'none' && next.actions.some((a) => a.kind === 'download')

  return (
    <section className="hero card" aria-labelledby="order-title">
      <div className="hero__top">
        <div>
          <h1 className="hero__number" id="order-title">
            Заявка № {order.number}
          </h1>
          <p className="hero__meta">
            от {ORDER_CREATED} · {summary.count} {plural(summary.count, POSITIONS)}
          </p>
        </div>
        <dl className="hero__badges">
          <div className="hero__badge-row">
            <dt>Заявка</dt>
            <dd>
              <Badge tone={tone}>{processing.label}</Badge>
            </dd>
          </div>
          <div className="hero__badge-row">
            <dt>Оплата</dt>
            <dd>
              <Badge tone={payment.tone}>{payment.label}</Badge>
            </dd>
          </div>
        </dl>
      </div>

      <div className="hero__status">
        <span className={`hero__icon hero__icon--${tone}`} aria-hidden="true">
          <Icon name={processing.icon} size={22} />
        </span>
        <div className="hero__status-text">
          <h2 className="hero__headline">{scenario.headline}</h2>
          <p className="hero__text">{scenario.description}</p>

          {showProgress && (
            <div className="progress">
              <div
                className="progress__bar"
                role="progressbar"
                aria-label="Обработано позиций"
                aria-valuemin={0}
                aria-valuemax={summary.count}
                aria-valuenow={handled}
              >
                <span style={{ width: `${(handled / summary.count) * 100}%` }} />
              </div>
              <span className="progress__label">
                Обработано {handled} из {summary.count}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className={`next ${next.required ? 'next--required' : ''}`}>
        <div className="next__icon" aria-hidden="true">
          <Icon name={next.required ? 'alert' : 'info'} size={20} />
        </div>
        <div className="next__body">
          <p className="next__kicker">{next.required ? 'Нужно ваше действие' : 'Что дальше'}</p>
          <p className="next__title">{next.title}</p>
          <p className="next__text">{next.text}</p>
          {(showSum || next.actions.length > 0) && (
            <div className="next__footer">
              {showSum && (
                <p className="next__sum">
                  <span>{summary.isFinal ? 'К оплате' : 'По счёту'}</span>
                  <strong>{formatRub(summary.pricedTotalKopecks)}</strong>
                </p>
              )}
              {next.actions.length > 0 && (
                <div className="next__actions">
                  {next.actions.map((action) => (
                    <ActionButton
                      key={action.kind === 'download' ? 'download' : action.to}
                      action={action}
                      scenario={scenario}
                      order={order}
                      onGoto={onGoto}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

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
