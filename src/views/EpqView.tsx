import { useMemo } from 'react'
import { epqInventory, sampleEpq } from '../charts/series'
import { CostChart, EmptyChart, InventoryChart } from '../components/Charts'
import { FormulaPanel, ModelIntro } from '../components/FormulaPanel'
import { BasisFields, BasisNote, CostInputs } from '../components/Parameters'
import { Banner, ChartCard, Kpi, KpiGrid, Worked, Workspace } from '../components/ui'
import { epq } from '../math/epq'
import { formatMoney, formatNum } from '../math/format'
import type { ModelState } from '../state/defaults'

export function EpqView({ state, patch }: { state: ModelState; patch: (partial: Partial<ModelState>) => void }) {
  const result = useMemo(() => epq(state.D, state.K, state.h, state.P), [state.D, state.K, state.h, state.P])
  const series = useMemo(
    () => (result.ok ? sampleEpq(state.D, state.K, state.h, state.P, result.Q) : []),
    [result, state.D, state.K, state.h, state.P],
  )
  const inventory = useMemo(
    () => (result.ok ? epqInventory(result.Q, state.D, state.P, state.daysPerYear) : []),
    [result, state.D, state.P, state.daysPerYear],
  )
  const basicQ = Math.sqrt((2 * state.K * state.D) / state.h)
  const factor = state.P > state.D ? Math.sqrt(state.P / (state.P - state.D)) : NaN

  const lines = result.ok
    ? [
        `Basic EOQ quantity √(2KD/h) = ${formatNum(basicQ)}`,
        `√(P/(P−D)) = √(${formatNum(state.P)} / ${formatNum(state.P - state.D)}) = ${formatNum(factor, 4)}`,
        `Q* = ${formatNum(basicQ)} × ${formatNum(factor, 4)} = ${formatNum(result.Q)} units`,
        `C(Q*) = √(2KDh) × √((P−D)/P) = ${formatMoney(state.currency, Math.sqrt(2 * state.K * state.D * state.h))} × ${formatNum(Math.sqrt((state.P - state.D) / state.P), 4)} = ${formatMoney(state.currency, result.C)} per year`,
        `Imax = Q*(P−D)/P = ${formatNum(result.maxInventory)} units. The production run lasts ${formatNum(result.productionTime, 4)} years (${formatNum(result.productionTime * state.daysPerYear)} days).`,
        `At Q*, ordering cost and holding cost are each ${formatMoney(state.currency, result.ordering)} per year`,
      ]
    : []

  return (
    <>
      <ModelIntro title="EOQ with finite capacity">
        You make the lot while people keep using it, so stock builds only at the gap between making and using. The order size is the economic production quantity.
      </ModelIntro>
      <Workspace
        kpis={
          <KpiGrid>
            <Kpi testId="kpi-q" accent label="Production quantity" symbol="Q*" value={formatNum(result.Q)} unit="units" />
            <Kpi label="Total cost" symbol="C(Q*)" value={formatMoney(state.currency, result.C)} unit="per year" />
            <Kpi
              label="Cycle time"
              symbol="t*"
              value={formatNum(result.t, 4)}
              unit="years"
              detail={result.ok ? `${formatNum(result.t * state.daysPerYear)} days` : undefined}
            />
            <Kpi label="Orders per year" symbol="D/Q*" value={formatNum(result.ordersPerYear)} />
            <Kpi label="Maximum inventory" symbol={<>I<sub>max</sub></>} value={formatNum(result.maxInventory)} unit="units" detail="Q*(P−D)/P" />
            <Kpi
              label="Production run"
              value={formatNum(result.productionTime, 4)}
              unit="years"
              detail={result.ok ? `${formatNum(result.productionTime * state.daysPerYear)} days` : undefined}
            />
          </KpiGrid>
        }
        controls={
          <>
            {result.message && <Banner>{result.message}</Banner>}
            <BasisNote />
            <CostInputs state={state} patch={patch} production />
            <BasisFields state={state} patch={patch} />
            <FormulaPanel
              formulas={[
                { tex: String.raw`C(Q)=\dfrac{KD}{Q}+\dfrac{P-D}{2P}Qh` },
                { tex: String.raw`Q^{*}=\sqrt{\dfrac{2KD}{h}}\sqrt{\dfrac{P}{P-D}}` },
                { tex: String.raw`C(Q^{*})=\sqrt{2KDh}\sqrt{\dfrac{P-D}{P}}` },
                { tex: String.raw`t^{*}=\dfrac{Q^{*}}{D}` },
                { tex: String.raw`I_{\max}=Q^{*}\dfrac{P-D}{P}`, caption: 'Peak stock is lower than Q* because demand consumes part of the run as it is produced.' },
              ]}
              extra={[
                'Production rate P is finite and must be greater than demand D.',
                'Replenishment is gradual. Inventory rises at P − D during the run, then falls at D.',
                'Shortages are not allowed.',
              ]}
            />
          </>
        }
      >
        <ChartCard
          title="Total annual cost"
          description="The holding term uses average inventory, which is Imax/2 rather than Q/2."
          note={
            result.ok
              ? `At Q* = ${formatNum(result.Q)}, ordering cost equals holding cost. Each is ${formatMoney(state.currency, result.ordering)} per year.`
              : undefined
          }
          summary={
            result.ok
              ? `EPQ order quantity ${formatNum(result.Q)} units and annual cost ${formatMoney(state.currency, result.C)}.`
              : undefined
          }
        >
          {result.ok ? (
            <CostChart data={series} qStar={result.Q} cStar={result.C} currency={state.currency} ariaLabel="EPQ total annual cost against production quantity" />
          ) : (
            <EmptyChart>Raise P above D to draw the cost curve.</EmptyChart>
          )}
        </ChartCard>
        <Worked lines={lines} />
        <ChartCard
          title="Inventory over time"
          description="The ramp is the build-up at rate P − D. After the run stops, stock falls at rate D."
          summary={result.ok ? `Inventory peaks at ${formatNum(result.maxInventory)} units, then returns to zero.` : undefined}
        >
          {result.ok ? (
            <InventoryChart segments={inventory} ariaLabel="EPQ inventory building then falling, for three cycles" />
          ) : (
            <EmptyChart>Raise P above D to draw inventory.</EmptyChart>
          )}
        </ChartCard>
      </Workspace>
    </>
  )
}
