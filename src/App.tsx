import { useEffect, useState, type KeyboardEvent } from 'react'
import { Tex } from './components/Tex'
import { BackorderView } from './views/BackorderView'
import { BudgetView } from './views/BudgetView'
import { CompareView } from './views/CompareView'
import { EoqView } from './views/EoqView'
import { EpqView } from './views/EpqView'
import { SafetyView } from './views/SafetyView'
import { cloneState, DEFAULT_STATE, PRESETS, TABS, type ModelState, type TabId } from './state/defaults'
import { parseState, serializeState } from './state/url'

const TITLES: Record<TabId, string> = {
  eoq: 'Basic EOQ',
  epq: 'Finite capacity',
  backorder: 'Backorders',
  safety: 'Safety stock',
  compare: 'Compare',
  budget: 'Budget',
}

export function App() {
  const [state, setState] = useState<ModelState>(() => parseState(window.location.search))
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const query = serializeState(state)
    const next = `${window.location.pathname}?${query}`
    if (`${window.location.pathname}${window.location.search}` !== next) {
      window.history.replaceState(null, '', next)
    }
  }, [state])

  useEffect(() => {
    document.title = `${TITLES[state.tab]} · Lot sizing · BLK 321`
  }, [state.tab])

  function patch(partial: Partial<ModelState>) {
    setState((current) => ({ ...current, ...partial }))
  }

  function applyPreset(partial: Partial<ModelState>) {
    setState((current) => ({
      ...current,
      ...partial,
      items: partial.items ? partial.items.map((item) => ({ ...item })) : current.items,
    }))
  }

  function onTabKey(event: KeyboardEvent<HTMLDivElement>) {
    const index = TABS.findIndex((tab) => tab.id === state.tab)
    let next = index
    if (event.key === 'ArrowRight') next = (index + 1) % TABS.length
    else if (event.key === 'ArrowLeft') next = (index - 1 + TABS.length) % TABS.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = TABS.length - 1
    else return
    event.preventDefault()
    const id = TABS[next].id
    patch({ tab: id })
    queueMicrotask(() => document.getElementById(`tab-${id}`)?.focus())
  }

  async function copyLink() {
    const url = window.location.href
    try {
      await navigator.clipboard.writeText(url)
    } catch {
      const field = document.createElement('textarea')
      field.value = url
      field.setAttribute('readonly', '')
      document.body.appendChild(field)
      field.select()
      document.execCommand('copy')
      field.remove()
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <>
      <a className="skip-link" href="#model">
        Skip to the model
      </a>
      <div className="page">
        <header className="masthead">
          <div>
            <div className="brand">
              <svg className="brand-mark" viewBox="0 0 64 64" aria-hidden="true">
                <rect x="1" y="1" width="62" height="62" rx="14" fill="currentColor" />
                <path
                  d="M12 46 L26 18 V46 L40 18 V46 L54 20"
                  fill="none"
                  stroke="#fffdf8"
                  strokeWidth="3.2"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              </svg>
              <div>
                <p className="eyebrow">University of Pretoria · Industrial Engineering</p>
                <h1>Lot sizing</h1>
              </div>
            </div>
            <p className="lede">
              BLK 321 models for order quantity, finite production, planned backorders and safety stock. Move an input.
              The lot size, the annual cost and the inventory picture move with it.
            </p>
          </div>
          <div className="header-eq" aria-hidden="true">
            <Tex expr={String.raw`Q^{*}=\sqrt{2KD/h}`} />
            <p className="header-kicker">The lot that balances an order against a year of holding.</p>
          </div>
        </header>

        <div className="sticky-tools">
          <div className="tabbar" role="tablist" aria-label="Lot-sizing models" onKeyDown={onTabKey}>
            {TABS.map((tab) => (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                type="button"
                className="tab"
                role="tab"
                aria-selected={state.tab === tab.id}
                aria-controls="model"
                tabIndex={state.tab === tab.id ? 0 : -1}
                onClick={() => patch({ tab: tab.id })}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <div className="preset-bar">
            <span className="section-label">Try this</span>
            {PRESETS.map((preset) => (
              <button key={preset.id} type="button" className="preset" title={preset.detail} onClick={() => applyPreset(preset.patch)}>
                {preset.label}
              </button>
            ))}
            <button
              type="button"
              className="preset"
              onClick={() => setState(cloneState({ ...DEFAULT_STATE, tab: state.tab }))}
            >
              Reset
            </button>
            <button type="button" className="preset ghost" onClick={() => void copyLink()}>
              {copied ? 'Copied' : 'Copy link'}
            </button>
            <span className="sr-only" aria-live="polite">
              {copied ? 'Link copied' : ''}
            </span>
          </div>
        </div>

        <main id="model" role="tabpanel" aria-labelledby={`tab-${state.tab}`} tabIndex={-1}>
          {state.tab === 'eoq' && <EoqView state={state} patch={patch} />}
          {state.tab === 'epq' && <EpqView state={state} patch={patch} />}
          {state.tab === 'backorder' && <BackorderView state={state} patch={patch} />}
          {state.tab === 'safety' && <SafetyView state={state} patch={patch} />}
          {state.tab === 'compare' && <CompareView state={state} patch={patch} />}
          {state.tab === 'budget' && <BudgetView state={state} patch={patch} />}
        </main>

        <footer className="footer">
          <p>Built for fun around UP BLK 321 lot-sizing; not official course material.</p>
          <p>Runs in the browser. A shared link keeps the inputs in the address bar.</p>
        </footer>
      </div>
    </>
  )
}

