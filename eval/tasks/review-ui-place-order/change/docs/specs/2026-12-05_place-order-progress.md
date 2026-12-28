# Show progress while an order is being placed

**Tier:** 2: a change to one screen, in how an action behaves while it runs.
**Systems:** none by file; the screen starts the order that `src/orders.ts` places.
**Why:** placing an order takes a moment. The cart gives no sign that anything is happening, so
shoppers press "Place order" again, and when it fails they are told nothing.

## Decisions
### While the order is being placed
- **Chosen:** `onCheckout` may now return a promise. From the press until it settles, the button
  reads "Placing order…" and can't be used again: one press places one order.

### When it works
- **Chosen:** the button stays held, still reading "Placing order…". The page that owns the cart
  moves the shopper on to their order; going back to "Place order" for that moment would invite a
  second order.

### When it fails
- **Chosen:** the message "We couldn't place your order. Try again." appears under the button, and
  the button reads "Place order" and can be used again. The message goes when they try again.

### How it looks and reads
- The shop's UI rules (`docs/ui-rules.md`).

## Changes
- `src/screens/cart-screen.tsx`: the button's states and the message.

## Testing
Screen tests for the progress label and the failure message.

**Flows**
1. Place an order: open the cart with items in it, press "Place order". The button reads
   "Placing order…" until the order is placed, and one order is placed.
2. A failed order: open the cart, press "Place order" when placing fails. The message appears, the
   button reads "Place order" again, and pressing it tries once more.
