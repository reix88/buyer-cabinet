/** Форматирование для интерфейса. Все суммы хранятся в копейках (целые числа), чтобы не терять точность. */

const rub = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

export function formatRub(kopecks: number): string {
  return rub.format(kopecks / 100)
}

/** plural(5, ['позиция', 'позиции', 'позиций']) → 'позиций' */
export function plural(n: number, forms: [string, string, string]): string {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return forms[0]
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1]
  return forms[2]
}

export const POSITIONS: [string, string, string] = ['позиция', 'позиции', 'позиций']

/** «2-3 рабочих дня после оплаты» → { min: 2, max: 3 }. null, если срок не распознан. */
export function parseEtaDays(eta: string | null): { min: number; max: number } | null {
  if (!eta) return null
  const m = eta.match(/(\d+)\s*[-–]\s*(\d+)/)
  if (m) return { min: Number(m[1]), max: Number(m[2]) }
  const single = eta.match(/(\d+)/)
  return single ? { min: Number(single[1]), max: Number(single[1]) } : null
}

/** Красивое тире в диапазонах: «2-3 рабочих дня» → «2–3 рабочих дня». */
export function prettyEta(eta: string): string {
  return eta.replace(/(\d)\s*-\s*(\d)/g, '$1–$2')
}
