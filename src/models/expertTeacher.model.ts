import { LearnContentDefinition } from "./learnContent.model";

export const expertTeacherDefinition: LearnContentDefinition = {
    collectionName: "expert_teachers",
    fields: {
        teacher_name: { type: "string", required: true },
        profile_image: { type: "string" },
        subject: { type: "string" },
        qualification: { type: "string" },
        experience: { type: "string" },
        description: { type: "string" },
        display_order: { type: "number", integer: true, minimum: 0, defaultValue: 0 },
        status: {
            type: "string",
            values: ["active", "inactive"],
            defaultValue: "active"
        }
    }
};
