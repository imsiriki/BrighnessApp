import { ObjectId } from "mongodb";

export type RapidRevisionStatus = "active" | "inactive";

export interface RapidRevisionSubjectInput {
    name: string;
    icon?: string;
    display_order?: number;
    status?: RapidRevisionStatus;
}

export interface RapidRevisionVideoInput {
    subject_id: string;
    chapter_title: string;
    description?: string;
    video_url: string;
    video_image_url: string;
    duration: number;
    teacher_name?: string;
    teacher_image_url?: string;
    keywords?: string[];
    is_featured?: boolean;
    display_order?: number;
    status?: RapidRevisionStatus;
}

export interface RapidRevisionFeaturedInput {
    video_id: string;
    display_order?: number;
    status?: RapidRevisionStatus;
}

export function isMongoId(value: unknown): value is string {
    return typeof value === "string" &&
        /^[a-fA-F0-9]{24}$/.test(value) &&
        ObjectId.isValid(value);
}
