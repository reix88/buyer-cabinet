import { useState } from 'react'
import { formatRub, prettyEta } from '../domain/format'
import type { Scenario } from '../domain/scenarios'
import type { OrderSummary } from '../domain/summary'
import type { ItemStatus, OrderItem } from '../domain/types'
import { Badge, Card, Icon } from './ui'

type Filter = 'all' | 'matched' | 'open' | 'excluded'

const MATCHES: Record<Filter, (s: ItemStatus) => boolean> = {
  all: () => true,
  matched: (s) => s === 'matched',
  open: (s) => s === 'pending' || s === 'question',
  excluded: (s) => s === 'excluded',
}

interface Props {
  items: OrderItem[]
  summary: OrderSummary
  scenario: Scenario
}

export function ItemsSection({ items, summary, scenario }: Props) {
  const [filter, setFilter] = useState<Filter>('all')
  const filters: { id: Filter; label: string; count: number }[] = [
    { id: 'all', label: 'Все', count: summary.count },
    { id: 'matched', label: 'Подобраны', count: summary.pricedCount },
    { id: 'open', label: 'Ожидают', count: summary.openCount },
    { id: 'excluded', label: 'Убраны', count: summary.excludedCount },
  ]
  const visibleFilters = filters.filter((f) => f.id === 'all' || f.count > 0)
  // Если активный фильтр стал пустым после смены демо-состояния — показываем все позиции.
  const active = visibleFilters.some((f) => f.id === filter) ? filter : 'all'
  const shown = items.filter((i) => MATCHES[active](i.status))

  return (
    <Card className="items" id="items" title={<>Позиции заявки</>}>
      <p className="items__hint">
        Серым — позиция так, как она названа в вашей заявке, под ней жирным — подобранный товар поставщика.
        Названия могут отличаться, но это одна и та же позиция.
      </p>

      {visibleFilters.length > 2 && (
        <div className="chips" role="group" aria-label="Фильтр позиций">
          {visibleFilters.map((f) => (
            <button
              key={f.id}
              type="button"
              className="chip"
              aria-pressed={active === f.id}
              onClick={() => setFilter(f.id)}
            >
              {f.label} <span className="chip__count">{f.count}</span>
            </button>
          ))}
        </div>
      )}

      <div className="items__head" aria-hidden="true">
        <span>№</span>
        <span>Ваша позиция → предложение поставщика</span>
        <span className="num">Кол-во</span>
        <span className="num">Цена</span>
        <span className="num">Сумма</span>
        <span>Отгрузка</span>
      </div>

      <ul className="items__list">
        {shown.map((item) => (
          <ItemRow key={item.id} item={item} shipped={scenario.processing === 'shipped'} />
        ))}
      </ul>

      {summary.pricedCount > 0 && (
        <div className="items__footer">
          <span>
            {summary.isFinal ? 'Итого' : `Итого по ${summary.pricedCount} подобранным позициям`}
            {summary.openCount > 0 && (
              <span className="items__footer-note">
                {' '}
                · ещё {summary.openCount} без цены, сумма может вырасти
              </span>
            )}
          </span>
          <strong className="num">{formatRub(summary.pricedTotalKopecks)}</strong>
        </div>
      )}
    </Card>
  )
}

const OPEN_BADGE: Record<Exclude<ItemStatus, 'matched'>, { tone: 'muted' | 'action' | 'neutral'; label: string }> = {
  pending: { tone: 'neutral', label: 'Ожидает подбора' },
  question: { tone: 'action', label: 'Нужно ваше решение' },
  excluded: { tone: 'muted', label: 'Убрана из заказа' },
}

function ItemRow({ item, shipped }: { item: OrderItem; shipped: boolean }) {
  const matched = item.status === 'matched'
  const badge = item.status === 'matched' ? null : OPEN_BADGE[item.status]
  const total = item.lineTotalKopecks ?? (item.unitPriceKopecks != null ? item.unitPriceKopecks * item.quantity : null)
  const noPriceText = item.status === 'excluded' ? '—' : 'после подбора'

  return (
    <li className={`item item--${item.status}`}>
      <span className="item__num">{item.id}</span>

      <div className="item__names">
        <p className="item__client">
          <span className="item__label">В заявке:</span> {item.clientName}
        </p>
        {!badge ? (
          <p className="item__supplier">
            <Icon name="corner" size={16} />
            <span>
              <span className="sr-only">Предлагаем: </span>
              <span className="item__supplier-name">{item.supplierName}</span>
              {item.supplierSku && (
                <span className="item__sku" title="Артикул поставщика">
                  {item.supplierSku}
                </span>
              )}
            </span>
          </p>
        ) : (
          <p className="item__supplier item__supplier--empty">
            <Icon name="corner" size={16} />
            <span className="item__empty">
              <Badge tone={badge.tone}>{badge.label}</Badge>
              {item.note && <span className="item__note">{item.note}</span>}
              {item.status === 'question' && (
                <a className="item__answer" href="#order-title">
                  Ответить
                </a>
              )}
            </span>
          </p>
        )}
      </div>

      <dl className="item__figures">
        <div className="fig">
          <dt>Кол-во</dt>
          <dd className="num">
            {item.quantity} {item.unit}
          </dd>
        </div>
        <div className="fig">
          <dt>Цена</dt>
          <dd className="num">
            {item.unitPriceKopecks != null && matched ? (
              <>
                {formatRub(item.unitPriceKopecks)}
                <span className="fig__unit"> / {item.unit}</span>
              </>
            ) : (
              <span className="fig__empty">{noPriceText}</span>
            )}
          </dd>
        </div>
        <div className="fig fig--total">
          <dt>Сумма</dt>
          <dd className="num">
            {total != null && matched ? (
              formatRub(total)
            ) : (
              <span className="fig__empty">не входит в итог</span>
            )}
          </dd>
        </div>
        <div className="fig fig--eta">
          <dt>Отгрузка</dt>
          <dd>
            {!matched ? (
              <span className="fig__empty">—</span>
            ) : shipped ? (
              <span className="eta eta--done">
                <Icon name="truck" size={15} /> Отгружено
              </span>
            ) : item.shippingEta ? (
              prettyEta(item.shippingEta)
            ) : (
              <span className="fig__empty">уточняется</span>
            )}
          </dd>
        </div>
      </dl>
    </li>
  )
}
