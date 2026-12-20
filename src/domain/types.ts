/** Данные заявки в том виде, в каком их отдаёт учётная система (см. src/data/order.json). */

/**
 * Статус строки заявки.
 * matched  — товар поставщика подобран, цена известна;
 * pending  — менеджер ещё подбирает товар;
 * question — для подбора нужно решение покупателя;
 * excluded — позиция убрана из заказа (по решению покупателя).
 */
export type ItemStatus = 'matched' | 'pending' | 'question' | 'excluded'

export interface OrderItem {
  id: number
  /** Как позицию назвал покупатель в своей заявке. */
  clientName: string
  /** Что предложено у поставщика (null — ещё не подобрано). */
  supplierName: string | null
  supplierSku: string | null
  quantity: number
  unit: string
  unitPriceKopecks: number | null
  lineTotalKopecks: number | null
  shippingEta: string | null
  status: ItemStatus
  /** Пояснение к строке для покупателя (почему нет цены, что решили и т. п.). */
  note?: string
}

export interface Payer {
  name: string
  inn: string
  kpp: string
  address: string
  email: string
  isFictional: boolean
  note: string
}

export interface Invoice {
  number: string
  filename: string
  url: string
  isTraining: boolean
  note: string
}

export interface Order {
  number: string
  paymentStatus: string
  processedCount: number
  totalCount: number
  currency: string
  totalKopecks: number
  payer: Payer
  invoice: Invoice
  items: OrderItem[]
  processingNote: string
}
