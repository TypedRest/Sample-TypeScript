import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";

declare module "@tanstack/react-query" {
    interface Register {
        mutationMeta: {
            /** Shown in the status line when the mutation succeeds. Pass a function to build the message from the mutation's variables. */
            successMessage?: string | ((variables: any) => string);
        };
    }
}

/**
 * The outcome of an API call, for display in the status line.
 */
export interface Status {
    message: string;
    isError: boolean;
}

/**
 * Creates a query client that reports the outcome of mutations and failed background refetches in one place, so components do not have to.
 * Components show the loading state and errors of the initial read themselves, in place of the missing data.
 */
export function createQueryClient(report: (status: Status) => void): QueryClient {
    const onError = (error: Error) => report({ message: error.message, isError: true });

    return new QueryClient({
        queryCache: new QueryCache({
            onError: (error, query) => {
                // Without data, the component shows the error itself
                if (query.state.data !== undefined) onError(error);
            }
        }),
        mutationCache: new MutationCache({
            onError,
            onSuccess: (_data, variables, _onMutateResult, mutation) => {
                const message = mutation.meta?.successMessage;
                if (message) report({ message: typeof message === "function" ? message(variables) : message, isError: false });
            }
        }),
        // Report errors right away instead of after several retries
        defaultOptions: { queries: { retry: false } }
    });
}
