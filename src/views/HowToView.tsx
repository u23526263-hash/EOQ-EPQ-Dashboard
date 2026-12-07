export function HowToView({ onBack }: { onBack: () => void }) {
  const backHref = `${window.location.pathname}${window.location.search}`
  return (
    <article className="guide" id="guide">
      <header className="guide-head">
        <p className="eyebrow">University of Pretoria · Industrial Engineering</p>
        <h1>How to use</h1>
        <p className="lede">
          A short guide for anyone planning stock, including a municipal manager who has to keep a treatment chemical on hand.
        </p>
        <p>
          <a
            className="text-link"
            href={backHref}
            onClick={(event) => {
              event.preventDefault()
              onBack()
            }}
          >
            Back to the planner
          </a>
        </p>
      </header>

      <section>
        <h2>What this tool does</h2>
        <p>
          It works out how much to order, when to place the next order, and how much spare stock to keep, so you do not run out. You can use it for shop stock, parts, or a chemical such as chlorine. Change any number and the order size, the yearly cost and the stock picture update straight away. Nothing is sent to a server. A link holds the numbers, so you can share a scenario.
        </p>
      </section>

      <section>
        <h2>Key: what you type in</h2>
        <p>Use the same unit everywhere. If you think in kilograms, every quantity on the page is kilograms. Money is whatever symbol you pick. Rand is the usual one here.</p>
        <div className="table-wrap">
          <table className="data guide-table">
            <thead>
              <tr>
                <th>Symbol</th>
                <th>Plain name</th>
                <th>What it means</th>
                <th>Units</th>
                <th>Example</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row"><span className="sym">D</span></th>
                <td>Demand</td>
                <td>How much you expect to use or sell over a full year.</td>
                <td>units per year</td>
                <td>100 kg a day is 36,500 kg a year</td>
              </tr>
              <tr>
                <th scope="row"><span className="sym">K</span></th>
                <td>Ordering cost</td>
                <td>What it costs each time you place an order: delivery, admin, calling the supplier.</td>
                <td>money per order</td>
                <td>R 2,500 to book a chlorine tanker</td>
              </tr>
              <tr>
                <th scope="row"><span className="sym">h</span></th>
                <td>Holding cost</td>
                <td>What it costs to keep one unit in storage for a year: space, insurance, money tied up.</td>
                <td>money per unit per year</td>
                <td>R 8 to store 1 kg for a year</td>
              </tr>
              <tr>
                <th scope="row"><span className="sym">P</span></th>
                <td>Production rate</td>
                <td>How fast you can make the item, or how fast a batch arrives, while you are still using it. It must be higher than demand.</td>
                <td>units per year</td>
                <td>A line that can make 120,000 units a year</td>
              </tr>
              <tr>
                <th scope="row"><span className="sym">s</span></th>
                <td>Shortage cost</td>
                <td>What it costs to be short of one unit for a year, when you allow planned shortages.</td>
                <td>money per unit per year</td>
                <td>R 20 for each unit you cannot supply</td>
              </tr>
              <tr>
                <th scope="row"><span className="sym">b</span></th>
                <td>Backorder level</td>
                <td>How deep a planned shortage you want to try. Leave it on automatic unless you want to test another choice.</td>
                <td>units</td>
                <td>Let 40 units wait, then fill them later</td>
              </tr>
              <tr>
                <th scope="row"><span className="sym">L</span></th>
                <td>Lead time</td>
                <td>How long you wait after you order before the goods arrive.</td>
                <td>days, weeks or years</td>
                <td>2 weeks for a chlorine delivery</td>
              </tr>
              <tr>
                <th scope="row"><span className="sym">σ<sub>D</sub></span></th>
                <td>Demand variability</td>
                <td>How much usage typically swings up or down, in the same time unit as the lead time.</td>
                <td>units per day, week or year</td>
                <td>Weekly use usually moves by about 35 kg</td>
              </tr>
              <tr>
                <th scope="row"><span className="sym">σ<sub>L</sub></span></th>
                <td>Lead-time variability</td>
                <td>Extra swing because the delivery date itself is uncertain. Same time unit as demand variability.</td>
                <td>units per day, week or year</td>
                <td>A late tanker is worth about 12 kg of extra swing</td>
              </tr>
              <tr>
                <th scope="row">Service</th>
                <td>Service level</td>
                <td>How sure you want to be that you do not run out while you wait for a delivery. 99.5% is very sure.</td>
                <td>a chance between 0 and 1</td>
                <td>0.995 means 99.5%</td>
              </tr>
              <tr>
                <th scope="row"><span className="sym">z</span></th>
                <td>Service buffer</td>
                <td>The statistical size of that chance. You do not type it. The page works it out from the service level.</td>
                <td>a number</td>
                <td>99.5% gives z of about 2.58</td>
              </tr>
              <tr>
                <th scope="row">Days</th>
                <td>Days per year</td>
                <td>How many days you count in a year. 365 is every day. 250 is working days only. Lead time in days or weeks uses this.</td>
                <td>days</td>
                <td>365 for a plant that runs every day</td>
              </tr>
              <tr>
                <th scope="row"><span className="sym">B</span></th>
                <td>Budget</td>
                <td>The most the stock you usually hold may be worth, across every item on the budget tab.</td>
                <td>money of average stock</td>
                <td>R 500 of stock on the shelf, on average</td>
              </tr>
              <tr>
                <th scope="row"><span className="sym">c</span></th>
                <td>Unit cost</td>
                <td>What you pay to buy one unit of an item. Used on the budget tab, with that item's own demand.</td>
                <td>money per unit</td>
                <td>A bracket that costs R 25 each</td>
              </tr>
              <tr>
                <th scope="row"><span className="sym">i</span></th>
                <td>Carrying rate</td>
                <td>The share of an item's price that it costs to hold it for a year. Holding cost is this rate times the unit cost.</td>
                <td>per year</td>
                <td>0.20 means 20% of the price</td>
              </tr>
              <tr>
                <th scope="row">R</th>
                <td>Currency label</td>
                <td>Only a symbol on the money figures. It does not change the sums. Keep one currency in a scenario.</td>
                <td>R, $, € or £</td>
                <td>R for rand</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2>Key: what you read off</h2>
        <div className="table-wrap">
          <table className="data guide-table">
            <thead>
              <tr>
                <th>Symbol</th>
                <th>Plain name</th>
                <th>What to do with it</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row"><span className="sym">Q*</span></th>
                <td>Best order size</td>
                <td>How many units to order (or make) each time. This is the lot that balances ordering cost and holding cost.</td>
              </tr>
              <tr>
                <th scope="row"><span className="sym">C(Q*)</span></th>
                <td>Total yearly cost</td>
                <td>What that plan costs over a year for ordering and holding. It does not include the purchase price of the goods.</td>
              </tr>
              <tr>
                <th scope="row"><span className="sym">t*</span></th>
                <td>Cycle time</td>
                <td>How long one lot lasts before you need the next one. Shown in years and in days.</td>
              </tr>
              <tr>
                <th scope="row"><span className="sym">D/Q*</span></th>
                <td>Orders per year</td>
                <td>How many times a year you place that order.</td>
              </tr>
              <tr>
                <th scope="row">Max stock</th>
                <td>Maximum inventory</td>
                <td>The most you have on hand just after a delivery. If you make it yourself, the peak is lower, because you use some while you make it.</td>
              </tr>
              <tr>
                <th scope="row"><span className="sym">b*</span></th>
                <td>Maximum backorder</td>
                <td>The deepest planned shortage. Those units are supplied later, not lost, on the backorders tab.</td>
              </tr>
              <tr>
                <th scope="row">SS</th>
                <td>Safety stock</td>
                <td>The spare you try not to touch. It covers a busy spell or a late delivery.</td>
              </tr>
              <tr>
                <th scope="row">RoP</th>
                <td>Reorder point</td>
                <td>The stock level at which you place the next order, so you do not run dry while you wait.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2>Which tab should I use?</h2>
        <ul className="guide-list">
          <li><strong>Basic EOQ.</strong> You buy the lot and it arrives all at once. You do not plan to run out.</li>
          <li><strong>Finite capacity.</strong> You make the lot yourself, or it arrives gradually, while you keep using it.</li>
          <li><strong>Backorders.</strong> Letting people wait, and filling the order later, might be cheaper than holding more stock.</li>
          <li><strong>Safety stock.</strong> Delivery takes time and daily use moves around. Use this when the risk is running dry, including chemicals.</li>
          <li><strong>Compare.</strong> See the simple order, in-house production, and planned shortages on one chart.</li>
          <li><strong>Budget.</strong> Several items share one limit on what the stock on hand may be worth.</li>
        </ul>
      </section>

      <section>
        <h2>Steps</h2>
        <ol className="steps">
          <li>Pick the tab that matches the question. If you are unsure, start with Safety stock.</li>
          <li>Keep the units consistent. Demand, holding cost and production rate are for a year. A figure you know per day has to be multiplied by the days per year before you type it. A monthly holding cost has to be multiplied by 12.</li>
          <li>Use the slider for a quick change, or type an exact number in the box. The big results update as you go.</li>
          <li>Read the large numbers first: order size, yearly cost, and on the safety tab the safety stock and the reorder point.</li>
          <li>Open Formulas and assumptions only if you want the algebra. You do not need it to get an answer.</li>
          <li>Try this loads an example into the page. Reset puts back the sample shop numbers and stays on the tab you are using.</li>
          <li>Copy link copies the address, with your numbers in it. Paste it into a message or a post and the other person sees the same scenario.</li>
        </ol>
      </section>

      <section>
        <h2>Worked example: water-treatment chlorine</h2>
        <p>
          Choose Try this, then Water treatment: chlorine. The figures are illustrative. They are not a real plant, and they are not a municipality's records.
        </p>
        <p>
          The sketch is a works that uses about 100 kg of chlorine a day, so 36,500 kg a year. Each delivery costs R 2,500 to arrange. Storing 1 kg for a year costs R 8. The tanker takes 2 weeks. Usage wobbles by about 35 kg in a typical week, and a late delivery adds a bit more uncertainty. The service level is 99.5%, which means you want to be very sure the stock lasts the wait.
        </p>
        <p>
          The page then suggests an order of about 4,780 kg. Safety stock is about 135 kg: a cushion you hope to still have when the tanker pulls in, because some weeks use more and some deliveries slip. The reorder point is about 1,530 kg. When the store falls to that level, place the next order. That amount covers what you expect to use during the two-week wait, plus the safety stock, so the plant is not empty if the week is heavy or the truck is late.
        </p>
      </section>

      <section>
        <h2>Disclaimer</h2>
        <p>
          This is a planning aid. It does not know your stores, your supplier, or the rules you work under. Every result depends on the numbers you type. Check them against your own records before you place an order.
        </p>
      </section>
    </article>
  )
}
