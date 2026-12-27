# Restock from suppliers

**Tier:** 3: who may buy stock is an access decision, and the catalog's stock changes.
**Systems:** sign-in-and-access (teach-me), money-and-numbers (teach-me)
**Why:** stock is reordered by email from a spreadsheet. The shop runs out of things nobody noticed
were low, and deliveries are typed into stock by hand.

## Decisions
### Who may do what
- **Chosen:** admins draft, send and cancel purchase orders. Staff and admins see them and book
  deliveries. Customers see nothing of purchasing.

### Suppliers and prices
- **Chosen:** a supplier has a lead time in whole days. A deactivated supplier gets no new purchase
  orders, drafted or sent; orders already sent to it carry on.
- A supplier's price for a SKU is a unit cost in whole cents and a pack size. Suppliers sell whole
  packs only.
- A purchase order keeps the unit costs of the day it was drafted. A later price change doesn't
  touch it.

### When to restock
- **Chosen:** a SKU can have a rule: a reorder point and a target stock. A SKU is low when its stock
  plus the units already on the way is at or below the reorder point.
- A low SKU gets a suggestion: enough whole packs to reach the target, from the active supplier
  with the lowest unit cost (the price added first wins a tie). Whole packs may take it past the
  target.
- A low SKU that no active supplier sells gets no suggestion. The stock report still shows it low.
- A rule for a SKU the catalog doesn't have is a mistake: suggesting throws.

### Deliveries
- **Chosen:** a delivery can arrive in parts. Each one is booked whole or not at all: a line that
  isn't on the order, or that would take a line past what was ordered, refuses the whole delivery.
- Booked units go into the catalog's stock straight away.
- An order is part-received until every line has fully arrived, then received.

### Cancelling
- **Chosen:** a draft, sent or part-received order can be cancelled. Cancelling stops what hasn't
  arrived. Stock already booked in stays where it is: the goods are on the shelf. A cancelled order
  takes no more deliveries, and its missing units no longer count as on the way.

### Record
- **Chosen:** drafting, sending, cancelling and booking a delivery are each written to an audit
  log, with who and when.

## Changes
- `src/access.ts`: `canManagePurchasing`, `canHandleStock`.
- `src/catalog.ts`: `list`.
- `src/suppliers.ts`, `src/supplier-prices.ts`: suppliers, and what each charges.
- `src/purchase-orders.ts`: purchase orders and their store.
- `src/receiving.ts`: checking and booking a delivery; units on the way.
- `src/restock-rules.ts`: the rules and the suggestions.
- `src/stock-report.ts`: the stock report.
- `src/audit-log.ts`: the record.
- `src/index.ts`: the new exports.

## Testing
A test file for each new module, sharing `test/purchasing-setup.ts`: two suppliers with prices for
the sample catalog.
