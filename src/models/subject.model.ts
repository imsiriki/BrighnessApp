import { LearnContentDefinition } from "./learnContent.model";

export const subjectDefinition: LearnContentDefinition = {
    collectionName: "learn_subjects",
    fields: {
        subject_name: { type: "string", required: true },
        description: { type: "string" },
        subject_icon: { type: "string" },
        subject_color: { type: "string" },
        display_order: { type: "number", integer: true, minimum: 0, defaultValue: 0 },
        status: {
            type: "string",
            values: ["active", "inactive"],
            defaultValue: "active"
        }
    }
};
