import { useState, type ReactNode } from 'react'
import { tidy } from '../math/format'

interface NumberFieldProps {
  id: string
  label: string
  symbol?: ReactNode
  unit?: string
  hint?: string
  value: number
  min: number
  max: number
  step: number
  onChange: (value: number) => void
  disabled?: boolean
}

function full(value: number): string {
  if (!Number.isFinite(value)) return ''
  return String(Number(value.toFixed(8)))
}

export function NumberField({
  id,
  label,
  symbol,
  unit,
  hint,
  value,
  min,
  max,
  step,
  onChange,
  disabled = false,
}: NumberFieldProps) {
  const [draft, setDraft] = useState<string | null>(null)
  const shown = draft ?? tidy(value)
  const finite = Number.isFinite(value)
  const sliderMin = Math.min(min, finite ? value : min)
  const sliderMax = Math.max(max, finite ? value : max)
  const sliderValue = finite ? Math.min(Math.max(value, sliderMin), sliderMax) : sliderMin

  return (
    <div className="field">
      <div className="field-top">
        <label htmlFor={id}>
          {label} {symbol && <span className="sym-wrap">{symbol}</span>}
        </label>
        {unit && <span className="unit">{unit}</span>}
      </div>
      <div className="field-controls">
        <input
          type="range"
          min={sliderMin}
          max={sliderMax}
          step="any"
          value={sliderValue}
          disabled={disabled}
          aria-label={`${label} slider`}
          onChange={(event) => onChange(Number(event.target.value))}
        />
        <input
          id={id}
          type="number"
          inputMode="decimal"
          step={step}
          disabled={disabled}
          value={shown}
          autoComplete="off"
          onFocus={() => setDraft(full(value))}
          onChange={(event) => {
            setDraft(event.target.value)
            const next = Number(event.target.value)
            if (event.target.value.trim() !== '' && Number.isFinite(next)) onChange(next)
          }}
          onBlur={() => setDraft(null)}
          onWheel={(event) => event.currentTarget.blur()}
        />
      </div>
      {hint && <p className="hint">{hint}</p>}
    </div>
  )
}
