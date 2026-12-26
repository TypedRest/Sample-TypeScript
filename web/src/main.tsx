import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { AddressBookClient } from "@address-book/client";
import { App } from "./App.tsx";

// The page is served from the same origin as the API
const client = new AddressBookClient(new URL("/", location.href));

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <App client={client} />
    </StrictMode>
);
