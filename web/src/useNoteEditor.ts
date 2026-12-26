import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { readQuery, setMutation } from "@typedrest/tanstack-query";
import { useEditTracker } from "@typedrest/tanstack-query/react";
import type { ContactElementEndpoint } from "@address-book/client";

/**
 * Loads the note on a contact and keeps a draft of it that the user can edit and save.
 */
export function useNoteEditor(endpoint: ContactElementEndpoint["note"], name: string) {
    const note = useQuery(readQuery(endpoint));

    // Save against the version shown in the input, even if a background refetch has picked up someone else's change since.
    // The service then rejects the save instead of silently overwriting that change.
    const edit = useEditTracker(endpoint, note.data);
    const save = useMutation({
        ...setMutation(endpoint, { edit }),
        // Run saves one after another, so each is based on the version the previous one created
        scope: { id: endpoint.uri.href },
        meta: { successMessage: `Saved note for ${name}.` }
    });

    // Copy the data once, so the input keeps showing the version it saves against
    const [saved, setSaved] = useState<string>();
    const [draft, setDraft] = useState("");
    if (saved === undefined && note.data) {
        setSaved(note.data.content);
        setDraft(note.data.content);
    }

    function saveIfChanged() {
        if (draft !== saved) save.mutate({ content: draft }, { onSuccess: () => setSaved(draft) });
    }

    return { note, isLoaded: saved !== undefined, draft, setDraft, saveIfChanged };
}
