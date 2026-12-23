import { createProjection, Errored, For, Loading, refresh, untrack } from "solid-js";
import type { AddressBookClient, Contact } from "@address-book/client";
import { ContactItem } from "./ContactItem.tsx";
import { useAbortSignal } from "./useAbortSignal.ts";
import { useStatus } from "./Status.tsx";

/**
 * Lists all contacts and lets the user add new ones.
 */
export function ContactList(props: { endpoint: AddressBookClient["contacts"] }) {
    const endpoint = props.endpoint;
    const signal = useAbortSignal();
    const { run } = useStatus();

    // Reconciling by ID keeps the components (and their endpoints) of contacts that are still there
    const contacts = createProjection(() => endpoint.readAll(signal), [] as Contact[], { key: "id" });
    async function reload() {
        await refresh(contacts);
    }

    function add(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        const contact: Contact = { firstName: String(data.get("firstName")), lastName: String(data.get("lastName")) };
        run(async () => {
            await endpoint.create(contact);
            form.reset();
            await reload();
        }, `Added ${contact.firstName} ${contact.lastName}.`);
    }

    return (
        <>
            <form onSubmit={add}>
                <input name="firstName" placeholder="First name" aria-label="First name" required />
                <input name="lastName" placeholder="Last name" aria-label="Last name" required />
                <button type="submit">Add contact</button>
            </form>

            <Errored fallback={(error, reset) => (
                <p class="error" role="alert">
                    Could not load contacts: {String(error())} <button type="button" onClick={reset}>Retry</button>
                </p>
            )}>
                <Loading fallback={<p>Loading contacts…</p>}>
                    <ul id="contacts">
                        <For each={contacts}>{contact => {
                            // The ID never changes, so the endpoint is derived once rather than tracked
                            const element = untrack(() => endpoint.get(contact));
                            return <ContactItem endpoint={element} contact={contact} onDeleted={reload} />;
                        }}</For>
                    </ul>
                </Loading>
            </Errored>
        </>
    );
}
