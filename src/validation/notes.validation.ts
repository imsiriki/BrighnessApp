import {
    FeaturedNoteInput,
    isMongoId,
    NoteChapterInput,
    NoteSubjectInput
} from "../models/notes.model";

export interface NotesValidationResult<T> {
    value: Partial<T>;
    errors: string[];
}

type FieldRule = {
    type: "string" | "number" | "status" | "objectId";
    required?: boolean;
    integer?: boolean;
    minimum?: number;
    defaultValue?: string | number;
};

const subjectFields: Record<keyof NoteSubjectInput, FieldRule> = {
    name: { type: "string", required: true },
    icon: { type: "string" },
    display_order: { type: "number", integer: true, minimum: 0, defaultValue: 0 },
    status: { type: "status", defaultValue: "active" }
};

const chapterFields: Record<keyof NoteChapterInput, FieldRule> = {
    subject_id: { type: "objectId", required: true },
    chapter_title: { type: "string", required: true },
    description: { type: "string" },
    marks: { type: "number", integer: true, minimum: 0 },
    reading_time: { type: "number", integer: true, minimum: 1, required: true },
    content: { type: "string", required: true },
    thumbnail: { type: "string" },
    display_order: { type: "number", integer: true, minimum: 0, defaultValue: 0 },
    status: { type: "status", defaultValue: "active" }
};

const featuredFields: Record<keyof FeaturedNoteInput, FieldRule> = {
    chapter_id: { type: "objectId", required: true },
    display_order: { type: "number", integer: true, minimum: 0, defaultValue: 0 },
    status: { type: "status", defaultValue: "active" }
};

function validate<T extends object>(
    fields: Record<string, FieldRule>,
    body: unknown,
    partial: boolean
): NotesValidationResult<T> {
    const errors: string[] = [];
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return { value: {}, errors: ["Request body must be a JSON object"] };
    }

    const source = body as Record<string, unknown>;
    const value: Record<string, string | number> = {};
    for (const key of Object.keys(source)) {
        if (!Object.prototype.hasOwnProperty.call(fields, key)) {
            errors.push(`Unknown field: ${key}`);
        }
    }

    for (const [field, rule] of Object.entries(fields) as [string, FieldRule][]) {
        const provided = Object.prototype.hasOwnProperty.call(source, field);
        if (!provided) {
            if (!partial && rule.required) errors.push(`${field} is required`);
            if (!partial && rule.defaultValue !== undefined) {
                value[field] = rule.defaultValue;
            }
            continue;
        }

        const candidate = source[field];
        if (rule.type === "string") {
            if (typeof candidate !== "string") {
                errors.push(`${field} must be a string`);
            } else if (rule.required && !candidate.trim()) {
                errors.push(`${field} cannot be empty`);
            } else {
                value[field] = candidate.trim();
            }
        } else if (rule.type === "status") {
            if (candidate !== "active" && candidate !== "inactive") {
                errors.push(`${field} must be active or inactive`);
            } else {
                value[field] = candidate;
            }
        } else if (rule.type === "objectId") {
            if (!isMongoId(candidate)) {
                errors.push(`${field} must be a valid MongoDB ObjectId`);
            } else {
                value[field] = candidate;
            }
        } else if (
            typeof candidate !== "number" ||
            !Number.isFinite(candidate) ||
            (rule.integer && !Number.isInteger(candidate)) ||
            (rule.minimum !== undefined && candidate < rule.minimum)
        ) {
            errors.push(
                `${field} must be ${rule.integer ? "an integer" : "a number"}${rule.minimum === undefined ? "" : ` greater than or equal to ${rule.minimum}`}`
            );
        } else {
            value[field] = candidate;
        }
    }

    if (partial && Object.keys(value).length === 0 && errors.length === 0) {
        errors.push("At least one valid field is required");
    }
    return { value: value as Partial<T>, errors };
}

export function validateNoteSubject(body: unknown, partial = false) {
    return validate<NoteSubjectInput>(subjectFields, body, partial);
}

export function validateNoteChapter(body: unknown, partial = false) {
    return validate<NoteChapterInput>(chapterFields, body, partial);
}

export function validateFeaturedNote(body: unknown, partial = false) {
    return validate<FeaturedNoteInput>(featuredFields, body, partial);
}

