import katex from 'katex'
import { memo, useMemo } from 'react'

export const Tex = memo(function Tex({ expr, display = false }: { expr: string; display?: boolean }) {
  const html = useMemo(
    () => katex.renderToString(expr, { displayMode: display, throwOnError: false, output: 'html' }),
    [expr, display],
  )
  if (display) return <div className="formula" dangerouslySetInnerHTML={{ __html: html }} />
  return <span className="tex" dangerouslySetInnerHTML={{ __html: html }} />
})
