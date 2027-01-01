import {
    isMongoId,
    PyqChapterInput,
    PyqExamFavoriteInput,
    PyqFeaturedInput,
    PyqQuestionBatchInput,
    PyqQuestionInput,
    PyqQuestionUpdateInput,
    PyqSubjectInput
} from "../models/pyq.model";

type FieldRule = {
    type: "string" | "number" | "status" | "objectId" | "stringArray" | "difficulty";
    required?: boolean;
    integer?: boolean;
    minimum?: number;
    maximum?: number;
    defaultValue?: string | number | string[];
};

const subjectFields: Record<keyof PyqSubjectInput, FieldRule> = {
    name: { type: "string", required: true },
    icon: { type: "string" },
    display_order: { type: "number", integer: true, minimum: 0, defaultValue: 0 },
    status: { type: "status", defaultValue: "active" }
};

const chapterFields: Record<keyof PyqChapterInput, FieldRule> = {
    subject_id: { type: "objectId", required: true },
    chapter_title: { type: "string", required: true },
    total_marks: { type: "number", integer: true, minimum: 0, required: true },
    description: { type: "string" },
    exam_favorites: { type: "stringArray" },
    display_order: { type: "number", integer: true, minimum: 0, defaultValue: 0 },
    status: { type: "status", defaultValue: "active" }
};

const questionFields: Record<keyof PyqQuestionInput, FieldRule> = {
    question_text: { type: "string", required: true },
    question_type: { type: "string", required: true },
    marks: { type: "number", integer: true, minimum: 1, required: true },
    options: { type: "stringArray" },
    correct_answer: { type: "string" },
    explanation: { type: "string" },
    difficulty: { type: "difficulty", defaultValue: "medium" },
    display_order: { type: "number", integer: true, minimum: 0, defaultValue: 0 },
    status: { type: "status", defaultValue: "active" }
};

const favoriteFields: Record<keyof PyqExamFavoriteInput, FieldRule> = {
    chapter_id: { type: "objectId", required: true },
    topic: { type: "string", required: true },
    display_order: { type: "number", integer: true, minimum: 0, defaultValue: 0 },
    status: { type: "status", defaultValue: "active" }
};

const featuredFields: Record<keyof PyqFeaturedInput, FieldRule> = {
    question_id: { type: "objectId", required: true },
    display_order: { type: "number", integer: true, minimum: 0, defaultValue: 0 },
    status: { type: "status", defaultValue: "active" }
};

export interface PyqValidationResult<T> {
    value: Partial<T>;
    errors: string[];
}

function validateFields<T extends object>(
    fields: Record<string, FieldRule>,
    body: unknown,
    partial: boolean,
    requireAtLeastOne = true
): PyqValidationResult<T> {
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
        if (rule.type === "string") {
            if (typeof candidate !== "string") errors.push(`${field} must be a string`);
            else if (rule.required && !candidate.trim()) errors.push(`${field} cannot be empty`);
            else value[field] = candidate.trim();
        } else if (rule.type === "stringArray") {
            if (!Array.isArray(candidate) ||
                candidate.some(item => typeof item !== "string" || !item.trim())) {
                errors.push(`${field} must be an array of non-empty strings`);
            } else {
                value[field] = candidate.map(item => item.trim());
            }
        } else if (rule.type === "objectId") {
            if (!isMongoId(candidate)) errors.push(`${field} must be a valid MongoDB ObjectId`);
            else value[field] = candidate;
        } else if (rule.type === "status") {
            if (candidate !== "active" && candidate !== "inactive") {
                errors.push(`${field} must be active or inactive`);
            } else value[field] = candidate;
        } else if (rule.type === "difficulty") {
            if (candidate !== "easy" && candidate !== "medium" && candidate !== "hard") {
                errors.push(`${field} must be easy, medium, or hard`);
            } else value[field] = candidate;
        } else if (
            typeof candidate !== "number" ||
            !Number.isSafeInteger(candidate) ||
            (rule.minimum !== undefined && candidate < rule.minimum) ||
            (rule.maximum !== undefined && candidate > rule.maximum)
        ) {
            errors.push(
                `${field} must be an integer${rule.minimum === undefined ? "" : ` greater than or equal to ${rule.minimum}`}${rule.maximum === undefined ? "" : ` and less than or equal to ${rule.maximum}`}`
            );
        } else {
            value[field] = candidate;
        }
    }

    if (partial && requireAtLeastOne && Object.keys(value).length === 0 && errors.length === 0) {
        errors.push("At least one valid field is required");
    }
    return { value: value as Partial<T>, errors };
}

export function validatePyqSubject(body: unknown, partial = false) {
    return validateFields<PyqSubjectInput>(subjectFields, body, partial);
}

export function validatePyqChapter(body: unknown, partial = false) {
    const result = validateFields<PyqChapterInput>(chapterFields, body, partial);
    const topics = result.value.exam_favorites;
    if (topics) {
        const normalized = topics.map(topic => topic.toLowerCase());
        if (new Set(normalized).size !== normalized.length) {
            result.errors.push("exam_favorites must not contain duplicate topics");
        }
    }
    return result;
}

export function validatePyqQuestion(body: unknown, partial = false) {
    return validateFields<PyqQuestionInput>(questionFields, body, partial);
}

export function validatePyqQuestionBatch(body: unknown): PyqValidationResult<PyqQuestionBatchInput> {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return { value: {}, errors: ["Request body must be a JSON object"] };
    }
    const source = body as Record<string, unknown>;
    const errors: string[] = [];
    const allowed = ["subject_id", "chapter_id", "year", "exam_type", "questions"];
    for (const key of Object.keys(source)) {
        if (!allowed.includes(key)) errors.push(`Unknown field: ${key}`);
    }
    if (!isMongoId(source.subject_id)) errors.push("subject_id must be a valid MongoDB ObjectId");
    if (!isMongoId(source.chapter_id)) errors.push("chapter_id must be a valid MongoDB ObjectId");
    if (!Number.isSafeInteger(source.year) || Number(source.year) < 1900 || Number(source.year) > 2100) {
        errors.push("year must be an integer between 1900 and 2100");
    }
    if (typeof source.exam_type !== "string" || !source.exam_type.trim()) {
        errors.push("exam_type must be a non-empty string");
    }
    if (!Array.isArray(source.questions) || source.questions.length === 0) {
        errors.push("questions must be a non-empty array");
    }

    const questions: PyqQuestionInput[] = [];
    if (Array.isArray(source.questions)) {
        source.questions.forEach((question, index) => {
            const result = validatePyqQuestion(question);
            errors.push(...result.errors.map(error => `questions[${index}].${error}`));
            if (result.errors.length === 0) questions.push(result.value as PyqQuestionInput);
        });
    }

    if (errors.length) return { value: {}, errors };
    return {
        value: {
            subject_id: source.subject_id as string,
            chapter_id: source.chapter_id as string,
            year: source.year as number,
            exam_type: (source.exam_type as string).trim(),
            questions
        },
        errors
    };
}

export function validatePyqQuestionUpdate(body: unknown): PyqValidationResult<PyqQuestionUpdateInput> {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return { value: {}, errors: ["Request body must be a JSON object"] };
    }
    const source = body as Record<string, unknown>;
    const errors: string[] = [];
    const topFields: Record<string, FieldRule> = {
        subject_id: { type: "objectId" },
        chapter_id: { type: "objectId" },
        year: { type: "number", integer: true, minimum: 1900, maximum: 2100 },
        exam_type: { type: "string" }
    };
    const questionKeys = new Set(Object.keys(questionFields));
    const topKeys = new Set(Object.keys(topFields));
    const questionSource: Record<string, unknown> = {};
    const topSource: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(source)) {
        if (questionKeys.has(key)) questionSource[key] = value;
        else if (topKeys.has(key)) topSource[key] = value;
        else errors.push(`Unknown field: ${key}`);
    }

    const questionResult = Object.keys(questionSource).length
        ? validateFields<PyqQuestionInput>(questionFields, questionSource, true, false)
        : { value: {}, errors: [] as string[] };
    errors.push(...questionResult.errors);
    const topResult = validateFields<Pick<PyqQuestionUpdateInput, "subject_id" | "chapter_id" | "year" | "exam_type">>(
        topFields,
        topSource,
        true,
        false
    );
    errors.push(...topResult.errors);
    if (Object.keys(questionSource).length + Object.keys(topSource).length === 0 && errors.length === 0) {
        errors.push("At least one valid field is required");
    }
    return {
        value: { ...topResult.value, ...questionResult.value },
        errors
    };
}

export function validatePyqExamFavorite(body: unknown, partial = false) {
    return validateFields<PyqExamFavoriteInput>(favoriteFields, body, partial);
}

export function validatePyqFeatured(body: unknown, partial = false) {
    return validateFields<PyqFeaturedInput>(featuredFields, body, partial);
}
