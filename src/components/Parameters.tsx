import { formatNum } from '../math/format'
import type { TimeUnit } from '../math/safety'
import { CURRENCIES, type ModelState } from '../state/defaults'
import { NumberField } from './NumberField'

interface PatchProps {
  state: ModelState
  patch: (partial: Partial<ModelState>) => void
}

export function BasisNote() {
  return (
    <p className="basis-note">
      Use one year for every rate. <span className="sym">D</span> is yearly use, <span className="sym">h</span> and{' '}
      <span className="sym">s</span> are yearly costs, and <span className="sym">P</span> is a yearly rate. A monthly
      holding cost has to be multiplied by 12.
    </p>
  )
}

export function CostInputs({
  state,
  patch,
  production = false,
  shortage = false,
}: PatchProps & { production?: boolean; shortage?: boolean }) {
  const ratio = state.P / state.D
  return (
    <>
      <NumberField
        id="field-D"
        label="Annual demand"
        symbol="D"
        unit="units / year"
        value={state.D}
        min={100}
        max={2500}
        step={1}
        onChange={(D) => patch({ D })}
        hint="How much you use or sell in a year. Stick to one unit throughout, such as a kilogram or a box."
      />
      <NumberField
        id="field-K"
        label="Ordering cost"
        symbol="K"
        unit={`${state.currency} / order`}
        value={state.K}
        min={5}
        max={160}
        step={1}
        onChange={(K) => patch({ K })}
        hint="Cost each time you place an order: delivery, admin."
      />
      <NumberField
        id="field-h"
        label="Holding cost"
        symbol="h"
        unit={`${state.currency} / unit / year`}
        value={state.h}
        min={0.2}
        max={8}
        step={0.05}
        onChange={(h) => patch({ h })}
        hint="Cost of keeping one unit in stock for a year."
      />
      {production && (
        <NumberField
          id="field-P"
          label="Production rate"
          symbol="P"
          unit="units / year"
          value={state.P}
          min={500}
          max={8000}
          step={10}
          onChange={(P) => patch({ P })}
          hint={
            Number.isFinite(ratio)
              ? `How fast you can make or refill stock, per year. P/D = ${formatNum(ratio, 2)}. It has to stay above demand.`
              : 'How fast you can make or refill stock, per year. It has to stay above demand.'
          }
        />
      )}
      {shortage && (
        <NumberField
          id="field-s"
          label="Shortage cost"
          symbol="s"
          unit={`${state.currency} / unit / year`}
          value={state.s}
          min={0.5}
          max={24}
          step={0.1}
          onChange={(s) => patch({ s })}
          hint="What it costs to be short of one unit for a year. A very high shortage cost brings the answer back to ordering with no shortages."
        />
      )}
    </>
  )
}

export function LeadFields({
  state,
  patch,
  onUnit,
}: PatchProps & { onUnit: (unit: TimeUnit) => void }) {
  const max = state.LUnit === 'years' ? 1.5 : state.LUnit === 'weeks' ? 16 : 60
  const step = state.LUnit === 'years' ? 0.01 : state.LUnit === 'weeks' ? 0.5 : 1
  return (
    <>
      <div className="segmented" role="group" aria-label="Lead time unit">
        {(['days', 'weeks', 'years'] as const).map((unit) => (
          <button key={unit} type="button" aria-pressed={state.LUnit === unit} onClick={() => onUnit(unit)}>
            {unit}
          </button>
        ))}
      </div>
      <NumberField
        id="field-L"
        label="Lead time"
        symbol="L"
        unit={state.LUnit}
        value={state.L}
        min={0}
        max={max}
        step={step}
        onChange={(L) => patch({ L })}
        hint="How long you wait after ordering before the delivery arrives. Switching days, weeks or years keeps the same wait."
      />
    </>
  )
}

export function BasisFields({ state, patch }: PatchProps) {
  const marks = (CURRENCIES as readonly string[]).includes(state.currency)
    ? CURRENCIES
    : [state.currency, ...CURRENCIES]
  return (
    <div className="basis-block">
      <NumberField
        id="field-days"
        label="Days per year"
        value={state.daysPerYear}
        min={200}
        max={366}
        step={1}
        onChange={(daysPerYear) => patch({ daysPerYear })}
        hint="250 counts working days. 365 counts every day. Lead time in days or weeks uses this count."
      />
      <div className="chips" role="group" aria-label="Common year lengths">
        {[250, 365].map((days) => (
          <button
            key={days}
            type="button"
            aria-pressed={state.daysPerYear === days}
            onClick={() => patch({ daysPerYear: days })}
          >
            {days}-day year
          </button>
        ))}
      </div>
      <label className="currency-field">
        <span>Currency label</span>
        <select value={state.currency} onChange={(event) => patch({ currency: event.target.value })}>
          {marks.map((mark) => (
            <option key={mark} value={mark}>
              {mark}
            </option>
          ))}
        </select>
      </label>
      <p className="hint">The symbol is only a label. Any consistent money unit works.</p>
    </div>
  )
}

export function ServiceFields({ state, patch }: PatchProps) {
  const levels = [
    { value: 0.9, label: '90%' },
    { value: 0.95, label: '95%' },
    { value: 0.975, label: '97.5%' },
    { value: 0.99, label: '99%' },
    { value: 0.995, label: '99.5%' },
  ]
  return (
    <>
      <div className="segmented" role="group" aria-label="Cycle service level">
        {levels.map((level) => (
          <button
            key={level.value}
            type="button"
            aria-pressed={Math.abs(state.service - level.value) < 0.0005}
            onClick={() => patch({ service: level.value })}
          >
            {level.label}
          </button>
        ))}
      </div>
      <NumberField
        id="field-service"
        label="Service level"
        value={state.service}
        min={0.8}
        max={0.999}
        step={0.001}
        onChange={(service) => patch({ service })}
        hint="How sure you want to be of not running out while you wait for a delivery. 99.5% is very sure. z is the buffer that matches that chance: 95% → 1.645, 99% → 2.326, 99.5% → 2.576."
      />
    </>
  )
}
