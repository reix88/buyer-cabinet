import { parseEtaDays } from './format'
import type { OrderItem } from './types'

export interface OrderSummary {
  /** Всего строк в заявке покупателя. */
  count: number
  /** Подобраны и имеют цену. */
  pricedCount: number
  /** Ещё без предложения (ждут подбора или решения покупателя). */
  openCount: number
  /** Убраны из заказа. */
  excludedCount: number
  /** Сумма по оценённым позициям, в копейках. */
  pricedTotalKopecks: number
  /** Итог окончательный: незакрытых позиций нет. */
  isFinal: boolean
  /** Диапазон сроков отгрузки по подобранным позициям, рабочих дней после оплаты. */
  etaDays: { min: number; max: number } | null
}

export function lineTotal(item: OrderItem): number | null {
  if (item.status !== 'matched' || item.unitPriceKopecks == null) return null
  return item.unitPriceKopecks * item.quantity
}

export function summarize(items: OrderItem[]): OrderSummary {
  const priced = items.filter((i) => i.status === 'matched')
  const open = items.filter((i) => i.status === 'pending' || i.status === 'question')
  const excluded = items.filter((i) => i.status === 'excluded')

  let min = Infinity
  let max = -Infinity
  for (const item of priced) {
    const eta = parseEtaDays(item.shippingEta)
    if (!eta) continue
    min = Math.min(min, eta.min)
    max = Math.max(max, eta.max)
  }

  return {
    count: items.length,
    pricedCount: priced.length,
    openCount: open.length,
    excludedCount: excluded.length,
    pricedTotalKopecks: priced.reduce((sum, i) => sum + (lineTotal(i) ?? 0), 0),
    isFinal: open.length === 0 && priced.length > 0,
    etaDays: Number.isFinite(min) ? { min, max } : null,
  }
}

/**
 * Сверка данных учётной системы: сумма строки = цена × количество,
 * итог = сумма строк. Возвращает список расхождений (пустой — всё сходится).
 */
export function findDataIssues(items: OrderItem[], declaredTotalKopecks: number): string[] {
  const issues: string[] = []
  for (const item of items) {
    const computed = lineTotal(item)
    if (computed != null && computed !== item.lineTotalKopecks) {
      issues.push(`Позиция ${item.id}: сумма ${item.lineTotalKopecks} ≠ ${computed}`)
    }
  }
  const total = summarize(items).pricedTotalKopecks
  if (total !== declaredTotalKopecks) {
    issues.push(`Итог ${declaredTotalKopecks} ≠ сумме строк ${total}`)
  }
  return issues
}
