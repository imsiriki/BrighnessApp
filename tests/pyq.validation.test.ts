import assert from "node:assert/strict";
import test from "node:test";
import {
    validatePyqChapter,
    validatePyqExamFavorite,
    validatePyqFeatured,
    validatePyqQuestionBatch,
    validatePyqQuestionUpdate,
    validatePyqSubject
} from "../src/validation/pyq.validation";

const subjectId = "6650ab12cd34ef5678901234";
const chapterId = "6650ab12cd34ef5678901235";
const questionId = "6650ab12cd34ef5678901236";

test("PYQ subject and chapter validation applies defaults and rejects duplicate favorite topics", () => {
    assert.deepEqual(validatePyqSubject({ name: " Physics " }), {
        value: { name: "Physics", display_order: 0, status: "active" },
        errors: []
    });

    assert.deepEqual(
        validatePyqChapter({
            subject_id: subjectId,
            chapter_title: "Human Eye",
            total_marks: 8,
            exam_favorites: ["Prism", "prism"]
        }).errors,
        ["exam_favorites must not contain duplicate topics"]
    );
});

test("PYQ question batches validate references, years, and each question", () => {
    const result = validatePyqQuestionBatch({
        subject_id: subjectId,
        chapter_id: chapterId,
        year: 2025,
        exam_type: " Board Examination ",
        questions: [{
            question_text: "Explain the eye lens.",
            question_type: "short_answer",
            marks: 3,
            options: [],
            correct_answer: "It focuses light.",
            explanation: "The lens changes focal length."
        }]
    });
    assert.deepEqual(result.errors, []);
    assert.deepEqual(result.value, {
        subject_id: subjectId,
        chapter_id: chapterId,
        year: 2025,
        exam_type: "Board Examination",
        questions: [{
            question_text: "Explain the eye lens.",
            question_type: "short_answer",
            marks: 3,
            options: [],
            correct_answer: "It focuses light.",
            explanation: "The lens changes focal length.",
            difficulty: "medium",
            display_order: 0,
            status: "active"
        }]
    });

    assert.deepEqual(
        validatePyqQuestionBatch({
            subject_id: "bad",
            chapter_id: chapterId,
            year: 1800,
            exam_type: "",
            questions: [{ question_text: "", question_type: "", marks: 0 }]
        }).errors,
        [
            "subject_id must be a valid MongoDB ObjectId",
            "year must be an integer between 1900 and 2100",
            "exam_type must be a non-empty string",
            "questions[0].question_text cannot be empty",
            "questions[0].question_type cannot be empty",
            "questions[0].marks must be an integer greater than or equal to 1"
        ]
    );
});

test("PYQ question partial update accepts question-only and relationship fields", () => {
    assert.deepEqual(validatePyqQuestionUpdate({ question_text: "Updated question" }), {
        value: { question_text: "Updated question" },
        errors: []
    });
    assert.deepEqual(validatePyqQuestionUpdate({ year: 2200 }).errors, [
        "year must be an integer greater than or equal to 1900 and less than or equal to 2100"
    ]);
    assert.deepEqual(validatePyqQuestionUpdate({}).errors, [
        "At least one valid field is required"
    ]);
});

test("PYQ favorite and featured records require valid MongoDB references", () => {
    assert.deepEqual(validatePyqExamFavorite({ chapter_id: chapterId, topic: "Prism" }).errors, []);
    assert.deepEqual(validatePyqExamFavorite({ chapter_id: "bad", topic: "Prism" }).errors, [
        "chapter_id must be a valid MongoDB ObjectId"
    ]);
    assert.deepEqual(validatePyqFeatured({ question_id: questionId }).errors, []);
    assert.deepEqual(validatePyqFeatured({ question_id: "bad" }).errors, [
        "question_id must be a valid MongoDB ObjectId"
    ]);
});
