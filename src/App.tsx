import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { JohannesburgSkyline, SouthAfricanFlag } from './components/Marks'
import { Tex } from './components/Tex'
import { BackorderView } from './views/BackorderView'
import { BudgetView } from './views/BudgetView'
import { CompareView } from './views/CompareView'
import { EoqView } from './views/EoqView'
import { EpqView } from './views/EpqView'
import { HowToView } from './views/HowToView'
import { SafetyView } from './views/SafetyView'
import { cloneState, createItem, DEFAULT_STATE, PRESETS, TABS, type ModelState, type TabId } from './state/defaults'
import { createUrlWriter, type UrlWriter } from './state/history'
import { parseState, serializeState } from './state/url'

const TITLES: Record<TabId, string> = {
  eoq: 'Basic EOQ',
  epq: 'Finite capacity',
  backorder: 'Backorders',
  safety: 'Safety stock',
  compare: 'Compare',
  budget: 'Budget',
}

const HOW_TO = '#how-to'

function onGuideHash(): boolean {
  return window.location.hash === HOW_TO
}

function locationUrl(): string {
  return `${window.location.pathname}${window.location.search}${window.location.hash}`
}

function shareUrl(state: ModelState): string {
  return `${window.location.pathname}?${serializeState(state)}${window.location.hash}`
}

export function App() {
  const [state, setState] = useState<ModelState>(() => parseState(window.location.search))
  const [copied, setCopied] = useState(false)
  const [howTo, setHowTo] = useState(onGuideHash)
  const stateRef = useRef(state)
  stateRef.current = state
  const urlWriter = useRef<UrlWriter | null>(null)
  if (urlWriter.current == null) {
    urlWriter.current = createUrlWriter((next) => {
      if (locationUrl() !== next) window.history.replaceState(null, '', next)
    })
  }

  useEffect(() => {
    function sync() {
      setHowTo(onGuideHash())
    }
    window.addEventListener('hashchange', sync)
    window.addEventListener('popstate', sync)
    return () => {
      window.removeEventListener('hashchange', sync)
      window.removeEventListener('popstate', sync)
    }
  }, [])

  useEffect(() => {
    const writer = urlWriter.current
    if (!writer) return
    writer.schedule(() => shareUrl(stateRef.current))
  }, [state])

  useEffect(() => {
    const flush = () => urlWriter.current?.flush()
    window.addEventListener('pagehide', flush)
    return () => {
      window.removeEventListener('pagehide', flush)
      flush()
    }
  }, [])

  useEffect(() => {
    document.title = howTo ? 'How to use · Lot sizing' : `${TITLES[state.tab]} · Lot sizing`
  }, [state.tab, howTo])

  useEffect(() => {
    if (howTo) window.scrollTo(0, 0)
  }, [howTo])

  function leaveGuide() {
    if (window.location.hash) {
      window.history.pushState(null, '', `${window.location.pathname}${window.location.search}`)
    }
    setHowTo(false)
  }

  function patch(partial: Partial<ModelState>) {
    setState((current) => ({ ...current, ...partial }))
  }

  function applyPreset(partial: Partial<ModelState>) {
    setState((current) => ({
      ...current,
      ...partial,
      items: partial.items ? partial.items.map((item) => createItem(item)) : current.items,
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
    leaveGuide()
    patch({ tab: id })
    queueMicrotask(() => document.getElementById(`tab-${id}`)?.focus())
  }

  async function copyLink() {
    urlWriter.current?.flush()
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
      <a className="skip-link" href={howTo ? '#guide' : '#model'}>
        {howTo ? 'Skip to the guide' : 'Skip to the model'}
      </a>
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <SouthAfricanFlag />
            <a
              className="wordmark"
              href={`${window.location.pathname}${window.location.search}`}
              onClick={(event) => {
                event.preventDefault()
                leaveGuide()
                window.scrollTo(0, 0)
              }}
            >
              Lot sizing
            </a>
          </div>
          <div className="nav-row">
            <div className="tabbar" role="tablist" aria-label="Lot-sizing models" onKeyDown={howTo ? undefined : onTabKey}>
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  type="button"
                  className="tab"
                  role="tab"
                  aria-selected={!howTo && state.tab === tab.id}
                  aria-controls="model"
                  tabIndex={!howTo && state.tab === tab.id ? 0 : -1}
                  onClick={() => {
                    leaveGuide()
                    patch({ tab: tab.id })
                  }}
                >
                  {tab.label}
                </button>
              ))}
            </div>
            <a className="tab guide-link" href="#how-to" aria-current={howTo ? 'page' : undefined}>
              How to use
            </a>
          </div>
        </div>
        <div className="flag-stripe" aria-hidden="true" />
      </header>

      {howTo ? (
        <div className="page guide-page">
          <HowToView onBack={leaveGuide} />
          <footer className="footer">
            <p>Runs in the browser. A shared link keeps the inputs in the address bar.</p>
            <p>Made in Mzansi.</p>
          </footer>
        </div>
      ) : (
      <>
      <section className="hero" aria-label="Lot sizing">
        <div className="stars" aria-hidden="true" />
        <JohannesburgSkyline />
        <div className="hero-inner">
          <p className="eyebrow">University of Pretoria · Industrial Engineering</p>
          <div className="title-row">
            <h1>Lot sizing</h1>
          </div>
          <p className="lede">
            Work out how much to order, when to reorder and how much safety stock to hold, so you never run out of what
            matters, from shop stock to water-treatment chemicals. Change any input and the order size, yearly cost and
            stock levels update instantly.
          </p>
          <p className="how-prompt">
            <a href="#how-to">New here? Read how to use</a>
          </p>
          <div className="header-eq">
            <Tex expr={String.raw`Q^{*}=\sqrt{2KD/h}`} display />
            <p className="header-kicker">The lot that balances an order against a year of holding.</p>
          </div>
        </div>
      </section>

      <div className="page">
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
          <button type="button" className="preset" onClick={() => void copyLink()}>
            {copied ? 'Copied' : 'Copy link'}
          </button>
          <span className="sr-only" aria-live="polite">
            {copied ? 'Link copied' : ''}
          </span>
        </div>

        <main id="model" key={state.tab} className="model-stage" role="tabpanel" aria-labelledby={`tab-${state.tab}`} tabIndex={-1}>
          {state.tab === 'eoq' && <EoqView state={state} patch={patch} />}
          {state.tab === 'epq' && <EpqView state={state} patch={patch} />}
          {state.tab === 'backorder' && <BackorderView state={state} patch={patch} />}
          {state.tab === 'safety' && <SafetyView state={state} patch={patch} />}
          {state.tab === 'compare' && <CompareView state={state} patch={patch} />}
          {state.tab === 'budget' && <BudgetView state={state} patch={patch} />}
        </main>

        <footer className="footer">
          <p>Runs in the browser. A shared link keeps the inputs in the address bar.</p>
          <p>Made in Mzansi.</p>
        </footer>
      </div>
      </>
      )}
    </>
  )
}

