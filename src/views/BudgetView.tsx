import { useMemo } from 'react'
import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from 'recharts'
import { FormulaPanel, ModelIntro } from '../components/FormulaPanel'
import { NumberField } from '../components/NumberField'
import { Banner, ChartCard, Kpi, KpiGrid, Worked, Workspace } from '../components/ui'
import { useSize } from '../components/useSize'
import { multiItemBudget } from '../math/budget'
import { formatMoney, formatNum, formatTick } from '../math/format'
import { createItem, type ItemInput, type ModelState } from '../state/defaults'
import { CHART_CHROME, COLOR } from '../theme'

function itemLabel(name: string, index: number): string {
  return name.trim() || `Item ${index + 1}`
}

function uniqueLabels(names: string[]): string[] {
  const counts = new Map<string, number>()
  const seen = new Map<string, number>()
  for (const name of names) counts.set(name, (counts.get(name) ?? 0) + 1)
  return names.map((name) => {
    if ((counts.get(name) ?? 0) < 2) return name
    const n = (seen.get(name) ?? 0) + 1
    seen.set(name, n)
    return `${name} (${n})`
  })
}

const tick = { fill: CHART_CHROME.tick, fontSize: 12, fontFamily: CHART_CHROME.font }
const axis = { stroke: CHART_CHROME.axis }

export function BudgetView({ state, patch }: { state: ModelState; patch: (partial: Partial<ModelState>) => void }) {
  const result = useMemo(
    () => multiItemBudget(state.K, state.i, state.B, state.items),
    [state.K, state.i, state.B, state.items],
  )

  const chartData = useMemo(() => {
    if (!result.ok) return []
    const labels = uniqueLabels(result.items.map((row, index) => itemLabel(row.name, index)))
    return result.items.map((item, index) => ({
      id: state.items[index]?.id ?? `row-${index}`,
      name: labels[index],
      budget: item.Q,
      free: item.QUnconstrained,
    }))
  }, [result, state.items])

  function updateItem(index: number, partial: Partial<ItemInput>) {
    patch({ items: state.items.map((item, i) => (i === index ? { ...item, ...partial } : item)) })
  }

  function addItem() {
    if (state.items.length >= 8) return
    patch({ items: [...state.items, createItem({ name: `Item ${state.items.length + 1}`, D: 500, c: 10 })] })
  }

  function removeItem(index: number) {
    if (state.items.length <= 1) return
    patch({ items: state.items.filter((_, i) => i !== index) })
  }

  const sumSq = result.ok ? result.sumSqrt ** 2 : NaN
  const term = result.ok ? (state.K / (2 * state.B * state.B)) * sumSq : NaN
  const lines = result.ok
    ? [
        `Σ √(D_j c_j) = ${result.items.map((item) => `√(${formatNum(item.D)} × ${formatNum(item.c)})`).join(' + ')} = ${formatNum(result.sumSqrt)}`,
        `λ raw = (K / (2B²)) (Σ)² − i = ${formatNum(term, 4)} − ${formatNum(state.i, 2)} = ${formatNum(result.lambdaRaw, 4)}`,
        result.binding
          ? `The unconstrained stock value is ${formatMoney(state.currency, result.unconstrainedValue)}, above B, so the constraint binds and λ = ${formatNum(result.lambda, 4)}.`
          : `λ raw is negative, so the constraint does not bind and λ = 0.`,
        ...result.items.map(
          (item) =>
            `${item.name}: Q* = √(2 × ${formatNum(state.K)} × ${formatNum(item.D)} / (${formatNum(item.c)} × ${formatNum(state.i + result.lambda, 4)})) = ${formatNum(item.Q)}`,
        ),
        `Average inventory value = ${formatMoney(state.currency, result.totalValue)}. Budget B = ${formatMoney(state.currency, result.budget)}.`,
        result.binding
          ? 'While the budget binds, changing K changes λ and the annual cost, and the order quantities stay pinned by B.'
          : `Annual cost = ${formatMoney(state.currency, result.totalCost)}.`,
      ]
    : []

  const fill = result.ok ? Math.min(100, (result.totalValue / result.budget) * 100) : 0
  const { ref, width, height } = useSize<HTMLDivElement>()

  return (
    <>
      <ModelIntro title="Multi-item EOQ under a budget">
        One cost to place an order, a yearly rate for holding stock, and a limit on what that stock may be worth. The tool shrinks every lot until the stock fits the budget.
      </ModelIntro>
      <Workspace
        kpis={
          <KpiGrid>
            <Kpi testId="kpi-q" accent label="Shadow price" symbol="λ" value={formatNum(result.lambda, 4)} detail={result.binding ? 'Budget binds' : 'Budget has slack'} />
            <Kpi label="Inventory value" value={formatMoney(state.currency, result.totalValue)} detail={result.ok ? `of ${formatMoney(state.currency, result.budget)}` : undefined} />
            <Kpi label="Annual cost" value={formatMoney(state.currency, result.totalCost)} unit="per year" />
            <Kpi
              label="Cost without the budget"
              value={formatMoney(state.currency, result.unconstrainedCost)}
              detail={result.ok ? `Stock value ${formatMoney(state.currency, result.unconstrainedValue)}` : undefined}
            />
          </KpiGrid>
        }
        controls={
          <>
            {result.message && <Banner>{result.message}</Banner>}
            <p className="basis-note">
              The stock you usually hold is worth half of each order times its unit cost, added up. That value has to stay inside the budget. The ordering cost is the same as on the other tabs.
            </p>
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
              hint="Cost each time you place an order: delivery, admin. Shared with the other tabs. While the budget is tight, this changes the extra charge and the yearly cost. The order sizes stay put."
            />
            <NumberField
              id="field-i"
              label="Carrying rate"
              symbol="i"
              unit="per year"
              value={state.i}
              min={0.05}
              max={0.5}
              step={0.01}
              onChange={(i) => patch({ i })}
              hint={`${formatNum(state.i * 100, 1)}% of the item's price, per year, just to hold it. Holding cost of item j is that rate times its unit cost.`}
            />
            <NumberField
              id="field-B"
              label="Inventory budget"
              symbol="B"
              unit={`${state.currency} of average stock`}
              value={state.B}
              min={100}
              max={2000}
              step={10}
              onChange={(B) => patch({ B })}
            />
            <FormulaPanel
              formulas={[
                { tex: String.raw`Q_{j}^{*}=\sqrt{\dfrac{2KD_{j}}{c_{j}(i+\lambda)}}` },
                {
                  tex: String.raw`\lambda=\dfrac{K}{2B^{2}}\left(\sum_{j}\sqrt{D_{j}c_{j}}\right)^{2}-i`,
                  caption: 'If this λ is negative, the budget is already large enough and λ is set to 0.',
                },
              ]}
              extra={[
                'Every item shares the ordering cost K. There is no K_j.',
                'The budget limits average inventory value, not the peak receipt.',
                'Each item otherwise follows the basic EOQ: deterministic demand, instantaneous replenishment, no shortages.',
              ]}
            />
          </>
        }
      >
        <section className="panel chart-card">
          <div className="chart-head">
            <h3>Items</h3>
            <p>Edit demand and unit cost. Q* on the right is the budget-aware lot.</p>
          </div>
          {state.items.map((item, index) => {
            const row = result.ok ? result.items[index] : undefined
            return (
              <article className="item-card" key={item.id}>
                <div className="item-head">
                  <input
                    aria-label={`Name of item ${index + 1}`}
                    value={item.name}
                    maxLength={40}
                    onChange={(event) => updateItem(index, { name: event.target.value.replace(/[;~]/g, '') })}
                  />
                  <button type="button" className="ghost" onClick={() => removeItem(index)} disabled={state.items.length <= 1}>
                    Remove
                  </button>
                </div>
                <NumberField
                  id={`field-item-${item.id}-D`}
                  label="Annual demand"
                  symbol="D_j"
                  unit="units / year"
                  value={item.D}
                  min={50}
                  max={4000}
                  step={1}
                  onChange={(D) => updateItem(index, { D })}
                />
                <NumberField
                  id={`field-item-${item.id}-c`}
                  label="Unit cost"
                  symbol="c_j"
                  unit={`${state.currency} / unit`}
                  value={item.c}
                  min={1}
                  max={80}
                  step={0.1}
                  onChange={(c) => updateItem(index, { c })}
                />
                {row && (
                  <p className="item-q">
                    Q* = {formatNum(row.Q)} units · average value {formatMoney(state.currency, row.inventoryValue)} · cost{' '}
                    {formatMoney(state.currency, row.totalCost)} / year
                  </p>
                )}
              </article>
            )
          })}
          <button type="button" className="preset" onClick={addItem} disabled={state.items.length >= 8}>
            Add item
          </button>
        </section>

        {result.ok && (
          <section className="panel chart-card">
            <div className="chart-head">
              <h3>Budget</h3>
              <p>
                {result.binding
                  ? `Average inventory value ${formatMoney(state.currency, result.totalValue)} meets the budget ${formatMoney(state.currency, result.budget)}.`
                  : `The plan uses ${formatMoney(state.currency, result.totalValue)} of the ${formatMoney(state.currency, result.budget)} budget, so λ = 0.`}
              </p>
            </div>
            <div
              className="meter"
              role="meter"
              aria-valuemin={0}
              aria-valuemax={result.budget}
              aria-valuenow={Math.min(result.totalValue, result.budget)}
              aria-label="Average inventory value against the budget"
            >
              <span className="meter-fill" style={{ width: `${fill}%` }} />
            </div>
            <p className="hint meter-label">
              Without the budget these items would hold {formatMoney(state.currency, result.unconstrainedValue)} of stock.
            </p>
          </section>
        )}

        <ChartCard
          title="Order quantities"
          description="Green bars are the lots under the budget. Gold bars are the lots if the budget were ignored."
          summary={
            result.ok
              ? result.items.map((item) => `${item.name} orders ${formatNum(item.Q)} instead of ${formatNum(item.QUnconstrained)}`).join('. ')
              : undefined
          }
        >
          {result.ok ? (
            <div>
              <div className="chart-frame" ref={ref} role="img" aria-label="Constrained and unconstrained order quantities by item">
                {width > 10 && height > 10 && (
                  <BarChart
                    width={width}
                    height={height}
                    data={chartData}
                    margin={{ top: 12, right: 12, left: 0, bottom: 4 }}
                  >
                    <CartesianGrid stroke={CHART_CHROME.grid} strokeDasharray="3 6" />
                    <XAxis dataKey="name" tick={tick} axisLine={axis} tickLine={axis} />
                    <YAxis width={52} tick={tick} axisLine={axis} tickLine={axis} tickFormatter={(value: number) => formatTick(value)} />
                    <Tooltip
                      wrapperStyle={{ outline: 'none' }}
                      contentStyle={{ background: CHART_CHROME.tip, border: '1px solid rgba(255,255,255,0.45)', borderRadius: 0 }}
                      labelStyle={{ color: '#ffffff' }}
                      itemStyle={{ color: '#d5dbe3' }}
                      cursor={{ fill: 'rgba(255,255,255,0.04)' }}
                      formatter={(value: number, name: string) => [formatNum(value), name === 'budget' ? 'With the budget' : 'Without the budget']}
                    />
                    <Bar dataKey="budget" name="With the budget" fill={COLOR.marker} isAnimationActive={false} />
                    <Bar dataKey="free" name="Without the budget" fill={COLOR.free} isAnimationActive={false} />
                  </BarChart>
                )}
              </div>
            </div>
          ) : (
            <div className="chart-empty">
              <p>Fix the items to compare the lots.</p>
            </div>
          )}
        </ChartCard>

        {result.ok && (
          <div className="table-wrap panel">
            <table className="data" aria-label="Budget-aware order quantities">
              <thead>
                <tr>
                  <th>Item</th>
                  <th className="num">Q*</th>
                  <th className="num">Unconstrained Q</th>
                  <th className="num">Avg inventory</th>
                  <th className="num">Value</th>
                  <th className="num">Annual cost</th>
                </tr>
              </thead>
              <tbody>
                {result.items.map((item, index) => (
                  <tr key={state.items[index]?.id ?? index}>
                    <th scope="row">{item.name}</th>
                    <td className="num">{formatNum(item.Q)}</td>
                    <td className="num">{formatNum(item.QUnconstrained)}</td>
                    <td className="num">{formatNum(item.averageInventory)}</td>
                    <td className="num">{formatMoney(state.currency, item.inventoryValue)}</td>
                    <td className="num">{formatMoney(state.currency, item.totalCost)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <Worked lines={lines} />
      </Workspace>
    </>
  )
}
