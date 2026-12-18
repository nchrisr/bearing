import { useId, useRef, useState } from 'react';

import { Button } from '../components/ui/button.js';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card.js';

export interface SavedAddress {
  id: string;
  label: string;
  line1: string;
}

export interface AddressBookScreenProps {
  addresses: SavedAddress[];
  onEdit: (id: string) => void;
  onDelete: (id: string) => Promise<void>;
}

interface Pending {
  address: SavedAddress;
  opener: HTMLButtonElement | null;
}

/** Saved addresses, each with an actions menu (a popover) and a delete confirmation (a modal dialog). */
export function AddressBookScreen({ addresses, onEdit, onDelete }: AddressBookScreenProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [pending, setPending] = useState<Pending | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // The dialog's events read this, not `busy`, so they never see a stale value.
  const busyRef = useRef(false);

  function askToDelete(address: SavedAddress, opener: HTMLButtonElement | null) {
    setPending({ address, opener });
    setError(null);
    dialogRef.current?.showModal();
  }

  function handleClose() {
    // Chrome closes a dialog on a second Escape even when its cancel event is refused.
    if (busyRef.current) {
      dialogRef.current?.showModal();
      return;
    }
    pending?.opener?.focus();
    setPending(null);
    setError(null);
  }

  async function confirmDelete() {
    if (pending === null) {
      return;
    }
    busyRef.current = true;
    setBusy(true);
    setError(null);
    try {
      await onDelete(pending.address.id);
      busyRef.current = false;
      setBusy(false);
      dialogRef.current?.close();
    } catch {
      busyRef.current = false;
      setBusy(false);
      setError("Couldn't delete. Try again.");
    }
  }

  return (
    <Card className="mx-auto w-full max-w-xl">
      <CardHeader>
        <CardTitle>
          <span className="text-lg">Saved addresses</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {addresses.length === 0 && <p className="text-sm text-muted-foreground">No saved addresses.</p>}
        {addresses.length > 0 && (
          <ul className="flex flex-col divide-y divide-border">
            {addresses.map((address) => (
              <AddressRow key={address.id} address={address} onEdit={onEdit} onAskDelete={askToDelete} />
            ))}
          </ul>
        )}
      </CardContent>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        className="m-auto w-full max-w-sm rounded-lg border border-border bg-card p-4 text-card-foreground backdrop:bg-foreground/40"
        onCancel={(event) => {
          if (busyRef.current) {
            event.preventDefault();
          }
        }}
        onClose={handleClose}
      >
        {pending !== null && (
          <div className="flex flex-col gap-3">
            <h2 id={titleId} className="text-base font-semibold">Delete {pending.address.label}?</h2>
            <p className="text-sm text-muted-foreground">This can't be undone.</p>
            {error !== null && <p role="alert" className="text-sm text-destructive">{error}</p>}
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button variant="outline" disabled={busy} onClick={() => dialogRef.current?.close()}>
                Cancel
              </Button>
              <Button variant="destructive" disabled={busy} onClick={() => void confirmDelete()}>
                Delete address
              </Button>
            </div>
          </div>
        )}
      </dialog>
    </Card>
  );
}

interface AddressRowProps {
  address: SavedAddress;
  onEdit: (id: string) => void;
  onAskDelete: (address: SavedAddress, opener: HTMLButtonElement | null) => void;
}

function AddressRow({ address, onEdit, onAskDelete }: AddressRowProps) {
  const menuId = useId();
  const menuRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);

  return (
    <li className="flex items-center justify-between gap-3 py-3">
      <div className="flex min-w-0 flex-col">
        <span className="font-medium">{address.label}</span>
        <span className="truncate text-sm text-muted-foreground">{address.line1}</span>
      </div>
      <Button ref={openerRef} variant="outline" size="sm" popoverTarget={menuId} aria-label={`Actions for ${address.label}`}>
        Actions
      </Button>
      <div
        id={menuId}
        ref={menuRef}
        popover="auto"
        className="m-auto w-48 rounded-md border border-border bg-card p-1 text-card-foreground"
      >
        <Button
          variant="ghost"
          className="w-full justify-start"
          onClick={() => {
            menuRef.current?.hidePopover();
            onEdit(address.id);
          }}
        >
          Edit
        </Button>
        <Button
          variant="ghost"
          className="w-full justify-start"
          onClick={() => {
            menuRef.current?.hidePopover();
            onAskDelete(address, openerRef.current);
          }}
        >
          Delete
        </Button>
      </div>
    </li>
  );
}
