import type { ReactNode } from 'react'

export function Workspace({
  controls,
  kpis,
  children,
}: {
  controls: ReactNode
  kpis: ReactNode
  children: ReactNode
}) {
  return (
    <div className="workspace">
      <div className="kpis-wrap">{kpis}</div>
      <aside className="panel controls">
        <h3 className="section-label">Parameters</h3>
        {controls}
      </aside>
      <div className="charts">{children}</div>
    </div>
  )
}

export function Kpi({
  label,
  symbol,
  value,
  unit,
  detail,
  accent = false,
  testId,
}: {
  label: string
  symbol?: ReactNode
  value: string
  unit?: string
  detail?: string
  accent?: boolean
  testId?: string
}) {
  return (
    <article className={accent ? 'kpi accent' : 'kpi'} data-testid={testId}>
      <p className="kpi-label">
        {label} {symbol && <span className="sym">{symbol}</span>}
      </p>
      <p className="kpi-value">{value}</p>
      {unit && <p className="kpi-unit">{unit}</p>}
      {detail && <p className="kpi-detail">{detail}</p>}
    </article>
  )
}

export function KpiGrid({ children }: { children: ReactNode }) {
  return <div className="kpis">{children}</div>
}

export function Banner({ children }: { children: string }) {
  return (
    <p className="banner" role="alert">
      {children}
    </p>
  )
}

export function Worked({ lines }: { lines: string[] }) {
  if (lines.length === 0) return null
  return (
    <section className="worked" aria-label="Substituted numbers">
      <h3>Substituted numbers</h3>
      <ol>
        {lines.map((line, index) => (
          <li key={index}>{line}</li>
        ))}
      </ol>
    </section>
  )
}

export function ChartCard({
  title,
  description,
  note,
  summary,
  children,
}: {
  title: string
  description: string
  note?: string
  summary?: string
  children: ReactNode
}) {
  return (
    <section className="panel chart-card">
      <div className="chart-head">
        <h3>{title}</h3>
        <p>{description}</p>
      </div>
      {summary && <p className="sr-only">{summary}</p>}
      {children}
      {note && <p className="chart-note">{note}</p>}
    </section>
  )
}

export function Legend({
  items,
}: {
  items: { label: string; color: string; dash?: string; width?: number }[]
}) {
  return (
    <ul className="legend">
      {items.map((item) => (
        <li key={item.label}>
          <svg width="28" height="10" aria-hidden="true">
            <line
              x1="1"
              y1="5"
              x2="27"
              y2="5"
              stroke={item.color}
              strokeWidth={item.width ?? 2.5}
              strokeDasharray={item.dash}
              strokeLinecap="round"
            />
          </svg>
          {item.label}
        </li>
      ))}
    </ul>
  )
}
