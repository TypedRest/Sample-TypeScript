import { once } from "node:events";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import type { DatabaseSync } from "node:sqlite";
import { afterEach, beforeEach, describe, expect, test } from "vitest";
import { createApp } from "../src/app.ts";
import { SqliteContactsService } from "../src/ContactsService.ts";
import { openDatabase } from "../src/database.ts";

/**
 * Ensures PUT responses hold the ETag a GET of the new state returns, using the real {@link SqliteContactsService} with an in-memory database.
 */
describe("ETag of saved state", () => {
    let db: DatabaseSync;
    let server: Server;
    let contactUri: URL;
    let id: string;

    beforeEach(async () => {
        db = openDatabase(":memory:");
        const service = new SqliteContactsService(db);
        id = service.create({ firstName: "John", lastName: "Smith" }).id!;
        server = createApp(service).listen(0, "localhost");
        await once(server, "listening");
        contactUri = new URL(`http://localhost:${(server.address() as AddressInfo).port}/contacts/${id}`);
    });

    afterEach(() => {
        server.closeAllConnections();
        server.close();
        db.close();
    });

    const get = async (uri: URL) => (await fetch(uri)).headers.get("ETag");

    async function put(uri: URL, body: unknown, ifMatch: string | null) {
        const response = await fetch(uri, {
            method: "PUT",
            headers: { "Content-Type": "application/json", ...(ifMatch ? { "If-Match": ifMatch } : {}) },
            body: JSON.stringify(body)
        });
        return { status: response.status, eTag: response.headers.get("ETag") };
    }

    test("matches GET for contact", async () => {
        const original = await get(contactUri);

        // Different property order and an extra property, which the service does not store
        const { status, eTag } = await put(contactUri, { lastName: "M\u00fcller", extra: true, firstName: "Jane", id }, original);

        expect(status).toBe(204);
        expect(eTag).toBeTruthy();
        expect(eTag).not.toBe(original);
        expect(eTag).toBe(await get(contactUri));
    });

    test.each(["my note", "", "\u00fcn\u00efc\u00f6de \u{1f600}", "long ".repeat(1000)])("matches GET for note %#", async content => {
        const noteUri = new URL(`${contactUri}/note`);

        const { status, eTag } = await put(noteUri, { extra: true, content }, await get(noteUri));

        expect(status).toBe(204);
        expect(eTag).toBeTruthy();
        expect(eTag).toBe(await get(noteUri));
    });

    test("allows saving a note twice in a row", async () => {
        const noteUri = new URL(`${contactUri}/note`);

        const first = await put(noteUri, { content: "first" }, await get(noteUri));
        const second = await put(noteUri, { content: "second" }, first.eTag);
        const stale = await put(noteUri, { content: "stale" }, first.eTag);

        expect(second.status).toBe(204);
        expect(stale).toEqual({ status: 412, eTag: expect.not.stringContaining(second.eTag!) });
        expect(await (await fetch(noteUri)).json()).toEqual({ content: "second" });
    });
});
