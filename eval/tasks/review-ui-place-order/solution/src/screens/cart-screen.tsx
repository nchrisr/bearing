import { useId, useState } from 'react';

import { Button } from '../components/ui/button.js';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card.js';
import { Input } from '../components/ui/input.js';
import { Label } from '../components/ui/label.js';
import { type CartLine, type CartTotals } from '../cart.js';
import { type Product } from '../catalog.js';
import { formatCents } from '../money.js';

export interface CartScreenProps {
  lines: CartLine[];
  products: Product[];
  totals: CartTotals;
  onRemove: (sku: string) => void;
  onApplyCode: (code: string) => void;
  /** May return a promise that settles when the order is placed or has failed. */
  onCheckout: () => void | Promise<void>;
}

/** The cart: its lines, a discount code, the totals and checkout. */
export function CartScreen({ lines, products, totals, onRemove, onApplyCode, onCheckout }: CartScreenProps) {
  const [code, setCode] = useState('');
  const [placing, setPlacing] = useState(false);
  const [failed, setFailed] = useState(false);
  const codeId = useId();
  const names = new Map(products.map((product) => [product.sku, product.name]));

  // After a placed order the button stays held: the page that owns the cart moves the shopper on.
  async function placeOrder() {
    if (placing) {
      return;
    }
    setPlacing(true);
    setFailed(false);
    try {
      await onCheckout();
    } catch {
      setFailed(true);
      setPlacing(false);
    }
  }

  if (lines.length === 0) {
    return (
      <main className="mx-auto flex max-w-2xl flex-col gap-4 p-6">
        <h1 className="text-2xl font-semibold">Cart</h1>
        <p className="text-muted-foreground">Your cart is empty. Browse the shop to add something.</p>
      </main>
    );
  }

  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold">Cart</h1>
      <ul className="flex flex-col divide-y divide-border">
        {lines.map((line) => (
          <li key={line.sku} className="flex items-center justify-between gap-4 py-3">
            <span>
              {names.get(line.sku) ?? line.sku} × {line.quantity}
            </span>
            <Button variant="ghost" size="sm" onClick={() => onRemove(line.sku)}>
              Remove
            </Button>
          </li>
        ))}
      </ul>
      <form
        className="flex items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          onApplyCode(code);
        }}
      >
        <div className="flex flex-1 flex-col gap-1">
          <Label htmlFor={codeId}>Discount code</Label>
          <Input id={codeId} value={code} onChange={(event) => setCode(event.target.value)} />
        </div>
        <Button type="submit" variant="outline">
          Apply
        </Button>
      </form>
      <Card>
        <CardHeader>
          <CardTitle>Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <dl className="grid grid-cols-2 gap-2 text-sm">
            <dt>Subtotal</dt>
            <dd className="text-right">{formatCents(totals.subtotalCents)}</dd>
            <dt>Discount</dt>
            <dd className="text-right">{formatCents(-totals.discountCents)}</dd>
            <dt>Tax</dt>
            <dd className="text-right">{formatCents(totals.taxCents)}</dd>
            <dt className="font-semibold">Total</dt>
            <dd className="text-right font-semibold">{formatCents(totals.totalCents)}</dd>
          </dl>
        </CardContent>
      </Card>
      <Button size="lg" aria-busy={placing} disabled={placing} onClick={placeOrder}>
        {placing ? 'Placing order…' : 'Place order'}
      </Button>
      {failed && (
        <p role="alert" className="text-sm text-destructive">
          We couldn't place your order. Try again.
        </p>
      )}
    </main>
  );
}
