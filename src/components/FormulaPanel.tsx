import type { ReactNode } from 'react'
import { Tex } from './Tex'

const SHARED = [
  'Demand is steady. You know how much you will use.',
  'Each order costs the same. There are no bulk discounts.',
  'Holding cost grows with how much you keep and how long you keep it.',
  'The purchase price is left out. It does not depend on the order size, so it does not change the best quantity.',
  'D, h, s and P are all per year. If holding cost is monthly, multiply it by 12 before you enter it.',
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
