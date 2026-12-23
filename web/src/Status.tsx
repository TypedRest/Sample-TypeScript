import { createContext, createSignal, useContext, type Element } from "solid-js";

interface Status {
    /**
     * Runs an API call and reports the outcome in the status line.
     * @param successMessage Shown when the call succeeds.
     */
    run(action: () => Promise<unknown>, successMessage: string): Promise<void>;
}

const StatusContext = createContext<Status>();

/**
 * Shows a status line below its children, which they can report to with {@link useStatus}.
 */
export function StatusProvider(props: { children: Element }) {
    const [message, setMessage] = createSignal("");
    const [isError, setIsError] = createSignal(false);

    async function run(action: () => Promise<unknown>, successMessage: string) {
        try {
            await action();
            setMessage(successMessage);
            setIsError(false);
        } catch (error) {
            setMessage(error instanceof Error ? error.message : String(error));
            setIsError(true);
        }
    }

    return (
        <StatusContext value={{ run }}>
            {props.children}
            <output id="status" role="status" class={{ error: isError() }}>{message()}</output>
        </StatusContext>
    );
}

/**
 * Gets the status line of the enclosing {@link StatusProvider}.
 */
export function useStatus(): Status {
    return useContext(StatusContext);
}
