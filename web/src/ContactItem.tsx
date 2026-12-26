import { useMutation } from "@tanstack/react-query";
import { deleteMutation, invokeMutation } from "@typedrest/tanstack-query";
import type { Contact, ContactElementEndpoint } from "@address-book/client";
import { ContactNote } from "./ContactNote.tsx";

/**
 * Shows a single contact, with its note and actions.
 */
export function ContactItem({ endpoint, contact }: { endpoint: ContactElementEndpoint; contact: Contact }) {
    const name = `${contact.firstName} ${contact.lastName}`;
    const poke = useMutation({ ...invokeMutation(endpoint.poke), meta: { successMessage: `Poked ${name}.` } });
    const remove = useMutation({ ...deleteMutation(endpoint), meta: { successMessage: `Deleted ${name}.` } });

    return (
        <li>
            <span className="name">{name}</span>
            <ContactNote endpoint={endpoint.note} name={name} />
            <button type="button" onClick={() => poke.mutate()}>Poke</button>
            <button type="button" className="danger" onClick={() => remove.mutate()}>Delete</button>
        </li>
    );
}
