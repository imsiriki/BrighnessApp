import assert from "node:assert/strict";
import test from "node:test";
import {
    validateFeaturedNote,
    validateNoteChapter,
    validateNoteSubject
} from "../src/validation/notes.validation";

const subjectId = "6650ab12cd34ef5678901234";

test("Notes subject validation trims values and applies defaults", () => {
    assert.deepEqual(
        validateNoteSubject({ name: "  Physics  ", icon: "physics.svg" }),
        {
            value: { name: "Physics", icon: "physics.svg", display_order: 0, status: "active" },
            errors: []
        }
    );
});

test("chapter validation requires valid references and positive reading time", () => {
    const invalid = validateNoteChapter({
        subject_id: "not-an-object-id",
        chapter_title: "Light",
        reading_time: 0,
        content: "Notes"
    });
    assert.deepEqual(invalid.errors, [
        "subject_id must be a valid MongoDB ObjectId",
        "reading_time must be an integer greater than or equal to 1"
    ]);

    const valid = validateNoteChapter({
        subject_id: subjectId,
        chapter_title: "Light: Reflection",
        marks: 3,
        reading_time: 8,
        content: "Revision notes"
    });
    assert.deepEqual(valid.errors, []);
});

test("featured note validation accepts only valid chapter references", () => {
    assert.deepEqual(
        validateFeaturedNote({ chapter_id: subjectId, display_order: 1 }),
        { value: { chapter_id: subjectId, display_order: 1, status: "active" }, errors: [] }
    );
    assert.deepEqual(
        validateFeaturedNote({ chapter_id: "bad" }).errors,
        ["chapter_id must be a valid MongoDB ObjectId"]
    );
});

test("partial Notes updates reject empty and unknown payloads", () => {
    assert.deepEqual(validateNoteSubject({}, true).errors, [
        "At least one valid field is required"
    ]);
    assert.deepEqual(validateNoteSubject({ title: "Physics" }, true).errors, [
        "Unknown field: title"
    ]);
});
