import { useMemo } from 'react'
import { reorderMarkers, safetyInventory, sampleEoq } from '../charts/series'
import { CostChart, EmptyChart, InventoryChart } from '../components/Charts'
import { FormulaPanel, ModelIntro } from '../components/FormulaPanel'
import { BasisFields, BasisNote, CostInputs, LeadFields, ServiceFields } from '../components/Parameters'
import { NumberField } from '../components/NumberField'
import { Banner, ChartCard, Kpi, KpiGrid, Worked, Workspace } from '../components/ui'
import { formatMoney, formatNum } from '../math/format'
import { normsInv } from '../math/normal'
import { safetyStock } from '../math/safety'
import { isChlorineExample, type ModelState } from '../state/defaults'
import { leadUnitPatch } from '../state/lead'
import { COLOR } from '../theme'

export function SafetyView({ state, patch }: { state: ModelState; patch: (partial: Partial<ModelState>) => void }) {
  const result = useMemo(
    () =>
      safetyStock({
        D: state.D,
        K: state.K,
        h: state.h,
        L: state.L,
        LUnit: state.LUnit,
        daysPerYear: state.daysPerYear,
        service: state.service,
        sigmaD: state.sigmaD,
        sigmaL: state.sigmaL,
      }),
    [state.D, state.K, state.h, state.L, state.LUnit, state.daysPerYear, state.service, state.sigmaD, state.sigmaL],
  )
  const zPreview = normsInv(state.service)
  const series = useMemo(
    () => (result.ok ? sampleEoq(state.D, state.K, state.h, result.eoq.Q) : []),
    [result, state.D, state.K, state.h],
  )
  const inventory = useMemo(
    () => (result.ok ? safetyInventory(result.eoq.Q, result.SS, result.eoq.t, state.daysPerYear) : []),
    [result, state.daysPerYear],
  )
  const markers = useMemo(
    () => (result.ok ? reorderMarkers(result.RoP, result.eoq.t, result.LEffYears, state.daysPerYear) : []),
    [result, state.daysPerYear],
  )
  const per = state.LUnit === 'years' ? 'year' : state.LUnit === 'weeks' ? 'week' : 'day'

  const lines = result.ok
    ? [
        `σ = √(σ_D² + σ_L²) = √(${formatNum(state.sigmaD)}² + ${formatNum(state.sigmaL)}²) = ${formatNum(result.sigma)}`,
        `z = Φ⁻¹(${formatNum(state.service, 3)}) = ${formatNum(result.z, 3)}`,
        `SS = z σ √L = ${formatNum(result.z, 3)} × ${formatNum(result.sigma)} × √${formatNum(state.L)} = ${formatNum(result.SS)} units`,
        `d = ${formatNum(result.d, 4)} units per ${per}, the same time unit as L`,
        `L_eff = L mod t* = ${formatNum(result.LEff)} ${state.LUnit}. Pipeline L/t* = ${formatNum(result.pipeline, 2)}`,
        `RoP = d L_eff + SS = ${formatNum(result.d, 4)} × ${formatNum(result.LEff)} + ${formatNum(result.SS)} = ${formatNum(result.RoP)} units`,
        `Extra holding from safety stock is SS · h = ${formatMoney(state.currency, result.extraHolding)} per year. It sits on top of C(Q*).`,
      ]
    : []

  const floorNote =
    result.ok && result.LEff === 0
      ? ' L is a whole number of cycles, so L_eff = 0 and the reorder point sits on the safety stock.'
      : ''

  return (
    <>
      <ModelIntro title="Safety stock and reorder point">
        The order size is still the basic lot. Safety stock is the spare you keep under that cycle. The reorder point is the stock level at which to place the next order, so you don't run dry while waiting for delivery.
      </ModelIntro>
      {isChlorineExample(state) && (
        <p className="example-note">
          Illustrative example figures, not real municipal data. About 100 kg of chlorine a day, entered as 36,500 kg a year, a two-week delivery, and a 99.5% service level.
        </p>
      )}
      <Workspace
        kpis={
          <KpiGrid>
            <Kpi testId="kpi-q" accent label="Order quantity" symbol="Q*" value={formatNum(result.eoq.Q)} unit="units" detail="From the basic EOQ" />
            <Kpi label="EOQ cost" symbol="C(Q*)" value={formatMoney(state.currency, result.eoq.C)} unit="per year" detail="Before safety stock" />
            <Kpi label="Safety stock" symbol="SS" value={formatNum(result.SS)} unit="units" />
            <Kpi label="Reorder point" symbol="RoP" value={formatNum(result.RoP)} unit="units" />
            <Kpi label="Normal quantile" symbol="z" value={formatNum(result.ok ? result.z : zPreview, 3)} />
            <Kpi label="Combined deviation" symbol="σ" value={formatNum(result.sigma)} unit={`units / ${per}`} />
            <Kpi label="Demand rate" symbol="d" value={formatNum(result.d, 4)} unit={`units / ${per}`} />
            <Kpi
              label="Effective lead time"
              symbol={<>L<sub>eff</sub></>}
              value={formatNum(result.LEff)}
              unit={state.LUnit}
              detail={result.ok ? `${formatNum(result.LEffYears, 4)} years` : undefined}
            />
            <Kpi label="Extra holding" value={formatMoney(state.currency, result.extraHolding)} unit="per year" detail="SS · h" />
            <Kpi label="Peak on-hand" value={formatNum(result.maxOnHand)} unit="units" detail="Q* + SS" />
          </KpiGrid>
        }
        controls={
          <>
            {result.message && <Banner>{result.message}</Banner>}
            <BasisNote />
            <CostInputs state={state} patch={patch} />
            <LeadFields state={state} patch={patch} onUnit={(unit) => patch(leadUnitPatch(state, unit))} />
            <ServiceFields state={state} patch={patch} />
            <NumberField
              id="field-sigmaD"
              label="Demand standard deviation"
              symbol={<span>σ<sub>D</sub></span>}
              unit={`units / ${per}`}
              value={state.sigmaD}
              min={0}
              max={40}
              step={0.1}
              onChange={(sigmaD) => patch({ sigmaD })}
            />
            <NumberField
              id="field-sigmaL"
              label="Lead-time standard deviation"
              symbol={<span>σ<sub>L</sub></span>}
              unit={`units / ${per}`}
              value={state.sigmaL}
              min={0}
              max={40}
              step={0.1}
              onChange={(sigmaL) => patch({ sigmaL })}
              hint="How much demand can swing because the delivery date itself is uncertain. Use the same time unit as demand variation. The two swings are combined, then scaled by the square root of the wait."
            />
            <BasisFields state={state} patch={patch} />
            <FormulaPanel
              formulas={[
                { tex: String.raw`\sigma=\sqrt{\sigma_{D}^{2}+\sigma_{L}^{2}}` },
                { tex: String.raw`SS=z\,\sigma\sqrt{L}`, caption: 'z is the standard normal quantile of the cycle service level. L is in the unit you selected.' },
                { tex: String.raw`\mathrm{RoP}=d\,L_{\mathrm{eff}}+SS` },
                { tex: String.raw`L_{\mathrm{eff}}=L \bmod t^{*}`, caption: 't* comes from the basic EOQ. A long lead time is folded back into one cycle.' },
              ]}
              extra={[
                'The order quantity is the basic EOQ. Safety stock does not change Q*.',
                'z is a cycle-service quantile, the probability of no stockout during a replenishment cycle. This is not a fill-rate model.',
                'σ_D and σ_L are standard deviations of demand per the same time unit as L.',
                'd is demand per that same time unit, so d · L_eff is expected demand over the effective lead time.',
                'Replenishment is instantaneous and the planned cycle has no shortages other than the random lead-time risk covered by SS.',
              ]}
            />
          </>
        }
      >
        <ChartCard
          title="EOQ cost curve"
          description="Safety stock does not move Q*. It adds SS · h of holding cost per year on top of C(Q*)."
          note={
            result.ok
              ? `Q* stays ${formatNum(result.eoq.Q)}. Extra holding from safety stock is ${formatMoney(state.currency, result.extraHolding)} per year.`
              : undefined
          }
          summary={
            result.ok
              ? `Safety stock ${formatNum(result.SS)} units. Reorder point ${formatNum(result.RoP)} units. EOQ quantity ${formatNum(result.eoq.Q)}.`
              : undefined
          }
        >
          {result.ok ? (
            <CostChart
              data={series}
              qStar={result.eoq.Q}
              cStar={result.eoq.C}
              currency={state.currency}
              ariaLabel="Basic EOQ cost curve used to set the lot size under safety stock"
            />
          ) : (
            <EmptyChart>Fix the inputs to draw the cost curve.</EmptyChart>
          )}
        </ChartCard>
        <Worked lines={lines} />
        <ChartCard
          title="Inventory over time"
          description={`On-hand stock runs from Q* + SS down to SS. The order is placed when inventory hits RoP, and it arrives as stock reaches SS.${floorNote}`}
          summary={
            result.ok
              ? `Sawtooth between ${formatNum(result.maxOnHand)} and ${formatNum(result.SS)}. Reorder point at ${formatNum(result.RoP)}.`
              : undefined
          }
        >
          {result.ok ? (
            <InventoryChart
              segments={inventory}
              markers={markers}
              guides={[
                { y: result.SS, label: 'SS', color: COLOR.ss, dash: '5 4' },
                { y: result.RoP, label: 'RoP', color: COLOR.rop, dash: '2 3' },
              ]}
              ariaLabel="Inventory cycle with safety stock floor and reorder point"
            />
          ) : (
            <EmptyChart>Fix the inputs to draw inventory.</EmptyChart>
          )}
        </ChartCard>
      </Workspace>
    </>
  )
}
