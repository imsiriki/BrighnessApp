import { LearnContentDefinition } from "./learnContent.model";

export const recommendedContentDefinition: LearnContentDefinition = {
    collectionName: "recommended_content",
    fields: {
        content_title: { type: "string", required: true },
        subject: { type: "string" },
        description: { type: "string" },
        thumbnail_image: { type: "string" },
        teacher_id: { type: "string" },
        display_order: { type: "number", integer: true, minimum: 0, defaultValue: 0 },
        status: {
            type: "string",
            values: ["active", "inactive"],
            defaultValue: "active"
        }
    }
};
