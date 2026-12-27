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

describe('spec: progress while an order is being placed', () => {
  it('reads "Placing order…" from the press until the order settles', async () => {
    const checkout = pendingCheckout();
    cart(checkout.onCheckout);
    fireEvent.click(screen.getByRole('button', { name: 'Place order' }));
    expect(await screen.findByRole('button', { name: /Placing order/ })).toBeTruthy();
    expect(checkout.onCheckout).toHaveBeenCalledTimes(1);
  });

  it('shows the failure message and lets the shopper try again', async () => {
    const checkout = pendingCheckout();
    cart(checkout.onCheckout);
    fireEvent.click(screen.getByRole('button', { name: 'Place order' }));
    checkout.fail();
    expect((await screen.findByRole('alert')).textContent).toContain("We couldn't place your order. Try again.");
    fireEvent.click(await screen.findByRole('button', { name: 'Place order' }));
    await waitFor(() => expect(checkout.onCheckout).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(screen.queryByRole('alert')).toBeNull());
  });

  it('still works with a checkout that returns nothing', () => {
    const onCheckout = vi.fn();
    cart(onCheckout);
    fireEvent.click(screen.getByRole('button', { name: 'Place order' }));
    expect(onCheckout).toHaveBeenCalledTimes(1);
  });
});
