import { useMemo } from 'react'
import { eoqInventory, sampleEoq } from '../charts/series'
import { CostChart, EmptyChart, InventoryChart } from '../components/Charts'
import { FormulaPanel, ModelIntro } from '../components/FormulaPanel'
import { BasisFields, BasisNote, CostInputs, LeadFields } from '../components/Parameters'
import { Banner, ChartCard, Kpi, KpiGrid, Worked, Workspace } from '../components/ui'
import { cycleRemainder, eoq } from '../math/eoq'
import { formatMoney, formatNum } from '../math/format'
import { fromYears, toYears } from '../math/safety'
import { leadUnitPatch } from '../state/lead'
import type { ModelState } from '../state/defaults'

export function EoqView({ state, patch }: { state: ModelState; patch: (partial: Partial<ModelState>) => void }) {
  const result = useMemo(() => eoq(state.D, state.K, state.h), [state.D, state.K, state.h])
  const lead = useMemo(() => {
    if (!result.ok) return null
    const years = toYears(state.L, state.LUnit, state.daysPerYear)
    const effectiveYears = cycleRemainder(years, result.t)
    return {
      years,
      effectiveYears,
      effective: fromYears(effectiveYears, state.LUnit, state.daysPerYear),
      pipeline: years / result.t,
    }
  }, [result, state.L, state.LUnit, state.daysPerYear])
  const series = useMemo(
    () => (result.ok ? sampleEoq(state.D, state.K, state.h, result.Q) : []),
    [result, state.D, state.K, state.h],
  )
  const inventory = useMemo(
    () => (result.ok ? eoqInventory(result.Q, result.t, state.daysPerYear) : []),
    [result, state.daysPerYear],
  )

  const lines = result.ok
    ? [
        `Q* = √(2KD/h) = √(2 × ${formatNum(state.K)} × ${formatNum(state.D)} / ${formatNum(state.h)}) = √${formatNum((2 * state.K * state.D) / state.h)} = ${formatNum(result.Q)} units`,
        `C(Q*) = √(2KDh) = √${formatNum(2 * state.K * state.D * state.h)} = ${formatMoney(state.currency, result.C)} per year`,
        `t* = Q*/D = ${formatNum(result.Q)} / ${formatNum(state.D)} = ${formatNum(result.t, 4)} years = ${formatNum(result.t * state.daysPerYear)} days`,
        `At Q*, ordering KD/Q* = ${formatMoney(state.currency, result.ordering)} and holding (Q*/2)h = ${formatMoney(state.currency, result.holding)}`,
        lead
          ? `L_eff = L mod t* = ${formatNum(lead.effective)} ${state.LUnit} (${formatNum(lead.effectiveYears, 4)} years). L/t* = ${formatNum(lead.pipeline, 2)}`
          : '',
      ].filter(Boolean)
    : []

  const note = result.ok
    ? `At Q* = ${formatNum(result.Q)}, ordering cost KD/Q* is ${formatMoney(state.currency, result.ordering)} and holding cost (Q*/2)h is ${formatMoney(state.currency, result.holding)}. They match: the two curves cross at the bottom of C(Q).`
    : undefined

  return (
    <>
      <ModelIntro title="Basic EOQ">
        Stock arrives in one delivery and you do not plan to run short. The order size balances what you pay to place orders against what you pay to hold stock for the year.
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
            <Kpi label="Maximum inventory" value={formatNum(result.maxInventory)} unit="units" detail="The whole lot arrives at once" />
            <Kpi
              label="Effective lead time"
              symbol={<>L<sub>eff</sub></>}
              value={lead ? formatNum(lead.effective) : '—'}
              unit={state.LUnit}
              detail={lead ? `L / t* = ${formatNum(lead.pipeline, 2)}` : undefined}
            />
          </KpiGrid>
        }
        controls={
          <>
            {result.message && <Banner>{result.message}</Banner>}
            <BasisNote />
            <CostInputs state={state} patch={patch} />
            <LeadFields state={state} patch={patch} onUnit={(unit) => patch(leadUnitPatch(state, unit))} />
            <BasisFields state={state} patch={patch} />
            <FormulaPanel
              formulas={[
                { tex: String.raw`C(Q)=\dfrac{KD}{Q}+\dfrac{Q}{2}h`, caption: 'Annual ordering cost plus annual holding cost.' },
                { tex: String.raw`Q^{*}=\sqrt{\dfrac{2KD}{h}}` },
                { tex: String.raw`C(Q^{*})=\sqrt{2KDh}` },
                { tex: String.raw`t^{*}=\dfrac{Q^{*}}{D}` },
                { tex: String.raw`L_{\mathrm{eff}}=L \bmod t^{*}`, caption: 'Only the piece of the lead time that sits inside one cycle is used for timing.' },
              ]}
              extra={['Replenishment is instantaneous.', 'Shortages are not allowed. Inventory is planned to hit zero as the next order arrives.']}
            />
          </>
        }
      >
        <ChartCard
          title="Total annual cost"
          description="Ordering cost falls as Q grows. Holding cost rises. Their sum is C(Q)."
          note={note}
          summary={
            result.ok
              ? `Optimal order quantity ${formatNum(result.Q)} units. Total annual cost ${formatMoney(state.currency, result.C)}. Ordering and holding are each ${formatMoney(state.currency, result.ordering)}.`
              : undefined
          }
        >
          {result.ok ? (
            <CostChart
              data={series}
              qStar={result.Q}
              cStar={result.C}
              currency={state.currency}
              ariaLabel="Total annual cost against order quantity, with the optimum marked"
            />
          ) : (
            <EmptyChart>Fix the inputs to draw the cost curve.</EmptyChart>
          )}
        </ChartCard>
        <Worked lines={lines} />
        <ChartCard
          title="Inventory over time"
          description="Three cycles, with time in days. Stock falls at the demand rate and the next lot arrives all at once."
          summary={result.ok ? `Sawtooth from ${formatNum(result.Q)} units down to zero, repeated three times.` : undefined}
        >
          {result.ok ? (
            <InventoryChart segments={inventory} ariaLabel="Inventory sawtooth for three EOQ cycles" />
          ) : (
            <EmptyChart>Fix the inputs to draw inventory.</EmptyChart>
          )}
        </ChartCard>
      </Workspace>
    </>
  )
}
