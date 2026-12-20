import { PROCESSING, type PaymentStatus, type ProcessingStatus, type Stage, type Tone } from './statuses'
import type { Order, OrderItem } from './types'

/**
 * Демо-сценарии: одна и та же заявка №853933 в разные моменты жизни.
 * Сценарий «Подбор 9 из 10» — это учебные данные (order.json) как есть (добавлено только пояснение к строке №10);
 * остальные получены из них небольшими преобразованиями позиций.
 */

export type ScenarioId =
  | 'received'
  | 'matching'
  | 'decision'
  | 'offer'
  | 'checking'
  | 'assembly'
  | 'shipped'

/** Что покупатель может сделать в этом состоянии. */
export type Action =
  | { kind: 'download' }
  | { kind: 'goto'; to: ScenarioId; label: string; primary?: boolean }

export interface NextStep {
  /** true — без действия покупателя процесс не продвинется. */
  required: boolean
  title: string
  text: string
  actions: Action[]
}

/** none — счёта нет; partial — счёт на уже подобранные позиции; final — окончательный счёт. */
export type InvoiceState = 'none' | 'partial' | 'final'

export interface HistoryEvent {
  date: string
  text: string
}

export interface Scenario {
  id: ScenarioId
  /** Короткая подпись в переключателе демо-состояний. */
  tab: string
  isSourceData?: boolean
  processing: ProcessingStatus
  payment: PaymentStatus
  invoice: InvoiceState
  headline: string
  description: string
  next: NextStep
  /** Когда этап был завершён или начат (моковые даты). */
  stageDates: Partial<Record<Stage, string>>
  /** Уточнение к будущему этапу, если по нему уже что-то известно. */
  stageNotes?: Partial<Record<Stage, string>>
  history: HistoryEvent[]
  transformItems: (items: OrderItem[]) => OrderItem[]
}

const PENDING_ID = 10

const patchPending = (patch: Partial<OrderItem>) => (items: OrderItem[]) =>
  items.map((i) => (i.id === PENDING_ID ? { ...i, ...patch } : i))

const nothingMatchedYet = (items: OrderItem[]): OrderItem[] =>
  items.map((i) => ({
    ...i,
    supplierName: null,
    supplierSku: null,
    unitPriceKopecks: null,
    lineTotalKopecks: null,
    shippingEta: null,
    status: 'pending',
    note: 'В очереди на подбор',
  }))

const excludedByBuyer = patchPending({
  status: 'excluded',
  note: 'Убрана из заказа по вашему решению 16 декабря',
})

const H = {
  received: { date: '14 дек, 09:42', text: 'Заявка получена: 10 позиций' },
  started: { date: '14 дек, 11:10', text: 'Менеджер начал подбор товаров' },
  partial: { date: '15 дек, 16:30', text: 'Подобрано 9 из 10 позиций, выставлен счёт на подобранные' },
  question: { date: '16 дек, 12:05', text: 'Вопрос по позиции №10: товара нет у поставщиков' },
  decided: { date: '16 дек, 14:20', text: 'Позиция №10 убрана из заказа, предложение окончательное' },
  paymentSent: { date: '17 дек, 10:03', text: 'Вы сообщили об оплате счёта' },
  paid: { date: '18 дек, 10:15', text: 'Оплата получена, заказ передан на склад' },
  shipped: { date: '23 дек, 15:40', text: 'Заказ отгружен и передан в доставку' },
}

export const SCENARIOS: Scenario[] = [
  {
    id: 'received',
    tab: 'Получена',
    processing: 'received',
    payment: 'not_issued',
    invoice: 'none',
    headline: 'Мы получили вашу заявку',
    description:
      'В заявке 10 позиций. Менеджер подберёт товары у поставщиков и пришлёт предложение с ценами и сроками — обычно это занимает 1–2 рабочих дня.',
    next: {
      required: false,
      title: 'Пока ничего делать не нужно',
      text: 'Сообщим на почту, когда предложение будет готово.',
      actions: [],
    },
    stageDates: { received: '14 дек' },
    history: [H.received],
    transformItems: nothingMatchedYet,
  },
  {
    id: 'matching',
    tab: 'Подбор 9/10',
    isSourceData: true,
    processing: 'matching',
    payment: 'awaiting',
    invoice: 'partial',
    headline: 'Подобрали 9 из 10 позиций',
    description:
      'Последнюю позицию — тройник DN160/110 45° — ещё ищем у поставщиков. По подобранным позициям счёт уже готов.',
    next: {
      required: false,
      title: 'Можно оплатить уже сейчас — или дождаться полного предложения',
      text: 'Счёт выставлен только на 9 подобранных позиций. Если оплатите его сейчас, позицию №10 выставим отдельным счётом после подбора.',
      actions: [{ kind: 'download' }],
    },
    stageDates: { received: '14 дек', matching: 'с 14 дек' },
    stageNotes: { offer: 'Счёт на 9 позиций уже готов' },
    history: [H.partial, H.started, H.received],
    transformItems: patchPending({ note: 'Менеджер ищет товар у поставщиков' }),
  },
  {
    id: 'decision',
    tab: 'Нужно решение',
    processing: 'needs_decision',
    payment: 'awaiting',
    invoice: 'partial',
    headline: 'Нужно ваше решение по позиции №10',
    description:
      'Тройника DN160/110 45° сейчас нет у поставщиков. Без вашего ответа мы не сможем завершить подбор.',
    next: {
      required: true,
      title: 'Подождать поставку или убрать позицию?',
      text: 'Ближайшая поставка ожидается через 10–14 рабочих дней. Остальные 9 позиций можно оплатить и получить, не дожидаясь её.',
      actions: [
        { kind: 'goto', to: 'offer', label: 'Убрать из заказа', primary: true },
        { kind: 'goto', to: 'matching', label: 'Подождать поставку' },
      ],
    },
    stageDates: { received: '14 дек', matching: 'с 14 дек' },
    stageNotes: { offer: 'Счёт на 9 позиций уже готов' },
    history: [H.question, H.partial, H.started, H.received],
    transformItems: patchPending({
      status: 'question',
      note: 'Нет у поставщиков — ждём вашего решения',
    }),
  },
  {
    id: 'offer',
    tab: 'Предложение',
    processing: 'offer_ready',
    payment: 'awaiting',
    invoice: 'final',
    headline: 'Предложение готово — осталось оплатить',
    description:
      'Все позиции обработаны: 9 подобраны, позиция №10 убрана по вашему решению. Сумма к оплате окончательная.',
    next: {
      required: true,
      title: 'Оплатите счёт DEMO-853933',
      text: 'Реквизиты — в PDF-счёте. Сразу после поступления оплаты начнём собирать заказ.',
      actions: [
        { kind: 'download' },
        { kind: 'goto', to: 'checking', label: 'Я оплатил(а)' },
      ],
    },
    stageDates: { received: '14 дек', matching: '16 дек', offer: '16 дек' },
    history: [H.decided, H.question, H.partial, H.started, H.received],
    transformItems: excludedByBuyer,
  },
  {
    id: 'checking',
    tab: 'Проверка оплаты',
    processing: 'offer_ready',
    payment: 'checking',
    invoice: 'final',
    headline: 'Проверяем поступление оплаты',
    description:
      'Вы сообщили об оплате 17 декабря. Как только деньги поступят на счёт, начнём собирать заказ.',
    next: {
      required: false,
      title: 'Ничего делать не нужно',
      text: 'Обычно платёж доходит за 1 рабочий день. Если он задержится, менеджер свяжется с вами.',
      actions: [],
    },
    stageDates: { received: '14 дек', matching: '16 дек', offer: '16 дек' },
    history: [H.paymentSent, H.decided, H.question, H.partial, H.started, H.received],
    transformItems: excludedByBuyer,
  },
  {
    id: 'assembly',
    tab: 'Сборка',
    processing: 'assembly',
    payment: 'paid',
    invoice: 'final',
    headline: 'Оплата получена — собираем заказ',
    description:
      'Отгрузим заказ одной партией, когда соберём все позиции. Дольше всего везут трубы DN160 и обратные клапаны.',
    next: {
      required: false,
      title: 'Ничего делать не нужно',
      text: 'Пришлём уведомление, когда заказ будет отгружен.',
      actions: [],
    },
    stageDates: { received: '14 дек', matching: '16 дек', offer: '16 дек', assembly: 'с 18 дек' },
    history: [H.paid, H.paymentSent, H.decided, H.question, H.partial, H.started, H.received],
    transformItems: excludedByBuyer,
  },
  {
    id: 'shipped',
    tab: 'Отгружено',
    processing: 'shipped',
    payment: 'paid',
    invoice: 'final',
    headline: 'Заказ отгружен',
    description: 'Заказ передан в доставку 23 декабря. Документы на груз — у водителя.',
    next: {
      required: false,
      title: 'Проверьте заказ при получении',
      text: 'Сверьте количество по накладной. Если чего-то не хватает — напишите менеджеру.',
      actions: [],
    },
    stageDates: {
      received: '14 дек',
      matching: '16 дек',
      offer: '16 дек',
      assembly: '18 дек',
      shipped: '23 дек',
    },
    history: [H.shipped, H.paid, H.paymentSent, H.decided, H.question, H.partial, H.started, H.received],
    transformItems: excludedByBuyer,
  },
]

export const DEFAULT_SCENARIO: ScenarioId = 'matching'

export function getScenario(id: string | null | undefined): Scenario {
  return SCENARIOS.find((s) => s.id === id) ?? SCENARIOS.find((s) => s.id === DEFAULT_SCENARIO)!
}

export function applyScenario(order: Order, scenario: Scenario): OrderItem[] {
  return scenario.transformItems(order.items)
}

/** Оранжевый цвет «нужно действие» — только когда процесс действительно ждёт покупателя. */
export function processingTone(scenario: Scenario): Tone {
  if (scenario.next.required) return 'action'
  const { tone } = PROCESSING[scenario.processing]
  return tone === 'action' ? 'info' : tone
}
