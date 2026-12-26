import type { ContactElementEndpoint } from "@address-book/client";
import { useNoteEditor } from "./useNoteEditor.ts";

/**
 * Edits the note on a contact. Saves when the user leaves the field or presses Enter.
 */
export function ContactNote({ endpoint, name }: { endpoint: ContactElementEndpoint["note"]; name: string }) {
    const { note, isLoaded, draft, setDraft, saveIfChanged } = useNoteEditor(endpoint, name);

    // Once loaded, keep showing the input even if a later read fails, so the user's text is not lost
    if (!isLoaded && note.isError) {
        return (
            <span className="error" role="alert">
                Could not load note: {note.error.message} <button type="button" onClick={() => note.refetch()}>Retry</button>
            </span>
        );
    }

    if (!isLoaded) return <input placeholder="Loading note…" aria-label={`Note for ${name}`} disabled />;

    return (
        <input
            placeholder="Add a note"
            aria-label={`Note for ${name}`}
            value={draft}
            onChange={event => setDraft(event.target.value)}
            onBlur={saveIfChanged}
            onKeyDown={event => { if (event.key === "Enter") event.currentTarget.blur(); }} />
    );
}
