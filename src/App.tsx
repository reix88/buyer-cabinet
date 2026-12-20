import { useEffect, useMemo, useState } from 'react'
import { DemoBar } from './components/DemoBar'
import { ItemsSection } from './components/ItemsSection'
import { OrderHero } from './components/OrderHero'
import { Sidebar } from './components/Sidebar'
import { Timeline } from './components/Timeline'
import { Icon } from './components/ui'
import rawOrder from './data/order.json'
import { REPO_URL } from './domain/mock'
import { applyScenario, getScenario, type ScenarioId } from './domain/scenarios'
import { findDataIssues, summarize } from './domain/summary'
import type { Order } from './domain/types'

const order = rawOrder as Order

if (import.meta.env.DEV) {
  const issues = findDataIssues(order.items, order.totalKopecks)
  if (issues.length) console.warn('Расхождения в данных заявки:', issues)
}

function readStateFromUrl(): string | null {
  return new URLSearchParams(window.location.search).get('state')
}

export default function App() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>(() => getScenario(readStateFromUrl()).id)
  const [toast, setToast] = useState<string | null>(null)

  const scenario = getScenario(scenarioId)
  const items = useMemo(() => applyScenario(order, scenario), [scenario])
  const summary = useMemo(() => summarize(items), [items])

  // Демо-состояние живёт в адресе: ссылкой можно поделиться, «назад» в браузере работает.
  const changeScenario = (id: ScenarioId) => {
    if (id === scenarioId) return
    const url = new URL(window.location.href)
    url.searchParams.set('state', id)
    window.history.pushState(null, '', url)
    setScenarioId(id)
  }

  useEffect(() => {
    const onPop = () => setScenarioId(getScenario(readStateFromUrl()).id)
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(null), 3500)
    return () => window.clearTimeout(t)
  }, [toast])

  const handleGoto = (id: ScenarioId, label: string) => {
    changeScenario(id)
    setToast(`«${label}» — отправлено менеджеру (демо)`)
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  return (
    <>
      <DemoBar current={scenarioId} onChange={changeScenario} />

      <header className="topbar">
        <div className="topbar__inner">
          <a className="brand" href="./" aria-label="Кабинет покупателя — на главную">
            <span className="brand__mark" aria-hidden="true">
              <Icon name="check" size={16} />
            </span>
            <span className="brand__text">Кабинет покупателя</span>
          </a>
          <span className="topbar__account">
            <span className="topbar__avatar" aria-hidden="true">
              УП
            </span>
            <span className="topbar__company">{order.payer.name}</span>
          </span>
        </div>
      </header>

      <main className="page">
        <nav className="crumbs" aria-label="Навигация">
          <span>Мои заявки</span>
          <span aria-hidden="true">/</span>
          <span aria-current="page">№ {order.number}</span>
        </nav>

        <div className="layout">
          <div className="layout__main">
            <OrderHero order={order} scenario={scenario} summary={summary} onGoto={handleGoto} />
            <Timeline scenario={scenario} />
            <ItemsSection items={items} summary={summary} scenario={scenario} />
          </div>
          <Sidebar order={order} items={items} scenario={scenario} summary={summary} />
        </div>

        <footer className="footer">
          <span>Прототип. Все реквизиты и документы учебные; счёт не предназначен для оплаты.</span>
          <a href={REPO_URL} target="_blank" rel="noreferrer">
            Исходный код на GitHub
          </a>
        </footer>
      </main>

      <div className="toast" role="status" aria-live="polite" data-visible={toast ? 'true' : 'false'}>
        {toast}
      </div>
    </>
  )
}
