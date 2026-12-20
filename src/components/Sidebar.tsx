import { POSITIONS, formatRub, plural } from '../domain/format'
import { MANAGER } from '../domain/mock'
import type { Scenario } from '../domain/scenarios'
import { PAYMENT } from '../domain/statuses'
import type { OrderSummary } from '../domain/summary'
import type { Order, OrderItem } from '../domain/types'
import { InvoiceButton } from './InvoiceButton'
import { Badge, Card, Icon } from './ui'

interface Props {
  order: Order
  items: OrderItem[]
  scenario: Scenario
  summary: OrderSummary
}

export function Sidebar(props: Props) {
  return (
    <aside className="sidebar" aria-label="Сумма, оплата и реквизиты">
      <TotalCard {...props} />
      <PaymentCard scenario={props.scenario} />
      <PayerCard order={props.order} />
      <ManagerCard />
    </aside>
  )
}

function TotalCard({ order, items, scenario, summary }: Props) {
  const open = items.filter((i) => i.status === 'pending' || i.status === 'question')
  const nothingPriced = summary.pricedCount === 0

  return (
    <Card className="total" id="total" title={summary.isFinal ? 'Итого к оплате' : 'Сумма заказа'}>
      {nothingPriced ? (
        <p className="total__empty">Стоимость появится после подбора товаров</p>
      ) : (
        <>
          <p className="total__amount num">{formatRub(summary.pricedTotalKopecks)}</p>
          <p className="total__caption">
            {summary.isFinal
              ? 'Сумма окончательная'
              : `за ${summary.pricedCount} ${plural(summary.pricedCount, ['подобранную позицию', 'подобранные позиции', 'подобранных позиций'])} из ${summary.count}`}
          </p>
        </>
      )}

      <dl className="total__rows">
        <div>
          <dt>Подобрано</dt>
          <dd>
            {summary.pricedCount} из {summary.count}
          </dd>
        </div>
        {summary.openCount > 0 && (
          <div>
            <dt>Ожидают подбора</dt>
            <dd>
              {summary.openCount} {plural(summary.openCount, POSITIONS)}
            </dd>
          </div>
        )}
        {summary.excludedCount > 0 && (
          <div>
            <dt>Убраны из заказа</dt>
            <dd>
              {summary.excludedCount} {plural(summary.excludedCount, POSITIONS)}
            </dd>
          </div>
        )}
        <div>
          <dt>НДС</dt>
          <dd>не начисляется отдельно</dd>
        </div>
      </dl>

      {!nothingPriced && open.length > 0 && (
        <p className="total__warning">
          <Icon name="info" size={16} />
          <span>
            Итог может измениться: стоимость{' '}
            {open.length === 1 ? `позиции №${open[0].id}` : `${open.length} позиций`} добавится после подбора. Мы
            предупредим и пришлём обновлённый счёт.
          </span>
        </p>
      )}

      <div className="invoice">
        <div className="invoice__info">
          <span className="invoice__icon">PDF</span>
          <span>
            <span className="invoice__name">
              {scenario.invoice === 'none' ? 'Счёт ещё не выставлен' : `Счёт ${order.invoice.number}`}
            </span>
            <span className="invoice__sub">
              {scenario.invoice === 'partial'
                ? `на ${summary.pricedCount} подобранных ${plural(summary.pricedCount, POSITIONS)}`
                : scenario.invoice === 'final'
                  ? 'окончательный'
                  : 'выставим после подбора'}
              {scenario.invoice !== 'none' && ' · учебный'}
            </span>
          </span>
        </div>
        <InvoiceButton invoice={order.invoice} state={scenario.invoice} variant="secondary" />
      </div>
    </Card>
  )
}

function PaymentCard({ scenario }: { scenario: Scenario }) {
  const payment = PAYMENT[scenario.payment]
  return (
    <Card title="Оплата" id="payment">
      <Badge tone={payment.tone}>{payment.label}</Badge>
      <p className="muted">{payment.description}</p>
    </Card>
  )
}

function PayerCard({ order }: { order: Order }) {
  const { payer } = order
  return (
    <Card title="Плательщик" id="payer">
      <p className="payer__name">{payer.name}</p>
      <dl className="kv">
        <div>
          <dt>ИНН</dt>
          <dd className="num">{payer.inn}</dd>
        </div>
        <div>
          <dt>КПП</dt>
          <dd className="num">{payer.kpp}</dd>
        </div>
        <div>
          <dt>Адрес</dt>
          <dd>{payer.address}</dd>
        </div>
        <div>
          <dt>Почта</dt>
          <dd>{payer.email}</dd>
        </div>
      </dl>
      {payer.isFictional && <p className="fineprint">{payer.note}</p>}
    </Card>
  )
}

function ManagerCard() {
  return (
    <Card title="Вопросы по заявке" id="manager">
      <p className="manager__name">{MANAGER.name}</p>
      <p className="muted">{MANAGER.hours}</p>
      <div className="manager__links">
        <a className="btn btn--ghost" href={`mailto:${MANAGER.email}?subject=${encodeURIComponent('Заявка 853933')}`}>
          <Icon name="mail" /> {MANAGER.email}
        </a>
        <a className="btn btn--ghost" href={MANAGER.phoneHref}>
          <Icon name="phone" /> {MANAGER.phone}
        </a>
      </div>
    </Card>
  )
}
