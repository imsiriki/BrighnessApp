import { LearnContentDefinition } from "../models/learnContent.model";

export interface ValidationResult {
    value: Record<string, string | number>;
    errors: string[];
}

export function validateLearnContent(
    definition: LearnContentDefinition,
    body: unknown,
    partial = false
): ValidationResult {
    const errors: string[] = [];

    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return { value: {}, errors: ["Request body must be a JSON object"] };
    }

    const source = body as Record<string, unknown>;
    const value: Record<string, string | number> = {};

    for (const key of Object.keys(source)) {
        if (!Object.prototype.hasOwnProperty.call(definition.fields, key)) {
            errors.push(`Unknown field: ${key}`);
        }
    }

    for (const [field, schema] of Object.entries(definition.fields)) {
        const provided = Object.prototype.hasOwnProperty.call(source, field);

        if (!provided) {
            if (!partial && schema.required) {
                errors.push(`${field} is required`);
            }
            if (!partial && schema.defaultValue !== undefined) {
                value[field] = schema.defaultValue;
            }
            continue;
        }

        const fieldValue = source[field];
        if (schema.type === "string") {
            if (typeof fieldValue !== "string") {
                errors.push(`${field} must be a string`);
                continue;
            }

            const trimmed = fieldValue.trim();
            if (schema.required && !trimmed) {
                errors.push(`${field} cannot be empty`);
                continue;
            }
            if (
                schema.values &&
                !schema.values.includes(trimmed)
            ) {
                errors.push(`${field} must be one of: ${schema.values.join(", ")}`);
                continue;
            }
            value[field] = trimmed;
            continue;
        }

        if (
            typeof fieldValue !== "number" ||
            !Number.isFinite(fieldValue) ||
            (schema.integer && !Number.isInteger(fieldValue)) ||
            (schema.minimum !== undefined && fieldValue < schema.minimum)
        ) {
            errors.push(
                schema.integer
                    ? `${field} must be an integer${schema.minimum === undefined ? "" : ` greater than or equal to ${schema.minimum}`}`
                    : schema.minimum === undefined
                        ? `${field} must be a finite number`
                        : `${field} must be a number greater than or equal to ${schema.minimum}`
            );
            continue;
        }

        value[field] = fieldValue;
    }

    if (partial && Object.keys(value).length === 0 && errors.length === 0) {
        errors.push("At least one valid field is required");
    }

    return { value, errors };
}
