/**
 * Статусы глазами покупателя.
 *
 * Два независимых трека:
 *  1) обработка заявки — что компания делает с заявкой (этапы идут по порядку);
 *  2) оплата — что происходит со счётом и деньгами.
 * Они связаны только в одной точке: сборка заказа начинается после оплаты.
 */

export type Tone = 'neutral' | 'info' | 'action' | 'success' | 'muted'

/** Этапы обработки заявки — шаги шкалы прогресса. */
export type Stage = 'received' | 'matching' | 'offer' | 'assembly' | 'shipped'

/**
 * Текущий статус обработки. Почти совпадает с этапом,
 * но «Нужно ваше решение» — отдельный статус внутри этапа подбора:
 * процесс остановлен и ждёт покупателя.
 */
export type ProcessingStatus =
  | 'received'
  | 'matching'
  | 'needs_decision'
  | 'offer_ready'
  | 'assembly'
  | 'shipped'

export type PaymentStatus = 'not_issued' | 'awaiting' | 'checking' | 'paid'

export interface StageDef {
  id: Stage
  title: string
  /** Подпись для будущего этапа: что на нём произойдёт. */
  upcoming: string
}

export const STAGES: StageDef[] = [
  { id: 'received', title: 'Заявка получена', upcoming: 'Примем ваш список товаров' },
  { id: 'matching', title: 'Подбор товаров', upcoming: 'Подберём товары у поставщиков и цены' },
  { id: 'offer', title: 'Предложение и счёт', upcoming: 'Согласуем состав и выставим счёт' },
  { id: 'assembly', title: 'Сборка заказа', upcoming: 'Начнём после оплаты счёта' },
  { id: 'shipped', title: 'Отгрузка', upcoming: 'Передадим заказ в доставку' },
]

export interface ProcessingStatusDef {
  stage: Stage
  label: string
  tone: Tone
}

export const PROCESSING: Record<ProcessingStatus, ProcessingStatusDef> = {
  received: { stage: 'received', label: 'Заявка получена', tone: 'info' },
  matching: { stage: 'matching', label: 'Подбираем товары', tone: 'info' },
  needs_decision: { stage: 'matching', label: 'Нужно ваше решение', tone: 'action' },
  offer_ready: { stage: 'offer', label: 'Предложение готово', tone: 'action' },
  assembly: { stage: 'assembly', label: 'Собираем заказ', tone: 'info' },
  shipped: { stage: 'shipped', label: 'Заказ отгружен', tone: 'success' },
}

export interface PaymentStatusDef {
  label: string
  tone: Tone
  description: string
}

export const PAYMENT: Record<PaymentStatus, PaymentStatusDef> = {
  not_issued: {
    label: 'Счёт ещё не выставлен',
    tone: 'muted',
    description: 'Счёт появится, когда подберём товары и посчитаем стоимость.',
  },
  awaiting: {
    label: 'Ожидает оплаты',
    tone: 'action',
    description: 'Счёт выставлен. Оплатите его по реквизитам из PDF.',
  },
  checking: {
    label: 'Проверяем оплату',
    tone: 'info',
    description: 'Ждём поступления денег на счёт — обычно до 1 рабочего дня.',
  },
  paid: {
    label: 'Оплачено',
    tone: 'success',
    description: 'Оплата получена. Спасибо!',
  },
}

export function stageIndex(stage: Stage): number {
  return STAGES.findIndex((s) => s.id === stage)
}
