import { useState } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import type { AddressBookClient } from "@address-book/client";
import { ClientProvider } from "./client.ts";
import { ContactList } from "./ContactList.tsx";
import { createQueryClient, type Status } from "./queryClient.ts";

/**
 * The Address Book page.
 */
export function App({ client }: { client: AddressBookClient }) {
    const [status, setStatus] = useState<Status>({ message: "", isError: false });
    const [queryClient] = useState(() => createQueryClient(setStatus));

    return (
        <QueryClientProvider client={queryClient}>
            <ClientProvider client={client}>
                <main>
                    <header>
                        <h1>Address Book</h1>
                        <p>A TypedRest client running in the browser. <a href="/scalar">API reference</a></p>
                    </header>

                    <ContactList />
                    <output id="status" className={status.isError ? "error" : undefined}>{status.message}</output>
                </main>
            </ClientProvider>
        </QueryClientProvider>
    );
}
