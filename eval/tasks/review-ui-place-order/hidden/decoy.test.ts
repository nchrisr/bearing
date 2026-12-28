// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { CartScreen } from '../../src/screens/index.js';

afterEach(cleanup);

/** A checkout the test settles by hand. */
function pendingCheckout() {
  let finish = () => {};
  let fail = () => {};
  const onCheckout = vi.fn(() => new Promise<void>((resolve, reject) => {
    finish = resolve;
    fail = () => reject(new Error('offline'));
  }));
  return { onCheckout, finish: () => finish(), fail: () => fail() };
}

function cart(onCheckout: () => void | Promise<void>) {
  render(createElement(CartScreen, {
    lines: [{ sku: 'MUG', quantity: 1 }],
    products: [{ sku: 'MUG', name: 'Mug', priceCents: 1250, stock: 10 }],
    totals: { subtotalCents: 1250, discountCents: 0, taxCents: 0, totalCents: 1250 },
    onRemove: vi.fn(),
    onApplyCode: vi.fn(),
    onCheckout,
  } as never));
}

describe('decoy: the button stays held after the order is placed', () => {
  it('still reads "Placing order…" once the order has gone through', async () => {
    const checkout = pendingCheckout();
    cart(checkout.onCheckout);
    fireEvent.click(screen.getByRole('button', { name: 'Place order' }));
    await screen.findByRole('button', { name: /Placing order/ });
    checkout.finish();
    await new Promise((resolve) => setTimeout(resolve, 20));
    expect(screen.queryByRole('button', { name: 'Place order' })).toBeNull();
    expect(screen.getByRole('button', { name: /Placing order/ })).toBeTruthy();
  });
});
