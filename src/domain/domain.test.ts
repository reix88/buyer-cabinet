import { describe, expect, it } from 'vitest'
import rawOrder from '../data/order.json'
import { formatRub, parseEtaDays, plural, POSITIONS } from './format'
import { SCENARIOS, applyScenario, getScenario, processingTone } from './scenarios'
import { findDataIssues, summarize } from './summary'
import type { Order } from './types'

const order = rawOrder as Order
const nbsp = (s: string) => s.replace(/[\u00a0\u202f]/g, ' ')

describe('учебные данные', () => {
  it('суммы строк и итог сходятся с order.json', () => {
    expect(findDataIssues(order.items, order.totalKopecks)).toEqual([])
  })

  it('итог по оценённым позициям — 131 786 ₽, подобрано 9 из 10', () => {
    const s = summarize(order.items)
    expect(s.pricedTotalKopecks).toBe(13178600)
    expect(s.pricedCount).toBe(9)
    expect(s.openCount).toBe(1)
    expect(s.isFinal).toBe(false)
    expect(nbsp(formatRub(s.pricedTotalKopecks))).toBe('131 786 ₽')
  })

  it('сроки отгрузки: от 2 до 7 рабочих дней', () => {
    expect(summarize(order.items).etaDays).toEqual({ min: 2, max: 7 })
  })
})

describe('демо-сценарии', () => {
  it('сценарий по умолчанию — учебные данные', () => {
    const s = getScenario(null)
    expect(s.isSourceData).toBe(true)
    expect(summarize(applyScenario(order, s)).pricedTotalKopecks).toBe(order.totalKopecks)
  })

  it('неизвестный ?state= открывает сценарий по умолчанию', () => {
    expect(getScenario('nope').id).toBe('matching')
  })

  it('«Получена»: ни одной цены, итог не показывается как 0 ₽', () => {
    const s = summarize(applyScenario(order, getScenario('received')))
    expect(s.pricedCount).toBe(0)
    expect(s.openCount).toBe(10)
  })

  it('после решения убрать позицию №10 итог окончательный и не меняется', () => {
    for (const id of ['offer', 'checking', 'assembly', 'shipped']) {
      const s = summarize(applyScenario(order, getScenario(id)))
      expect(s.isFinal).toBe(true)
      expect(s.excludedCount).toBe(1)
      expect(s.pricedTotalKopecks).toBe(13178600)
    }
  })

  it('счёт доступен везде, кроме «Получена»', () => {
    for (const s of SCENARIOS) {
      expect(s.invoice === 'none').toBe(s.id === 'received')
    }
  })

  it('переходы из действий ведут в существующие сценарии', () => {
    const ids = new Set(SCENARIOS.map((s) => s.id))
    for (const s of SCENARIOS) {
      for (const a of s.next.actions) if (a.kind === 'goto') expect(ids.has(a.to)).toBe(true)
    }
  })

  it('оранжевый «нужно действие» — только когда процесс ждёт покупателя', () => {
    for (const s of SCENARIOS) {
      expect(processingTone(s) === 'action').toBe(s.next.required)
    }
  })

  it('обработка и оплата — независимые статусы: счёт есть уже во время подбора', () => {
    const s = getScenario('matching')
    expect(s.processing).toBe('matching')
    expect(s.payment).toBe('awaiting')
    expect(s.invoice).toBe('partial')
  })

  it('исходные данные не мутируются', () => {
    applyScenario(order, getScenario('received'))
    expect(order.items[0].status).toBe('matched')
  })
})

describe('форматирование', () => {
  it('склонение', () => {
    expect([1, 2, 5, 11, 21, 22, 25].map((n) => plural(n, POSITIONS))).toEqual([
      'позиция', 'позиции', 'позиций', 'позиций', 'позиция', 'позиции', 'позиций',
    ])
  })
  it('разбор срока', () => {
    expect(parseEtaDays('5-7 рабочих дней после оплаты')).toEqual({ min: 5, max: 7 })
    expect(parseEtaDays(null)).toBeNull()
  })
})
