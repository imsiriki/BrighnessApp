export type LearnStatus = "active" | "inactive";

export type LearnFieldSchema = {
    type: "string" | "number";
    required?: boolean;
    integer?: boolean;
    minimum?: number;
    values?: readonly string[];
    defaultValue?: string | number;
};

export interface LearnContentDefinition {
    collectionName: string;
    fields: Record<string, LearnFieldSchema>;
}

export interface LearnContentRecord {
    id: string;
    display_order: number;
    status: LearnStatus;
    created_at: Date;
    updated_at: Date;
}

export interface TrendingSchoolInput {
    title: string;
    description?: string;
    thumbnail_image?: string;
    subject?: string;
    total_learners?: number;
    display_order?: number;
    status?: LearnStatus;
}

export interface SubjectInput {
    subject_name: string;
    description?: string;
    subject_icon?: string;
    subject_color?: string;
    display_order?: number;
    status?: LearnStatus;
}

export interface ExpertTeacherInput {
    teacher_name: string;
    profile_image?: string;
    subject?: string;
    qualification?: string;
    experience?: string;
    description?: string;
    display_order?: number;
    status?: LearnStatus;
}

export interface TeacherLessonInput {
    teacher_id: string;
    teacher_name?: string;
    subject?: string;
    lesson_title: string;
    lesson_description?: string;
    thumbnail_image?: string;
    display_order?: number;
    status?: LearnStatus;
}

export interface RecommendedContentInput {
    content_title: string;
    subject?: string;
    description?: string;
    thumbnail_image?: string;
    teacher_id?: string;
    display_order?: number;
    status?: LearnStatus;
}

export type TrendingSchoolRecord = LearnContentRecord &
    Omit<TrendingSchoolInput, "display_order" | "status">;

export type SubjectRecord = LearnContentRecord &
    Omit<SubjectInput, "display_order" | "status">;

export type ExpertTeacherRecord = LearnContentRecord &
    Omit<ExpertTeacherInput, "display_order" | "status">;

export type TeacherLessonRecord = LearnContentRecord &
    Omit<TeacherLessonInput, "display_order" | "status">;

export type RecommendedContentRecord = LearnContentRecord &
    Omit<RecommendedContentInput, "display_order" | "status">;
