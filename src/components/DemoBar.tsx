import { REPO_URL } from '../domain/mock'
import { SCENARIOS, type ScenarioId } from '../domain/scenarios'
import { Icon } from './ui'

/**
 * Переключатель демо-состояний. В реальном кабинете его нет: статус приходит из учётной системы.
 * Состояние хранится в адресе (?state=...), поэтому любой экран можно открыть прямой ссылкой.
 */
export function DemoBar({ current, onChange }: { current: ScenarioId; onChange: (id: ScenarioId) => void }) {
  return (
    <div className="demobar">
      <div className="demobar__inner">
        <span className="demobar__label">
          Демо-режим
          <span className="demobar__hint">состояния заявки</span>
        </span>
        <div className="demobar__tabs" role="group" aria-label="Демо-состояние заявки">
          {SCENARIOS.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              className="demobar__tab"
              aria-pressed={s.id === current}
              onClick={() => onChange(s.id)}
            >
              <span className="demobar__idx" aria-hidden="true">
                {idx + 1}
              </span>
              {s.tab}
              {s.isSourceData && (
                <span className="demobar__star" title="Учебные данные из order.json">
                  ★<span className="sr-only"> (учебные данные)</span>
                </span>
              )}
            </button>
          ))}
        </div>
        <a className="demobar__link" href={`${REPO_URL}#статусы-как-и-почему`} target="_blank" rel="noreferrer">
          Описание решения <Icon name="external" size={14} />
        </a>
      </div>
    </div>
  )
}
