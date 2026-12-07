import { useMemo } from 'react'
import { backorderInventory, sampleBackorder } from '../charts/series'
import { CostChart, EmptyChart, InventoryChart } from '../components/Charts'
import { FormulaPanel, ModelIntro } from '../components/FormulaPanel'
import { BasisFields, BasisNote, CostInputs } from '../components/Parameters'
import { NumberField } from '../components/NumberField'
import { Banner, ChartCard, Kpi, KpiGrid, Worked, Workspace } from '../components/ui'
import { backorder, backorderCost } from '../math/backorder'
import { formatMoney, formatNum } from '../math/format'
import type { ModelState } from '../state/defaults'

export function BackorderView({ state, patch }: { state: ModelState; patch: (partial: Partial<ModelState>) => void }) {
  const result = useMemo(() => backorder(state.D, state.K, state.h, state.s), [state.D, state.K, state.h, state.s])
  const fixedB = state.useOptimalB ? null : state.b
  const series = useMemo(
    () => (result.ok ? sampleBackorder(state.D, state.K, state.h, state.s, result.Q, fixedB) : []),
    [result, state.D, state.K, state.h, state.s, fixedB],
  )
  const drawB = state.useOptimalB || !result.ok ? result.b : Math.min(state.b, result.Q)
  const inventory = useMemo(() => {
    if (!result.ok || !(drawB >= 0) || drawB > result.Q) return []
    return backorderInventory(result.Q, drawB, state.D, state.daysPerYear)
  }, [result, drawB, state.D, state.daysPerYear])

  const fixedAtStar =
    result.ok && !state.useOptimalB ? backorderCost(result.Q, state.b, state.D, state.K, state.h, state.s) : null
  const curveMin = series.reduce<(typeof series)[number] | null>((best, point) => {
    if (!best || point.total < best.total) return point
    return best
  }, null)

  const lines = result.ok
    ? [
        `√((h+s)/s) = √(${formatNum(state.h + state.s)} / ${formatNum(state.s)}) = ${formatNum(Math.sqrt((state.h + state.s) / state.s), 4)}`,
        `Q* = √(2KD/h) × √((h+s)/s) = ${formatNum(Math.sqrt((2 * state.K * state.D) / state.h))} × ${formatNum(Math.sqrt((state.h + state.s) / state.s), 4)} = ${formatNum(result.Q)} units`,
        `C(Q*) = √(2KDh) × √(s/(h+s)) = ${formatMoney(state.currency, result.C)} per year`,
        `b* = Q* h/(h+s) = ${formatNum(result.Q)} × ${formatNum(state.h)} / ${formatNum(state.h + state.s)} = ${formatNum(result.b)} units`,
        `t* = ${formatNum(result.t, 4)} years. Shortage time t_s = t* h/(h+s) = ${formatNum(result.shortageTime, 4)} years (${formatNum(result.shortageTime * state.daysPerYear)} days).`,
        `At the optimum, ordering ${formatMoney(state.currency, result.ordering)} equals holding ${formatMoney(state.currency, result.holding)} plus shortage ${formatMoney(state.currency, result.shortage)}`,
      ]
    : []

  let note: string | undefined
  if (result.ok && state.useOptimalB) {
    note = `At Q* = ${formatNum(result.Q)}, ordering cost equals holding plus shortage. Ordering is ${formatMoney(state.currency, result.ordering)}. Holding is ${formatMoney(state.currency, result.holding)} and shortage is ${formatMoney(state.currency, result.shortage)}.`
  } else if (result.ok && fixedAtStar) {
    note = `The starred results still use b*. This curve holds the backorder fixed at ${formatNum(state.b)}. Cost at Q* with that backorder is ${formatMoney(state.currency, fixedAtStar.total)}. The lowest point drawn is near Q = ${formatNum(curveMin?.Q ?? NaN)}.`
  } else if (result.ok) {
    note = `A backorder of ${formatNum(state.b)} is above Q*, so that lot cannot carry it. The curve only plots quantities above b.`
  }

  return (
    <>
      <ModelIntro title="EOQ with backorders">
        You plan to run short for a while and fill those orders later. The tool chooses both the lot size and how deep that shortage should go.
      </ModelIntro>
      <Workspace
        kpis={
          <KpiGrid>
            <Kpi testId="kpi-q" accent label="Order quantity" symbol="Q*" value={formatNum(result.Q)} unit="units" />
            <Kpi label="Total cost" symbol="C(Q*)" value={formatMoney(state.currency, result.C)} unit="per year" />
            <Kpi
              label="Cycle time"
              symbol="t*"
              value={formatNum(result.t, 4)}
              unit="years"
              detail={result.ok ? `${formatNum(result.t * state.daysPerYear)} days` : undefined}
            />
            <Kpi label="Orders per year" symbol="D/Q*" value={formatNum(result.ordersPerYear)} />
            <Kpi label="Maximum backorder" symbol="b*" value={formatNum(result.b)} unit="units" />
            <Kpi label="Maximum inventory" value={formatNum(result.maxInventory)} unit="units" detail="Q* − b*" />
            <Kpi
              label="Shortage time"
              symbol={<>t<sub>s</sub></>}
              value={formatNum(result.shortageTime, 4)}
              unit="years"
              detail={result.ok ? `${formatNum(result.shortageTime * state.daysPerYear)} days` : undefined}
            />
          </KpiGrid>
        }
        controls={
          <>
            {result.message && <Banner>{result.message}</Banner>}
            <BasisNote />
            <CostInputs state={state} patch={patch} shortage />
            <NumberField
              id="field-b"
              label="Backorder level"
              symbol="b"
              unit="units"
              value={state.useOptimalB ? (result.ok ? result.b : 0) : state.b}
              min={0}
              max={result.ok ? Math.max(result.Q * 1.5, 10) : 500}
              step={0.1}
              disabled={state.useOptimalB}
              onChange={(b) => patch({ b, useOptimalB: false })}
              hint="b* is a result, like Q*. Unlock it to hold the backorder fixed and see the cost of a different choice."
            />
            <label className="check">
              <input
                type="checkbox"
                checked={state.useOptimalB}
                onChange={(event) => {
                  if (event.target.checked) patch({ useOptimalB: true })
                  else patch({ useOptimalB: false, b: result.ok ? result.b : state.b })
                }}
              />
              Use the optimal backorder b* = Q h / (h + s) at every Q
            </label>
            <BasisFields state={state} patch={patch} />
            <FormulaPanel
              formulas={[
                { tex: String.raw`C(Q)=\dfrac{KD}{Q}+\dfrac{(Q-b)^{2}}{2Q}h+\dfrac{b^{2}}{2Q}s` },
                { tex: String.raw`Q^{*}=\sqrt{\dfrac{2KD}{h}}\sqrt{\dfrac{h+s}{s}}` },
                { tex: String.raw`C(Q^{*})=\sqrt{2KDh}\sqrt{\dfrac{s}{h+s}}` },
                { tex: String.raw`b^{*}=Q^{*}\dfrac{h}{h+s}` },
                { tex: String.raw`t_{s}=t^{*}\dfrac{h}{h+s}`, caption: 'Time during the cycle for which stock is negative.' },
              ]}
              extra={[
                'Shortages are fully backordered. Demand is not lost.',
                'Shortage cost s is a charge per unit short per year.',
                'Replenishment is instantaneous. The receipt clears the backorder and restores on-hand stock to Q − b.',
              ]}
            />
          </>
        }
      >
        <ChartCard
          title="Total annual cost"
          description={
            state.useOptimalB
              ? 'For each Q the curve uses the best backorder, b(Q) = Q h / (h + s).'
              : 'The curve holds b fixed. The starred KPIs are still the joint optimum.'
          }
          note={note}
          summary={
            result.ok
              ? `Optimal order ${formatNum(result.Q)} units, backorder ${formatNum(result.b)} units, annual cost ${formatMoney(state.currency, result.C)}.`
              : undefined
          }
        >
          {result.ok && series.length > 1 ? (
            <CostChart
              data={series}
              qStar={state.useOptimalB ? result.Q : (curveMin?.Q ?? result.Q)}
              cStar={state.useOptimalB ? result.C : (curveMin?.total ?? result.C)}
              currency={state.currency}
              showShortage
              ariaLabel="Backorder model total annual cost, split into ordering, holding and shortage"
            />
          ) : (
            <EmptyChart>Fix the inputs to draw the cost curve.</EmptyChart>
          )}
        </ChartCard>
        <Worked lines={lines} />
        <ChartCard
          title="Inventory over time"
          description="Stock falls through zero to −b, then the receipt fills the backorders and leaves Q − b on hand."
          summary={
            result.ok
              ? `Inventory peaks at ${formatNum(result.Q - drawB)} and bottoms at −${formatNum(drawB)}.`
              : undefined
          }
        >
          {inventory.length > 0 ? (
            <InventoryChart
              segments={inventory}
              shadeNegative
              ariaLabel="Inventory falling below zero to the backorder level, for three cycles"
            />
          ) : (
            <EmptyChart>Choose a backorder no larger than Q to draw inventory.</EmptyChart>
          )}
        </ChartCard>
      </Workspace>
    </>
  )
}
