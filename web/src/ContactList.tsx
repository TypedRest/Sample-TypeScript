import type { SubmitEvent } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { createMutation, readAllQuery } from "@typedrest/tanstack-query";
import type { Contact } from "@address-book/client";
import { useClient } from "./client.ts";
import { ContactItem } from "./ContactItem.tsx";

/**
 * Lists all contacts and lets the user add new ones.
 */
export function ContactList() {
    const endpoint = useClient().contacts;
    const contacts = useQuery(readAllQuery(endpoint));
    const create = useMutation({
        ...createMutation(endpoint),
        meta: { successMessage: (contact: Contact) => `Added ${contact.firstName} ${contact.lastName}.` }
    });

    function add(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        create.mutate(
            { firstName: String(data.get("firstName")), lastName: String(data.get("lastName")) },
            { onSuccess: () => form.reset() }
        );
    }

    return (
        <>
            <form onSubmit={add}>
                <input name="firstName" placeholder="First name" aria-label="First name" required />
                <input name="lastName" placeholder="Last name" aria-label="Last name" required />
                <button type="submit">Add contact</button>
            </form>

            {contacts.isPending && <p>Loading contacts…</p>}
            {contacts.isLoadingError && (
                <p className="error" role="alert">
                    Could not load contacts: {contacts.error.message} <button type="button" onClick={() => contacts.refetch()}>Retry</button>
                </p>
            )}
            {contacts.data && (
                <ul id="contacts">
                    {contacts.data.map(contact => (
                        <ContactItem key={contact.id} endpoint={endpoint.get(contact)} contact={contact} />
                    ))}
                </ul>
            )}
        </>
    );
}
