import { ObjectId } from "mongodb";

export type PyqStatus = "active" | "inactive";
export type PyqDifficulty = "easy" | "medium" | "hard";

export interface PyqSubjectInput {
    name: string;
    icon?: string;
    display_order?: number;
    status?: PyqStatus;
}

export interface PyqChapterInput {
    subject_id: string;
    chapter_title: string;
    total_marks: number;
    description?: string;
    exam_favorites?: string[];
    display_order?: number;
    status?: PyqStatus;
}

export interface PyqQuestionInput {
    question_text: string;
    question_type: string;
    marks: number;
    options?: string[];
    correct_answer?: string;
    explanation?: string;
    difficulty?: PyqDifficulty;
    display_order?: number;
    status?: PyqStatus;
}

export interface PyqQuestionBatchInput {
    subject_id: string;
    chapter_id: string;
    year: number;
    exam_type: string;
    questions: PyqQuestionInput[];
}

export interface PyqQuestionUpdateInput extends Partial<PyqQuestionInput> {
    subject_id?: string;
    chapter_id?: string;
    year?: number;
    exam_type?: string;
}

export interface PyqExamFavoriteInput {
    chapter_id: string;
    topic: string;
    display_order?: number;
    status?: PyqStatus;
}

export interface PyqFeaturedInput {
    question_id: string;
    display_order?: number;
    status?: PyqStatus;
}

export function isMongoId(value: unknown): value is string {
    return typeof value === "string" &&
        /^[a-fA-F0-9]{24}$/.test(value) &&
        ObjectId.isValid(value);
}
