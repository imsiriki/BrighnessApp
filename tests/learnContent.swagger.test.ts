import assert from "node:assert/strict";
import test from "node:test";
import swaggerSpec from "../src/config/swagger";

const spec = swaggerSpec as unknown as {
    paths: Record<string, Record<string, unknown>>;
    components: { schemas: Record<string, unknown> };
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

test("each Learn section documents independent CRUD operations", () => {
    for (const section of [
        "trending-schools",
        "subjects",
        "expert-teachers",
        "teacher-lessons",
        "recommended-content"
    ]) {
        assert.deepEqual(
            Object.keys(spec.paths[`/${section}`]).sort(),
            ["get", "post"]
        );
        assert.deepEqual(
            Object.keys(spec.paths[`/${section}/{id}`]).sort(),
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
