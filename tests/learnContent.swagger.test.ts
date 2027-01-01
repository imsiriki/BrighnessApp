import assert from "node:assert/strict";
import test from "node:test";
import swaggerSpec from "../src/config/swagger";

const spec = swaggerSpec as unknown as {
    paths: Record<string, Record<string, unknown>>;
    components: { schemas: Record<string, unknown> };
    tags: { name: string }[];
};

function collectSchemaReferences(value: unknown): string[] {
    if (Array.isArray(value)) {
        return value.flatMap(collectSchemaReferences);
    }
    if (!value || typeof value !== "object") {
        return [];
    }

    const object = value as Record<string, unknown>;
    const ownReference =
        typeof object.$ref === "string" &&
        object.$ref.startsWith("#/components/schemas/")
            ? [object.$ref]
            : [];
    return [
        ...ownReference,
        ...Object.values(object).flatMap(collectSchemaReferences)
    ];
}

test("each Learn section documents separate mobile and admin CRUD operations", () => {
    for (const section of [
        "trending-schools",
        "subjects",
        "expert-teachers",
        "teacher-lessons",
        "recommended-content"
    ]) {
        assert.deepEqual(
            Object.keys(spec.paths[`/mobile/${section}`]).sort(),
            ["get"]
        );
        assert.deepEqual(
            Object.keys(spec.paths[`/admin/${section}`]).sort(),
            ["post"]
        );
        assert.deepEqual(
            Object.keys(spec.paths[`/admin/${section}/{id}`]).sort(),
            ["delete", "put"]
        );
    }
});

test("all documented Learn request and response schemas resolve", () => {
    const missing = collectSchemaReferences(spec.paths)
        .map(reference => reference.slice("#/components/schemas/".length))
        .filter(name => !Object.prototype.hasOwnProperty.call(spec.components.schemas, name));

    assert.deepEqual(missing, []);
});

test("all Learn content endpoints use the separate Learn API tags", () => {
    assert.equal(
        spec.tags.filter(tag =>
            tag.name === "Learn - Mobile APIs" ||
            tag.name === "Learn - Admin APIs"
        ).length,
        2
    );
    for (const [path, operations] of Object.entries(spec.paths)) {
        if (
            (!path.startsWith("/mobile/") && !path.startsWith("/admin/")) ||
            path.startsWith("/mobile/notes/") ||
            path.startsWith("/admin/notes/") ||
            path.startsWith("/mobile/rapid-revision/") ||
            path.startsWith("/admin/rapid-revision/") ||
            path.startsWith("/mobile/pyqs/") ||
            path.startsWith("/admin/pyqs/")
        ) {
            continue;
        }

        for (const operation of Object.values(operations)) {
            const tags = (operation as { tags?: string[] }).tags;
            assert.ok(
                tags &&
                (
                    (path.startsWith("/mobile/") &&
                        tags.includes("Learn - Mobile APIs")) ||
                    (path.startsWith("/admin/") &&
                        tags.includes("Learn - Admin APIs"))
                )
            );
        }
    }
});
