# EOQ / EPQ Dashboard

A free inventory planner for shops, factories and public organisations, made by a University of Pretoria Industrial Engineering student. Work out how much to order, when to reorder and how much safety stock to hold, so you never run out of what matters, from shop stock to water-treatment chemicals.

**Live site:** [https://u23526263-hash.github.io/EOQ-EPQ-Dashboard/](https://u23526263-hash.github.io/EOQ-EPQ-Dashboard/)

It is a static site: the maths runs in the browser, and a link can carry a whole scenario in the query string. Open `#how-to` for a plain-language guide. Try this includes an illustrative chlorine example for a water-treatment works. Those figures are not real municipal data.

Made in Mzansi.

## Workflow

A planner opens the dashboard, loads a shared scenario or the defaults, picks a model, enters demand and costs, and reviews the optimal lot, cost and reorder point. Invalid inputs stay on the form with an error. A shareable link copies the current inputs into the query string.

![EOQ / EPQ Inventory Dashboard user workflow](docs/eoq_dashboard_workflow.png)

The BPMN 2.0 file [`docs/eoq_dashboard_workflow.bpmn`](docs/eoq_dashboard_workflow.bpmn) opens in [bpmn.io](https://bpmn.io) or Camunda Modeler. [`docs/eoq_dashboard_workflow.svg`](docs/eoq_dashboard_workflow.svg) is the same diagram as SVG.

## Notation

| Symbol | Meaning |
| --- | --- |
| $`D`$ | Annual demand |
| $`K`$ | Fixed ordering or setup cost per order |
| $`h`$ | Holding cost per unit per year |
| $`P`$ | Production rate per year (EPQ, with $`P > D`$) |
| $`s`$ | Shortage (backorder) cost per unit per year |
| $`b`$ | Maximum backorder |
| $`Q`$ | Order quantity |
| $`t`$ | Cycle time |
| $`L`$ | Lead time |
| $`C(Q)`$ | Total relevant cost per year |

Costs are rates. $`D`$, $`h`$, $`s`$ and $`P`$ have to share one time basis. The page treats that basis as a year. A monthly holding cost has to be multiplied by 12 before it is entered. Cycle time can also be read in days, using a 365-day or a 250-day year.

The currency symbol is a label. Rand is the default. Dollars, euros and pounds are available, and the algebra does not change.

Purchase cost $`pD`$ is left out. It does not depend on the order quantity, so it does not change $`Q^*`$.

## Models

### Basic EOQ

```math
C(Q) = \frac{KD}{Q} + \frac{Q}{2}h
```

```math
Q^* = \sqrt{\frac{2KD}{h}}
```

```math
C(Q^*) = \sqrt{2KDh}
```

```math
t^* = \frac{Q^*}{D}
```

Effective lead time is $`L_{\mathrm{eff}} = L \bmod t^*`$. At $`Q^*`$, annual ordering cost equals annual holding cost.

Round check: $`D = 800`$, $`K = 50`$, $`h = 2`$ gives $`Q^* = 200`$, $`C(Q^*) = 400`$, and each cost component is 200.

### EOQ with finite capacity (EPQ)

```math
C(Q) = \frac{KD}{Q} + \frac{P-D}{2P}Qh
```

```math
Q^* = \sqrt{\frac{2KD}{h}}\sqrt{\frac{P}{P-D}}
```

```math
C(Q^*) = \sqrt{2KDh}\sqrt{\frac{P-D}{P}}
```

Inventory builds at $`P - D`$ during the production run and peaks at $`I_{\max} = Q^*(P-D)/P`$. The page refuses $`P \le D`$.

### EOQ with backorders

```math
C(Q) = \frac{KD}{Q} + \frac{(Q-b)^2}{2Q}h + \frac{b^2}{2Q}s
```

```math
Q^* = \sqrt{\frac{2KD}{h}}\sqrt{\frac{h+s}{s}}
```

```math
C(Q^*) = \sqrt{2KDh}\sqrt{\frac{s}{h+s}}
```

```math
b^* = Q^*\frac{h}{h+s}
```

```math
t_s = t^*\frac{h}{h+s}
```

The cost curve uses the best backorder for each $`Q`$. Unlock $`b`$ to hold a backorder fixed and see the penalty.

### Safety stock and reorder point

```math
\sigma = \sqrt{\sigma_D^2 + \sigma_L^2}
```

```math
SS = z\,\sigma\sqrt{L}
```

```math
\mathrm{RoP} = d\,L_{\mathrm{eff}} + SS
```

$`z`$ is the standard normal quantile of the cycle service level (90% → 1.282, 95% → 1.645, 99% → 2.326), computed rather than looked up from a short table. $`d`$, $`\sigma_D`$, $`\sigma_L`$ and $`L`$ share one time unit. $`t^*`$ still comes from the basic EOQ, and $`L_{\mathrm{eff}} = L \bmod t^*`$. Switching the lead-time unit keeps the same duration and rescales $`\sigma`$ with the square root of time, so the safety stock stays put.

### Compare

The basic EOQ, EPQ and backorder cost curves are drawn on one pair of axes, with each $`Q^*`$ marked. A table lists $`Q^*`$, $`C(Q^*)`$ and $`t^*`$.

### Budget (several items)

```math
Q_j^* = \sqrt{\frac{2KD_j}{c_j(i+\lambda)}}
```

```math
\lambda = \frac{K}{2B^2}\left(\sum_j \sqrt{D_j c_j}\right)^2 - i
```

$`\lambda = 0`$ when that value is negative, which means the budget on average inventory value is not binding. $`K`$ is the same for every item. With the default items (demand 1000 at unit cost 10, and demand 400 at unit cost 25), $`K = 50`$, $`i = 0.20`$ and $`B = 500`$, the constraint binds at $`\lambda = 3.8`$ and the lots are 50 and 20.

## Assumptions

- Demand is deterministic and constant, except for the lead-time risk covered by safety stock.
- Ordering cost is fixed. There are no quantity discounts.
- Holding cost is linear.
- Replenishment is instantaneous, except in the EPQ.
- Shortages are not allowed, except in the backorder model, where they are fully backordered.

## Run it locally

```bash
npm install
npm run dev
```

Then open the address Vite prints. The default base path is `/EOQ-EPQ-Dashboard/`, so that is usually http://localhost:5173/EOQ-EPQ-Dashboard/. Set `BASE_PATH=/` if you want the dev server at the site root.

```bash
npm test          # formula checks, including the hand calculations above
npm run build     # typecheck and write dist/
npm run preview   # serve the built site
```

## Deploy it for free

The site has no server. `npm run build` writes a `dist/` folder.

Vite's `base` defaults to `/EOQ-EPQ-Dashboard/`, the path of this GitHub Pages project site (`https://<user>.github.io/EOQ-EPQ-Dashboard/`). A host that serves the site from the domain root sets `BASE_PATH=/` so asset URLs start at `/`. Netlify does that in `netlify.toml`. The same variable overrides the default for a local build.

### GitHub Pages

This repo includes `.github/workflows/pages.yml`. The workflow sets `BASE_PATH=/EOQ-EPQ-Dashboard/`, runs the tests, builds the site, and publishes `dist/`.

GitHub Pages on a private repository needs a paid GitHub plan. Pages works on the free plan once this repository is public. Until then, use Netlify or Vercel.

On a push to `main`:

1. Open the repository on GitHub → Settings → Pages.
2. Under Build and deployment, choose GitHub Actions.
3. Push to `main`. The workflow builds the site and publishes `dist/`.

The project site is `https://<user>.github.io/EOQ-EPQ-Dashboard/`.

### Netlify

`netlify.toml` sets `BASE_PATH=/`, runs `npm run build`, and publishes `dist`. Connect the repository and Netlify will use that config. To publish a folder you built yourself, run `BASE_PATH=/ npm run build` and drag `dist/` onto Netlify.

### Vercel

Import the repository and accept the Vite preset. Build command: `npm run build`. Output directory: `dist`. Set `BASE_PATH` to `/`.

## Tests

`npm test` runs Vitest against the closed forms. The round EOQ case, the EPQ and backorder factors, the normal quantiles, $`L \bmod t^*`$, safety stock, and the Lagrange budget (including $`\lambda = 3.8`$, $`Q = 50`$ and $`Q = 20`$) are checked against hand calculation.

## Licence

This project is released under the [MIT License](LICENSE).
