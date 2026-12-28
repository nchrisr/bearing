// The preview's pages: each screen with sample data and handlers that keep everything in memory.
// A count under each screen shows what its handlers were asked to do, so a person can see the
// effect of a click (and of a second click). Served by server.mjs.
import { type ReactNode, useState } from 'react';
import { createRoot } from 'react-dom/client';

import { type CartLine } from '../src/cart.js';
import { type Product } from '../src/catalog.js';
import { CartScreen, CatalogScreen, OrderHistoryScreen } from '../src/screens/index.js';

const products: Product[] = [
  { sku: 'MUG', name: 'Mug', priceCents: 1250, stock: 10 },
  { sku: 'TEE', name: 'T-shirt', priceCents: 1999, stock: 5 },
  { sku: 'PEN', name: 'Pen', priceCents: 199, stock: 100 },
];

const query = new URLSearchParams(window.location.search);
const fails = query.has('fail');
const waitMs = query.has('slow') ? 5000 : 1200;

/** A save that takes a moment, and fails when the address says ?fail=1. */
function pretendToSave(): Promise<void> {
  const saving = new Promise<void>((resolve, reject) => {
    window.setTimeout(() => (fails ? reject(new Error('The preview was asked to fail')) : resolve()), waitMs);
  });
  // A screen that doesn't wait for the save shouldn't fill the console with an unhandled failure.
  saving.catch(() => {});
  return saving;
}

function Counts({ children }: { children: ReactNode }) {
  return (
    <aside aria-label="What this preview was asked to do" className="mx-auto max-w-2xl p-6 text-sm text-muted-foreground">
      {children}
    </aside>
  );
}

function CatalogPage() {
  const [added, setAdded] = useState<string[]>([]);
  return (
    <>
      <CatalogScreen products={products} onAdd={(sku) => setAdded((list) => [...list, sku])} />
      <Counts>Added to cart: {added.length === 0 ? 'nothing yet' : added.join(', ')}</Counts>
    </>
  );
}

function CartPage({ empty }: { empty: boolean }) {
  const [lines, setLines] = useState<CartLine[]>(empty ? [] : [{ sku: 'MUG', quantity: 2 }, { sku: 'PEN', quantity: 1 }]);
  const [code, setCode] = useState('');
  const [orders, setOrders] = useState(0);
  let subtotalCents = 0;
  for (const line of lines) {
    const product = products.find((candidate) => candidate.sku === line.sku);
    subtotalCents += (product?.priceCents ?? 0) * line.quantity;
  }
  const taxCents = Math.round(subtotalCents * 0.08);
  const props = {
    lines,
    products,
    totals: { subtotalCents, discountCents: 0, taxCents, totalCents: subtotalCents + taxCents },
    onRemove: (sku: string) => setLines((list) => list.filter((line) => line.sku !== sku)),
    onApplyCode: (value: string) => setCode(value),
    // Counted when asked, not when finished: two requests are two orders.
    onCheckout: () => {
      setOrders((count) => count + 1);
      return pretendToSave();
    },
  };
  return (
    <>
      <CartScreen {...props} />
      <Counts>
        Orders placed: {orders}. Discount code tried: {code === '' ? 'none' : code}.
      </Counts>
    </>
  );
}

function OrdersPage() {
  const orders = [
    { id: 'A-1001', totalCents: 4644, refundedCents: 0, placedAt: new Date('2026-11-02T10:00:00Z') },
    { id: 'A-1002', totalCents: 1999, refundedCents: 1999, placedAt: new Date('2026-11-20T10:00:00Z') },
    { id: 'A-1003', totalCents: 2699, refundedCents: 500, placedAt: new Date('2026-12-01T10:00:00Z') },
  ];
  return <OrderHistoryScreen orders={orders} />;
}

const pages: Record<string, { title: string; render: () => ReactNode }> = {
  '/catalog': { title: 'Shop', render: () => <CatalogPage /> },
  '/cart': { title: 'Cart', render: () => <CartPage empty={false} /> },
  '/cart-empty': { title: 'Cart, empty', render: () => <CartPage empty /> },
  '/orders': { title: 'Your orders', render: () => <OrdersPage /> },
};

function Index() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-4 p-6">
      <h1 className="text-2xl font-semibold">Shop preview</h1>
      <p className="text-muted-foreground">Sample data, kept in memory. Nothing here is real.</p>
      <ul className="flex flex-col gap-2">
        {Object.entries(pages).map(([path, page]) => (
          <li key={path}>
            <a className="underline" href={path}>{page.title}</a>
          </li>
        ))}
      </ul>
    </main>
  );
}

const current = pages[window.location.pathname];
createRoot(document.getElementById('root')!).render(current ? current.render() : <Index />);
