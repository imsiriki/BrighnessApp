import { LearnContentDefinition } from "./learnContent.model";

export const trendingSchoolDefinition: LearnContentDefinition = {
    collectionName: "trending_schools",
    fields: {
        title: { type: "string", required: true },
        description: { type: "string" },
        thumbnail_image: { type: "string" },
        subject: { type: "string" },
        total_learners: { type: "number", integer: true, minimum: 0 },
        display_order: { type: "number", integer: true, minimum: 0, defaultValue: 0 },
        status: {
            type: "string",
            values: ["active", "inactive"],
            defaultValue: "active"
        }
    }
};
