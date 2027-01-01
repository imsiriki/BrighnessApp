import {
    isMongoId,
    RapidRevisionFeaturedInput,
    RapidRevisionSubjectInput,
    RapidRevisionVideoInput
} from "../models/rapidRevision.model";

type FieldRule = {
    type: "string" | "url" | "number" | "status" | "objectId" | "boolean" | "stringArray";
    required?: boolean;
    integer?: boolean;
    minimum?: number;
    defaultValue?: string | number | boolean | string[];
};

const subjectFields: Record<keyof RapidRevisionSubjectInput, FieldRule> = {
    name: { type: "string", required: true },
    icon: { type: "string" },
    display_order: { type: "number", integer: true, minimum: 0, defaultValue: 0 },
    status: { type: "status", defaultValue: "active" }
};

const videoFields: Record<keyof RapidRevisionVideoInput, FieldRule> = {
    subject_id: { type: "objectId", required: true },
    chapter_title: { type: "string", required: true },
    description: { type: "string" },
    video_url: { type: "url", required: true },
    video_image_url: { type: "url", required: true },
    duration: { type: "number", integer: true, minimum: 1, required: true },
    teacher_name: { type: "string" },
    teacher_image_url: { type: "url" },
    keywords: { type: "stringArray" },
    is_featured: { type: "boolean", defaultValue: false },
    display_order: { type: "number", integer: true, minimum: 0, defaultValue: 0 },
    status: { type: "status", defaultValue: "active" }
};

const featuredFields: Record<keyof RapidRevisionFeaturedInput, FieldRule> = {
    video_id: { type: "objectId", required: true },
    display_order: { type: "number", integer: true, minimum: 0, defaultValue: 0 },
    status: { type: "status", defaultValue: "active" }
};

export interface RapidRevisionValidationResult<T> {
    value: Partial<T>;
    errors: string[];
}

function isHttpUrl(value: string) {
    try {
        const url = new URL(value);
        return (url.protocol === "http:" || url.protocol === "https:") &&
            Boolean(url.hostname) &&
            !url.username &&
            !url.password;
    } catch {
        return false;
    }
}

function validate<T extends object>(
    fields: Record<string, FieldRule>,
    body: unknown,
    partial: boolean
): RapidRevisionValidationResult<T> {
    const errors: string[] = [];
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return { value: {}, errors: ["Request body must be a JSON object"] };
    }

    const source = body as Record<string, unknown>;
    const value: Record<string, unknown> = {};
    for (const key of Object.keys(source)) {
        if (!Object.prototype.hasOwnProperty.call(fields, key)) {
            errors.push(`Unknown field: ${key}`);
        }
    }

    for (const [field, rule] of Object.entries(fields)) {
        if (!Object.prototype.hasOwnProperty.call(source, field)) {
            if (!partial && rule.required) errors.push(`${field} is required`);
            if (!partial && rule.defaultValue !== undefined) value[field] = rule.defaultValue;
            continue;
        }

        const candidate = source[field];
        if (rule.type === "string" || rule.type === "url") {
            if (typeof candidate !== "string") {
                errors.push(`${field} must be a string`);
            } else if (rule.required && !candidate.trim()) {
                errors.push(`${field} cannot be empty`);
            } else if (rule.type === "url" && !isHttpUrl(candidate.trim())) {
                errors.push(`${field} must be a valid HTTP or HTTPS URL`);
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
        } else if (rule.type === "boolean") {
            if (typeof candidate !== "boolean") errors.push(`${field} must be a boolean`);
            else value[field] = candidate;
        } else if (rule.type === "stringArray") {
            if (!Array.isArray(candidate) || candidate.some(item => typeof item !== "string" || !item.trim())) {
                errors.push(`${field} must be an array of non-empty strings`);
            } else {
                value[field] = candidate.map(item => item.trim());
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

export function validateRapidRevisionSubject(body: unknown, partial = false) {
    return validate<RapidRevisionSubjectInput>(subjectFields, body, partial);
}

export function validateRapidRevisionVideo(body: unknown, partial = false) {
    return validate<RapidRevisionVideoInput>(videoFields, body, partial);
}

export function validateRapidRevisionFeatured(body: unknown, partial = false) {
    return validate<RapidRevisionFeaturedInput>(featuredFields, body, partial);
}
