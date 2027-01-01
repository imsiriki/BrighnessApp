import assert from "node:assert/strict";
import test from "node:test";
import swaggerSpec from "../src/config/swagger";

const spec = swaggerSpec as unknown as {
    paths: Record<string, Record<string, { tags?: string[]; security?: unknown[] }>>;
    components: { schemas: Record<string, unknown> };
    tags: { name: string }[];
};

test("all Rapid Revision mobile and admin endpoints are documented", () => {
    const mobile: Record<string, string[]> = {
        "/mobile/rapid-revision/subjects": ["get"],
        "/mobile/rapid-revision/videos": ["get"],
        "/mobile/rapid-revision/videos/{id}": ["get"],
        "/mobile/rapid-revision/featured": ["get"],
        "/mobile/rapid-revision/search": ["get"],
        "/mobile/rapid-revision/subjects/{id}/videos": ["get"]
    };
    const admin: Record<string, string[]> = {
        "/admin/rapid-revision/subjects": ["post"],
        "/admin/rapid-revision/subjects/{id}": ["put", "delete"],
        "/admin/rapid-revision/videos": ["post"],
        "/admin/rapid-revision/videos/{id}": ["put", "delete"],
        "/admin/rapid-revision/featured": ["post"],
        "/admin/rapid-revision/featured/{id}": ["put", "delete"]
    };

    for (const [path, methods] of Object.entries(mobile)) {
        assert.deepEqual(Object.keys(spec.paths[path]).sort(), methods);
        assert.ok(spec.paths[path][methods[0]].tags?.includes("Rapid Revision - Mobile APIs"));
    }
    for (const [path, methods] of Object.entries(admin)) {
        assert.deepEqual(Object.keys(spec.paths[path]).sort(), methods.slice().sort());
        for (const method of methods) {
            const operation = spec.paths[path][method];
            assert.ok(operation.tags?.includes("Rapid Revision - Admin APIs"));
            assert.ok(operation.security?.length);
        }
    }
    assert.deepEqual(
        spec.tags.filter(tag => tag.name.startsWith("Rapid Revision -")).map(tag => tag.name).sort(),
        ["Rapid Revision - Admin APIs", "Rapid Revision - Mobile APIs"]
    );
});

test("Rapid Revision Swagger references resolve and document separate video and thumbnail URLs", () => {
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
        Object.entries(spec.paths).filter(([path]) => path.includes("/rapid-revision/"))
    ));
    assert.deepEqual(missing, []);

    const input = spec.components.schemas.RapidRevisionVideoInput as {
        properties: Record<string, unknown>;
        required: string[];
    };
    assert.ok(input.required.includes("video_url"));
    assert.ok(input.required.includes("video_image_url"));
    assert.ok(input.properties.video_url);
    assert.ok(input.properties.video_image_url);
});
