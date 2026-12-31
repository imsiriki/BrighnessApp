import { ObjectId } from "mongodb";

export type NoteStatus = "active" | "inactive";

export interface NoteSubjectInput {
    name: string;
    icon?: string;
    display_order?: number;
    status?: NoteStatus;
}

export interface NoteChapterInput {
    subject_id: string;
    chapter_title: string;
    description?: string;
    marks?: number;
    reading_time: number;
    content: string;
    thumbnail?: string;
    display_order?: number;
    status?: NoteStatus;
}

export interface FeaturedNoteInput {
    chapter_id: string;
    display_order?: number;
    status?: NoteStatus;
}

export interface NoteSubjectRecord extends Omit<NoteSubjectInput, "display_order" | "status"> {
    id: string;
    display_order: number;
    status: NoteStatus;
    created_at: Date;
    updated_at: Date;
}

export interface NoteChapterRecord extends Omit<NoteChapterInput, "subject_id" | "display_order" | "status"> {
    id: string;
    subject_id: string;
    is_featured: boolean;
    display_order: number;
    status: NoteStatus;
    created_at: Date;
    updated_at: Date;
}

export interface FeaturedNoteRecord extends Omit<FeaturedNoteInput, "chapter_id" | "display_order" | "status"> {
    id: string;
    chapter_id: string;
    display_order: number;
    status: NoteStatus;
    created_at: Date;
    updated_at: Date;
}

export function isMongoId(value: unknown): value is string {
    return typeof value === "string" && /^[a-fA-F0-9]{24}$/.test(value) &&
        ObjectId.isValid(value);
}
