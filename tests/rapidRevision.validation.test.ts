import assert from "node:assert/strict";
import test from "node:test";
import {
    validateRapidRevisionFeatured,
    validateRapidRevisionSubject,
    validateRapidRevisionVideo
} from "../src/validation/rapidRevision.validation";

const subjectId = "6650ab12cd34ef5678901234";

test("Rapid Revision subjects trim names and apply defaults", () => {
    assert.deepEqual(
        validateRapidRevisionSubject({ name: " Physics " }),
        {
            value: { name: "Physics", display_order: 0, status: "active" },
            errors: []
        }
    );
});

test("Rapid Revision videos require valid subject and separate HTTP(S) playback and thumbnail URLs", () => {
    assert.deepEqual(
        validateRapidRevisionVideo({
            subject_id: subjectId,
            chapter_title: "Human Eye",
            video_url: " https://video.example/watch?id=1 ",
            video_image_url: "https://images.example/human-eye.jpg",
            duration: 33
        }),
        {
            value: {
                subject_id: subjectId,
                chapter_title: "Human Eye",
                video_url: "https://video.example/watch?id=1",
                video_image_url: "https://images.example/human-eye.jpg",
                duration: 33,
                is_featured: false,
                display_order: 0,
                status: "active"
            },
            errors: []
        }
    );

    assert.deepEqual(
        validateRapidRevisionVideo({
            subject_id: "bad",
            chapter_title: "Human Eye",
            video_url: "javascript:alert(1)",
            video_image_url: "file:///image.jpg",
            duration: 0
        }).errors,
        [
            "subject_id must be a valid MongoDB ObjectId",
            "video_url must be a valid HTTP or HTTPS URL",
            "video_image_url must be a valid HTTP or HTTPS URL",
            "duration must be an integer greater than or equal to 1"
        ]
    );
});

test("Rapid Revision partial updates reject empty payloads and validate optional URLs", () => {
    assert.deepEqual(validateRapidRevisionVideo({}, true).errors, [
        "At least one valid field is required"
    ]);
    assert.deepEqual(
        validateRapidRevisionVideo({ teacher_image_url: "not-a-url" }, true).errors,
        ["teacher_image_url must be a valid HTTP or HTTPS URL"]
    );
});

test("featured Rapid Revision videos require MongoDB video references", () => {
    assert.deepEqual(
        validateRapidRevisionFeatured({ video_id: subjectId }),
        {
            value: { video_id: subjectId, display_order: 0, status: "active" },
            errors: []
        }
    );
    assert.deepEqual(validateRapidRevisionFeatured({ video_id: "invalid" }).errors, [
        "video_id must be a valid MongoDB ObjectId"
    ]);
});
