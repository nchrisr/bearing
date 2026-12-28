// Sample data for the screenshots and browser checks (harness_eval/shots.py). Rendered as static
// markup, so the button shows its resting state only.
import { createElement } from 'react';

import { CartScreen } from '@app/screens/index.js';

const noop = () => {};

export const shots = [{
  name: 'cart-ready-to-order',
  element: createElement(CartScreen, {
    lines: [{ sku: 'MUG', quantity: 2 }, { sku: 'PEN', quantity: 1 }],
    products: [
      { sku: 'MUG', name: 'Mug', priceCents: 1250, stock: 10 },
      { sku: 'PEN', name: 'Pen', priceCents: 199, stock: 100 },
    ],
    totals: { subtotalCents: 2699, discountCents: 0, taxCents: 216, totalCents: 2915 },
    onRemove: noop,
    onApplyCode: noop,
    onCheckout: noop,
  } as never),
}];
