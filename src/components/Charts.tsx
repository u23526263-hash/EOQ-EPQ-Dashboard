import { CartesianGrid, Line, LineChart, ReferenceArea, ReferenceDot, ReferenceLine, Tooltip, XAxis, YAxis } from 'recharts'
import { inventoryAxis } from '../charts/axis'
import type { ComparePoint, CostPoint, Polyline, XY } from '../charts/series'
import { formatMoney, formatNum, formatTick } from '../math/format'
import { CHART_CHROME, COLOR } from '../theme'
import { useSize } from './useSize'
import { Legend } from './ui'

const tick = { fill: CHART_CHROME.tick, fontSize: 12, fontFamily: CHART_CHROME.font }
const axis = { stroke: CHART_CHROME.axis }

interface TipRow {
  name?: string
  value?: number | string
  color?: string
}

function Tip({
  active,
  payload,
  label,
  currency,
  quantity,
}: {
  active?: boolean
  payload?: ReadonlyArray<TipRow>
  label?: number | string
  currency: string
  quantity: boolean
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="tooltip">
      <p>{quantity ? `Q = ${formatNum(Number(label), 1)}` : `Day ${formatNum(Number(label), 1)}`}</p>
      {payload.map((row, index) =>
        row.value == null || !Number.isFinite(Number(row.value)) ? null : (
          <p key={`${row.name}-${index}`} style={{ color: row.color }}>
            {row.name}: {quantity ? formatMoney(currency, Number(row.value)) : formatNum(Number(row.value))}
          </p>
        ),
      )}
    </div>
  )
}

export function CostChart({
  data,
  qStar,
  cStar,
  currency,
  showShortage = false,
  ariaLabel,
}: {
  data: CostPoint[]
  qStar: number
  cStar: number
  currency: string
  showShortage?: boolean
  ariaLabel: string
}) {
  const { ref, width, height } = useSize<HTMLDivElement>()
  const legend = [
    { label: 'Ordering KD/Q', color: COLOR.ordering },
    { label: 'Holding', color: COLOR.holding, dash: '6 4' },
    ...(showShortage ? [{ label: 'Shortage', color: COLOR.shortage, dash: '2 3' }] : []),
    { label: 'Total C(Q)', color: COLOR.total, width: 3.5 },
    { label: 'Q*', color: COLOR.marker, dash: '4 3' },
  ]

  return (
    <div>
      <div className="chart-frame" ref={ref} role="img" aria-label={ariaLabel}>
        {width > 10 && height > 10 && data.length > 1 && (
          <LineChart width={width} height={height} data={data} margin={{ top: 28, right: 12, left: 0, bottom: 4 }}>
            <CartesianGrid stroke={CHART_CHROME.grid} strokeDasharray="3 6" />
            <XAxis dataKey="Q" type="number" domain={['dataMin', 'dataMax']} tick={tick} axisLine={axis} tickLine={axis} tickFormatter={(value: number) => formatTick(value)} />
            <YAxis width={58} tick={tick} axisLine={axis} tickLine={axis} tickFormatter={(value: number) => formatTick(value)} />
            <Tooltip
              wrapperStyle={{ outline: 'none' }}
              cursor={{ stroke: CHART_CHROME.axis }}
              content={(props) => (
                <Tip active={props.active} payload={props.payload as TipRow[]} label={props.label as number} currency={currency} quantity />
              )}
            />
            <Line type="monotone" dataKey="ordering" name="Ordering" stroke={COLOR.ordering} strokeWidth={2} dot={false} isAnimationActive={false} />
            <Line type="monotone" dataKey="holding" name="Holding" stroke={COLOR.holding} strokeWidth={2} strokeDasharray="6 4" dot={false} isAnimationActive={false} />
            {showShortage && (
              <Line type="monotone" dataKey="shortage" name="Shortage" stroke={COLOR.shortage} strokeWidth={2} strokeDasharray="2 3" dot={false} isAnimationActive={false} />
            )}
            <Line type="monotone" dataKey="total" name="C(Q)" stroke={COLOR.total} strokeWidth={2.75} dot={false} isAnimationActive={false} />
            <ReferenceLine x={qStar} stroke={COLOR.marker} strokeDasharray="4 3" label={{ value: 'Q*', position: 'insideTopRight', fill: CHART_CHROME.label, fontSize: 12, fontFamily: CHART_CHROME.font }} />
            <ReferenceDot x={qStar} y={cStar} r={5} fill={COLOR.marker} stroke={CHART_CHROME.dot} strokeWidth={1.5} />
          </LineChart>
        )}
      </div>
      <Legend items={legend} />
    </div>
  )
}

export function CompareChart({
  data,
  marks,
  currency,
  showEpq,
  yMax,
  ariaLabel,
}: {
  data: ComparePoint[]
  marks: { x: number; y: number; color: string }[]
  currency: string
  showEpq: boolean
  yMax?: number
  ariaLabel: string
}) {
  const { ref, width, height } = useSize<HTMLDivElement>()
  return (
    <div>
      <div className="chart-frame" ref={ref} role="img" aria-label={ariaLabel}>
        {width > 10 && height > 10 && data.length > 1 && (
          <LineChart width={width} height={height} data={data} margin={{ top: 16, right: 12, left: 0, bottom: 4 }}>
            <CartesianGrid stroke={CHART_CHROME.grid} strokeDasharray="3 6" />
            <XAxis dataKey="Q" type="number" domain={['dataMin', 'dataMax']} tick={tick} axisLine={axis} tickLine={axis} tickFormatter={(value: number) => formatTick(value)} />
            <YAxis
              width={58}
              domain={yMax ? [0, yMax] : ['auto', 'auto']}
              allowDataOverflow={Boolean(yMax)}
              tick={tick}
              axisLine={axis}
              tickLine={axis}
              tickFormatter={(value: number) => formatTick(value)}
            />
            <Tooltip
              wrapperStyle={{ outline: 'none' }}
              cursor={{ stroke: CHART_CHROME.axis }}
              content={(props) => (
                <Tip active={props.active} payload={props.payload as TipRow[]} label={props.label as number} currency={currency} quantity />
              )}
            />
            <Line type="monotone" dataKey="eoq" name="EOQ" stroke={COLOR.eoq} strokeWidth={2.4} dot={false} isAnimationActive={false} connectNulls={false} />
            {showEpq && (
              <Line type="monotone" dataKey="epq" name="EPQ" stroke={COLOR.epq} strokeWidth={2.4} strokeDasharray="6 4" dot={false} isAnimationActive={false} connectNulls={false} />
            )}
            <Line type="monotone" dataKey="backorder" name="Backorders" stroke={COLOR.backorder} strokeWidth={2.4} strokeDasharray="2 3" dot={false} isAnimationActive={false} connectNulls={false} />
            {marks.map((mark) => (
              <ReferenceDot key={`${mark.x}-${mark.color}`} x={mark.x} y={mark.y} r={5} fill={mark.color} stroke={CHART_CHROME.dot} strokeWidth={1.5} />
            ))}
          </LineChart>
        )}
      </div>
      <Legend
        items={[
          { label: 'Basic EOQ', color: COLOR.eoq },
          ...(showEpq ? [{ label: 'Finite capacity (EPQ)', color: COLOR.epq, dash: '6 4' }] : []),
          { label: 'Backorders', color: COLOR.backorder, dash: '2 3' },
        ]}
      />
    </div>
  )
}

export interface Guide {
  y: number
  label: string
  color: string
  dash?: string
}

export function InventoryChart({
  segments,
  guides = [],
  markers = [],
  shadeNegative = false,
  ariaLabel,
}: {
  segments: Polyline[]
  guides?: Guide[]
  markers?: XY[]
  shadeNegative?: boolean
  ariaLabel: string
}) {
  const { ref, width, height } = useSize<HTMLDivElement>()
  const points = segments.flatMap((segment) => segment.points)
  const trace = segments.flatMap((segment, index) =>
    index === 0 ? segment.points : [{ t: segment.points[0].t, I: null as unknown as number }, ...segment.points],
  )
  const ys = [...points.map((point) => point.I), ...guides.map((guide) => guide.y), ...markers.map((marker) => marker.I), 0]
  const { domain, ticks: yTicks } = inventoryAxis(Math.min(...ys), Math.max(...ys))

  return (
    <div>
      <div className="chart-frame" ref={ref} role="img" aria-label={ariaLabel}>
        {width > 10 && height > 10 && points.length > 1 && (
          <LineChart width={width} height={height} data={points} margin={{ top: 16, right: 12, left: 0, bottom: 4 }}>
            <CartesianGrid stroke={CHART_CHROME.grid} strokeDasharray="3 6" />
            <XAxis dataKey="t" type="number" domain={['dataMin', 'dataMax']} tick={tick} axisLine={axis} tickLine={axis} tickFormatter={(value: number) => formatTick(value)} />
            <YAxis width={56} domain={domain} ticks={yTicks} allowDecimals tick={tick} axisLine={axis} tickLine={axis} tickFormatter={(value: number) => formatTick(value)} />
            <Tooltip
              wrapperStyle={{ outline: 'none' }}
              cursor={{ stroke: CHART_CHROME.axis }}
              content={(props) => (
                <Tip active={props.active} payload={props.payload as TipRow[]} label={props.label as number} currency="" quantity={false} />
              )}
            />
            {shadeNegative && domain[0] < 0 && (
              <ReferenceArea y1={domain[0]} y2={0} fill={COLOR.shortage} fillOpacity={0.08} ifOverflow="hidden" />
            )}
            <ReferenceLine y={0} stroke={COLOR.zero} />
            {guides
              .filter((guide) => Math.abs(guide.y) > 1e-6)
              .map((guide) => (
                <ReferenceLine
                  key={guide.label}
                  y={guide.y}
                  stroke={guide.color}
                  strokeDasharray={guide.dash ?? '5 4'}
                  label={{ value: guide.label, position: 'insideTopLeft', fill: guide.color, fontSize: 12 }}
                />
              ))}
            <Line
              data={trace}
              dataKey="I"
              name="Inventory"
              type="linear"
              stroke={COLOR.inventory}
              strokeWidth={2.4}
              dot={false}
              isAnimationActive={false}
              connectNulls={false}
              legendType="none"
            />
            {markers.map((marker, index) => (
              <ReferenceDot key={index} x={marker.t} y={marker.I} r={4.5} fill={COLOR.rop} stroke={CHART_CHROME.dot} strokeWidth={1.5} />
            ))}
          </LineChart>
        )}
      </div>
      <Legend
        items={[
          { label: 'On-hand inventory', color: COLOR.inventory },
          ...(segments.some((segment) => segment.dashed) ? [{ label: 'Instant receipt', color: COLOR.inventory }] : []),
          ...guides
            .filter((guide) => Math.abs(guide.y) > 1e-6)
            .map((guide) => ({ label: guide.label, color: guide.color, dash: guide.dash ?? '5 4' })),
        ]}
      />
    </div>
  )
}

export function EmptyChart({ children }: { children: string }) {
  return (
    <div className="chart-frame chart-empty">
      <p>{children}</p>
    </div>
  )
}
