import { LearnContentDefinition } from "./learnContent.model";

export const teacherLessonDefinition: LearnContentDefinition = {
    collectionName: "teacher_lessons",
    fields: {
        teacher_id: { type: "string", required: true },
        teacher_name: { type: "string" },
        subject: { type: "string" },
        lesson_title: { type: "string", required: true },
        lesson_description: { type: "string" },
        thumbnail_image: { type: "string" },
        display_order: { type: "number", integer: true, minimum: 0, defaultValue: 0 },
        status: {
            type: "string",
            values: ["active", "inactive"],
            defaultValue: "active"
        }
    }
};
