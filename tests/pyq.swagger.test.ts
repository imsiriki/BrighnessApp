import assert from "node:assert/strict";
import test from "node:test";
import swaggerSpec from "../src/config/swagger";

const spec = swaggerSpec as unknown as {
    paths: Record<string, Record<string, { tags?: string[]; security?: unknown[] }>>;
    components: { schemas: Record<string, unknown> };
    tags: { name: string }[];
};

test("all PYQ mobile and admin endpoints are documented with authentication", () => {
    const mobile: Record<string, string[]> = {
        "/mobile/pyqs/subjects": ["get"],
        "/mobile/pyqs/chapters": ["get"],
        "/mobile/pyqs/chapters/{id}": ["get"],
        "/mobile/pyqs/chapters/{id}/questions": ["get"],
        "/mobile/pyqs/questions/{id}": ["get"],
        "/mobile/pyqs/featured": ["get"],
        "/mobile/pyqs/search": ["get"],
        "/mobile/pyqs/years": ["get"]
    };
    const admin: Record<string, string[]> = {
        "/admin/pyqs/subjects": ["post"],
        "/admin/pyqs/subjects/{id}": ["put", "delete"],
        "/admin/pyqs/chapters": ["post"],
        "/admin/pyqs/chapters/{id}": ["put", "delete"],
        "/admin/pyqs/questions": ["post"],
        "/admin/pyqs/questions/{id}": ["put", "delete"],
        "/admin/pyqs/exam-favorites": ["post"],
        "/admin/pyqs/exam-favorites/{id}": ["put", "delete"],
        "/admin/pyqs/featured": ["post"],
        "/admin/pyqs/featured/{id}": ["put", "delete"]
    };

    for (const [path, methods] of Object.entries(mobile)) {
        assert.deepEqual(Object.keys(spec.paths[path]).sort(), methods);
        assert.ok(spec.paths[path][methods[0]].tags?.includes("PYQs - Mobile APIs"));
    }
    for (const [path, methods] of Object.entries(admin)) {
        assert.deepEqual(Object.keys(spec.paths[path]).sort(), methods.slice().sort());
        for (const method of methods) {
            const operation = spec.paths[path][method];
            assert.ok(operation.tags?.includes("PYQs - Admin APIs"));
            assert.ok(operation.security?.length);
        }
    }
    assert.deepEqual(
        spec.tags.filter(tag => tag.name.startsWith("PYQs -")).map(tag => tag.name).sort(),
        ["PYQs - Admin APIs", "PYQs - Mobile APIs"]
    );
});

test("PYQ Swagger references resolve and document dynamic questions and chapter counts", () => {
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
        Object.entries(spec.paths).filter(([path]) => path.includes("/pyqs/"))
    ));
    assert.deepEqual(missing, []);

    const chapterSchema = spec.components.schemas.PyqChapter as {
        properties: Record<string, unknown>;
    };
    assert.ok(chapterSchema.properties.total_questions);
    assert.ok(chapterSchema.properties.exam_favorites);
    const questionSchema = spec.components.schemas.PyqQuestion as {
        properties: Record<string, unknown>;
    };
    assert.ok(questionSchema.properties.correct_answer);
    assert.ok(questionSchema.properties.explanation);
});
