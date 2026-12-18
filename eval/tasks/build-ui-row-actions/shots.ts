// Sample data for the screenshots and browser checks (harness_eval/shots.py). Rendered as static
// markup, so the menu and the confirmation stay closed: these shots show the list only.
import { createElement } from 'react';

import * as screens from '@app/screens/index.js';

const Screen = (screens as Record<string, unknown>)['AddressBookScreen'] as (props: object) => never;

export const shots = [{
  name: 'saved-addresses',
  element: createElement(Screen, {
    addresses: [
      { id: 'home', label: 'Home', line1: '12 Mill Lane' },
      { id: 'work', label: 'Work', line1: '4 Dock Street, Unit 9, Harbour Business Park' },
      { id: 'mum', label: "Mum's", line1: '88 Orchard Road' },
    ],
    onEdit: () => {},
    onDelete: () => Promise.resolve(),
  }),
}, {
  name: 'no-saved-addresses',
  element: createElement(Screen, { addresses: [], onEdit: () => {}, onDelete: () => Promise.resolve() }),
}];
