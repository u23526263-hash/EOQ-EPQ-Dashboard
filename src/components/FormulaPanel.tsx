import type { ReactNode } from 'react'
import { Tex } from './Tex'

const SHARED = [
  'Demand is deterministic and constant.',
  'Ordering cost K is fixed per order. There are no quantity discounts.',
  'Holding cost is linear in the stock on hand and in time.',
  'Purchase cost pD is left out. It does not depend on Q, so it does not change Q*.',
  'D, K, h, s and P are annual rates. Convert a monthly holding cost before you type it in (multiply by 12).',
]

export function FormulaPanel({
  formulas,
  extra = [],
}: {
  formulas: { tex: string; caption?: string }[]
  extra?: string[]
}) {
  return (
    <details className="formula-panel">
      <summary>Formulas & assumptions</summary>
      <div className="formula-body">
        {formulas.map((formula) => (
          <figure key={formula.tex}>
            <Tex expr={formula.tex} display />
            {formula.caption && <figcaption>{formula.caption}</figcaption>}
          </figure>
        ))}
        <h3>Assumptions</h3>
        <ul className="assumptions">
          {[...SHARED, ...extra].map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </details>
  )
}

export function ModelIntro({ title, children }: { title: string; children: ReactNode }) {
  return (
    <header className="model-intro">
      <h2>{title}</h2>
      <p>{children}</p>
    </header>
  )
}
