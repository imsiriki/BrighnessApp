import assert from "node:assert/strict";
import test from "node:test";
import swaggerSpec from "../src/config/swagger";

const spec = swaggerSpec as unknown as {
    paths: Record<string, Record<string, { tags?: string[]; security?: unknown[] }>>;
    components: { schemas: Record<string, unknown> };
    tags: { name: string }[];
};

test("all Notes mobile and admin endpoints are documented", () => {
    const mobile: Record<string, string[]> = {
        "/mobile/notes/subjects": ["get"],
        "/mobile/notes/chapters": ["get"],
        "/mobile/notes/chapters/{id}": ["get"],
        "/mobile/notes/featured": ["get"],
        "/mobile/notes/search": ["get"],
        "/mobile/notes/chapters/{id}/related": ["get"]
    };
    const admin: Record<string, string[]> = {
        "/admin/notes/subjects": ["post"],
        "/admin/notes/subjects/{id}": ["put", "delete"],
        "/admin/notes/chapters": ["post"],
        "/admin/notes/chapters/{id}": ["put", "delete"],
        "/admin/notes/featured": ["post"],
        "/admin/notes/featured/{id}": ["put", "delete"]
    };

    for (const [path, methods] of Object.entries(mobile)) {
        assert.deepEqual(Object.keys(spec.paths[path]).sort(), methods);
        assert.ok(spec.paths[path][methods[0]].tags?.includes("Notes - Mobile APIs"));
    }
    for (const [path, methods] of Object.entries(admin)) {
        assert.deepEqual(Object.keys(spec.paths[path]).sort(), methods.sort());
        for (const method of methods) {
            const operation = spec.paths[path][method];
            assert.ok(operation.tags?.includes("Notes - Admin APIs"));
            assert.ok(operation.security?.length);
        }
    }
    assert.deepEqual(
        spec.tags.filter(tag => tag.name.startsWith("Notes -")).map(tag => tag.name).sort(),
        ["Notes - Admin APIs", "Notes - Mobile APIs"]
    );
});

test("Notes Swagger path schemas resolve", () => {
    const missing: string[] = [];
    const visit = (value: unknown) => {
        if (Array.isArray(value)) {
            value.forEach(visit);
        } else if (value && typeof value === "object") {
            const object = value as Record<string, unknown>;
            if (typeof object.$ref === "string" && object.$ref.startsWith("#/components/schemas/")) {
                const name = object.$ref.slice("#/components/schemas/".length);
                if (!Object.prototype.hasOwnProperty.call(spec.components.schemas, name)) {
                    missing.push(name);
                }
            }
            Object.values(object).forEach(visit);
        }
    };
    visit(Object.fromEntries(
        Object.entries(spec.paths).filter(([path]) => path.includes("/notes/"))
    ));
    assert.deepEqual(missing, []);
});
