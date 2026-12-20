import type { InvoiceState } from '../domain/scenarios'
import type { Invoice } from '../domain/types'
import { Icon } from './ui'

/** Ссылка на PDF из папки public/. BASE_URL учитывает путь, по которому опубликовано приложение. */
function invoiceHref(invoice: Invoice): string {
  return `${import.meta.env.BASE_URL}${invoice.filename}`
}

export function InvoiceButton({
  invoice,
  state,
  variant = 'primary',
}: {
  invoice: Invoice
  state: InvoiceState
  variant?: 'primary' | 'secondary'
}) {
  if (state === 'none') {
    return (
      <button type="button" className={`btn btn--${variant}`} disabled>
        <Icon name="clock" />
        Счёт появится после подбора
      </button>
    )
  }
  return (
    <a
      className={`btn btn--${variant}`}
      href={invoiceHref(invoice)}
      download={`Счёт ${invoice.number}.pdf`}
      type="application/pdf"
    >
      <Icon name="download" />
      Скачать счёт PDF
    </a>
  )
}
