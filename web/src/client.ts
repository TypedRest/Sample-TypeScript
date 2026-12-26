import { createClientContext } from "@typedrest/tanstack-query/react";
import type { AddressBookClient } from "@address-book/client";

/**
 * Makes the Address Book client available to all components below `<ClientProvider>` via `useClient()`.
 */
export const { ClientProvider, useClient } = createClientContext<AddressBookClient>();
