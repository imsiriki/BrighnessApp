import assert from "node:assert/strict";
import test from "node:test";
import { subjectDefinition } from "../src/models/subject.model";
import { teacherLessonDefinition } from "../src/models/teacherLesson.model";
import { trendingSchoolDefinition } from "../src/models/trendingSchool.model";
import { validateLearnContent } from "../src/validation/learnContent.validation";

test("subject creation requires a name and applies independent defaults", () => {
    const result = validateLearnContent(subjectDefinition, {
        subject_name: "  Chemistry  "
    });

    assert.deepEqual(result.errors, []);
    assert.deepEqual(result.value, {
        subject_name: "Chemistry",
        display_order: 0,
        status: "active"
    });
});

test("lesson creation requires both its teacher reference and title", () => {
    const result = validateLearnContent(teacherLessonDefinition, {
        teacher_id: "teacher-1"
    });

    assert.deepEqual(result.errors, ["lesson_title is required"]);
});

test("trending learner counts and statuses reject invalid values", () => {
    const result = validateLearnContent(trendingSchoolDefinition, {
        title: "Progression",
        total_learners: -1,
        display_order: 1.5,
        status: "published"
    });

    assert.equal(result.errors.length, 3);
    assert.match(result.errors.join(" "), /total_learners/);
    assert.match(result.errors.join(" "), /display_order/);
    assert.match(result.errors.join(" "), /status/);
});

test("partial updates reject empty bodies and unknown fields", () => {
    assert.deepEqual(
        validateLearnContent(subjectDefinition, {}, true).errors,
        ["At least one valid field is required"]
    );
    assert.deepEqual(
        validateLearnContent(subjectDefinition, { title: "Biology" }, true).errors,
        ["Unknown field: title"]
    );
});
