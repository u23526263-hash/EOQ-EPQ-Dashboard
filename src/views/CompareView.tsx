import { useMemo } from 'react'
import { sampleCompare } from '../charts/series'
import { CompareChart, EmptyChart } from '../components/Charts'
import { FormulaPanel, ModelIntro } from '../components/FormulaPanel'
import { BasisFields, BasisNote, CostInputs } from '../components/Parameters'
import { Banner, ChartCard, Workspace } from '../components/ui'
import { backorder } from '../math/backorder'
import { eoq } from '../math/eoq'
import { epq } from '../math/epq'
import { formatMoney, formatNum } from '../math/format'
import type { ModelState } from '../state/defaults'
import { COLOR } from '../theme'

export function CompareView({ state, patch }: { state: ModelState; patch: (partial: Partial<ModelState>) => void }) {
  const basic = useMemo(() => eoq(state.D, state.K, state.h), [state.D, state.K, state.h])
  const finite = useMemo(() => epq(state.D, state.K, state.h, state.P), [state.D, state.K, state.h, state.P])
  const planned = useMemo(() => backorder(state.D, state.K, state.h, state.s), [state.D, state.K, state.h, state.s])
  const sampled = useMemo(() => {
    if (!basic.ok || !planned.ok) return null
    return sampleCompare(state.D, state.K, state.h, state.P, state.s, basic.Q, finite.ok ? finite.Q : null, planned.Q)
  }, [basic, finite, planned, state.D, state.K, state.h, state.P, state.s])

  const rows = [
    { name: 'Basic EOQ', color: COLOR.eoq, result: basic, note: 'Instant receipt, no shortages' },
    { name: 'Finite capacity', color: COLOR.epq, result: finite, note: finite.ok ? `Imax = ${formatNum(finite.maxInventory)}` : finite.message ?? '' },
    { name: 'Backorders', color: COLOR.backorder, result: planned, note: planned.ok ? `b* = ${formatNum(planned.b)}` : planned.message ?? '' },
  ]
  const finiteCosts = rows.filter((row) => row.result.ok).map((row) => row.result.C)
  const lowest = finiteCosts.length ? Math.min(...finiteCosts) : NaN

  const insight = (() => {
    if (!basic.ok || !planned.ok) return ''
    const sentences = [
      `Basic EOQ costs ${formatMoney(state.currency, basic.C)} a year.`,
      finite.ok
        ? `Finite production brings that to ${formatMoney(state.currency, finite.C)} a year, because inventory builds at P − D during the run.`
        : finite.message ?? '',
      `Planned backorders bring the optimal cost to ${formatMoney(state.currency, planned.C)} a year.`,
    ]
    if (finite.ok) {
      if (finite.C < planned.C) sentences.push('With these inputs, producing the lot is the cheaper relaxation.')
      else if (planned.C < finite.C) sentences.push('With these inputs, planning the backorder is the cheaper relaxation.')
      else sentences.push('With these inputs the two relaxations cost the same.')
    }
    return sentences.filter(Boolean).join(' ')
  })()

  const marks =
    sampled == null
      ? []
      : [
          { x: basic.Q, y: basic.C, color: COLOR.eoq },
          ...(finite.ok && sampled.epqMarked ? [{ x: finite.Q, y: finite.C, color: COLOR.epq }] : []),
          { x: planned.Q, y: planned.C, color: COLOR.backorder },
        ]

  return (
    <>
      <ModelIntro title="Compare the three cost curves">
        Same demand and costs. Each curve is that choice's yearly cost, and each dot is its best order size.
      </ModelIntro>
      <Workspace
        kpis={
          <div className="table-wrap">
            <table className="data" aria-label="Optimal lot, cost and cycle time">
              <thead>
                <tr>
                  <th>Model</th>
                  <th className="num">Q*</th>
                  <th className="num">C(Q*)</th>
                  <th className="num">t* (years)</th>
                  <th className="num">t* (days)</th>
                  <th className="num">Orders / year</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.name} className={row.result.ok && row.result.C === lowest ? 'lowest' : undefined}>
                    <th scope="row">
                      {row.name}
                      <span className="row-note">{row.note}</span>
                    </th>
                    <td className="num">{formatNum(row.result.Q)}</td>
                    <td className="num">{formatMoney(state.currency, row.result.C)}</td>
                    <td className="num">{formatNum(row.result.t, 4)}</td>
                    <td className="num">{row.result.ok ? formatNum(row.result.t * state.daysPerYear) : '—'}</td>
                    <td className="num">{formatNum(row.result.ordersPerYear)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        }
        controls={
          <>
            {!basic.ok && basic.message && <Banner>{basic.message}</Banner>}
            {basic.ok && !finite.ok && finite.message && <Banner>{finite.message}</Banner>}
            <BasisNote />
            <CostInputs state={state} patch={patch} production shortage />
            <BasisFields state={state} patch={patch} />
            <FormulaPanel
              formulas={[
                { tex: String.raw`C_{\mathrm{EOQ}}(Q^{*})=\sqrt{2KDh}` },
                { tex: String.raw`C_{\mathrm{EPQ}}(Q^{*})=\sqrt{2KDh}\sqrt{\dfrac{P-D}{P}}` },
                { tex: String.raw`C_{\mathrm{b}}(Q^{*})=\sqrt{2KDh}\sqrt{\dfrac{s}{h+s}}`, caption: 'Both relaxations multiply the basic EOQ cost by a factor below 1.' },
              ]}
              extra={[
                'The three models share D, K and h. EPQ also uses P. The backorder model also uses s.',
                'Each curve is minimised on its own. The dots are not the same Q.',
              ]}
            />
          </>
        }
      >
        <ChartCard
          title="C(Q) for all three models"
          description="Solid is basic EOQ, dashed is finite production, dotted is planned backorders. Dots mark each Q*."
          note={
            finite.ok && sampled && !sampled.epqMarked
              ? `The EPQ order quantity is ${formatNum(finite.Q)} units and sits beyond this axis because P is close to D. The table still lists it.`
              : undefined
          }
          summary={insight}
        >
          {sampled ? (
            <CompareChart
              data={sampled.points}
              marks={marks}
              currency={state.currency}
              showEpq={finite.ok}
              yMax={Math.max(basic.C, finite.ok ? finite.C : 0, planned.C) * 2.2}
              ariaLabel="Overlay of EOQ, EPQ and backorder cost curves"
            />
          ) : (
            <EmptyChart>Fix D, K and h to compare the models.</EmptyChart>
          )}
        </ChartCard>
        {insight && <p className="chart-note insight">{insight}</p>}
      </Workspace>
    </>
  )
}
