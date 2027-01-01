
import swaggerJsdoc from "swagger-jsdoc";

const learnInputSchemas = {
    TrendingSchoolInput: {
        type: "object",
        required: ["title"],
        properties: {
            title: { type: "string", minLength: 1 },
            description: { type: "string" },
            thumbnail_image: { type: "string" },
            subject: { type: "string" },
            total_learners: { type: "integer", minimum: 0 },
            display_order: { type: "integer", minimum: 0, default: 0 },
            status: { type: "string", enum: ["active", "inactive"], default: "active" }
        }
    },
    SubjectInput: {
        type: "object",
        required: ["subject_name"],
        properties: {
            subject_name: { type: "string", minLength: 1 },
            description: { type: "string" },
            subject_icon: { type: "string" },
            subject_color: { type: "string" },
            display_order: { type: "integer", minimum: 0, default: 0 },
            status: { type: "string", enum: ["active", "inactive"], default: "active" }
        }
    },
    ExpertTeacherInput: {
        type: "object",
        required: ["teacher_name"],
        properties: {
            teacher_name: { type: "string", minLength: 1 },
            profile_image: { type: "string" },
            subject: { type: "string" },
            qualification: { type: "string" },
            experience: { type: "string" },
            description: { type: "string" },
            display_order: { type: "integer", minimum: 0, default: 0 },
            status: { type: "string", enum: ["active", "inactive"], default: "active" }
        }
    },
    TeacherLessonInput: {
        type: "object",
        required: ["teacher_id", "lesson_title"],
        properties: {
            teacher_id: { type: "string", minLength: 1 },
            teacher_name: { type: "string" },
            subject: { type: "string" },
            lesson_title: { type: "string", minLength: 1 },
            lesson_description: { type: "string" },
            thumbnail_image: { type: "string" },
            display_order: { type: "integer", minimum: 0, default: 0 },
            status: { type: "string", enum: ["active", "inactive"], default: "active" }
        }
    },
    RecommendedContentInput: {
        type: "object",
        required: ["content_title"],
        properties: {
            content_title: { type: "string", minLength: 1 },
            subject: { type: "string" },
            description: { type: "string" },
            thumbnail_image: { type: "string" },
            teacher_id: { type: "string" },
            display_order: { type: "integer", minimum: 0, default: 0 },
            status: { type: "string", enum: ["active", "inactive"], default: "active" }
        }
    }
};

function partialInputSchema<T extends { type: string; properties: object }>(
    schema: T
) {
    return {
        type: schema.type,
        minProperties: 1,
        properties: schema.properties
    };
}

function learnRecordSchema(inputSchema: string) {
    return {
        allOf: [
            { $ref: `#/components/schemas/${inputSchema}` },
            {
                type: "object",
                required: ["id", "created_at", "updated_at"],
                properties: {
                    id: { type: "string", pattern: "^[a-fA-F0-9]{24}$" },
                    created_at: { type: "string", format: "date-time" },
                    updated_at: { type: "string", format: "date-time" }
                }
            }
        ]
    };
}

function learnListResponseSchema(recordSchema: string) {
    return {
        type: "object",
        required: ["data", "meta"],
        properties: {
            data: {
                type: "array",
                items: { $ref: `#/components/schemas/${recordSchema}` }
            },
            meta: {
                type: "object",
                properties: {
                    request_id: { type: "string" },
                    pagination: {
                        type: "object",
                        properties: {
                            page: { type: "integer" },
                            page_size: { type: "integer" },
                            total_items: { type: "integer" },
                            total_pages: { type: "integer" }
                        }
                    }
                }
            }
        }
    };
}

function learnMutationResponseSchema(recordSchema: string) {
    return {
        type: "object",
        required: ["message", "data"],
        properties: {
            message: { type: "string" },
            data: { $ref: `#/components/schemas/${recordSchema}` }
        }
    };
}

const learnOutputSchemas = Object.fromEntries(
    [
        ["TrendingSchool", "TrendingSchoolInput"],
        ["Subject", "SubjectInput"],
        ["ExpertTeacher", "ExpertTeacherInput"],
        ["TeacherLesson", "TeacherLessonInput"],
        ["RecommendedContent", "RecommendedContentInput"]
    ].flatMap(([name, inputSchema]) => {
        const recordSchema = `${name}Record`;
        return [
            [recordSchema, learnRecordSchema(inputSchema)],
            [`${name}ListResponse`, learnListResponseSchema(recordSchema)],
            [`${name}MutationResponse`, learnMutationResponseSchema(recordSchema)]
        ];
    })
);

const options: swaggerJsdoc.Options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Brightness Swagger API",
            version: "1.0.0",
            description: "Node.js MongoDB CRUD APIs"
        },
        tags: [
            {
                name: "Learn - Mobile APIs",
                description: "Read-only mobile APIs for sections within the Learn tab"
            },
            {
                name: "Learn - Admin APIs",
                description: "Authenticated content management APIs for sections within the Learn tab"
            },
            {
                name: "Notes - Mobile APIs",
                description: "Read-only mobile APIs for Notes subjects and chapter notes"
            },
            {
                name: "Notes - Admin APIs",
                description: "Authenticated Notes subject, chapter, and featured-note management APIs"
            },
            {
                name: "Rapid Revision - Mobile APIs",
                description: "Read-only mobile APIs for Rapid Revision subjects and videos"
            },
            {
                name: "Rapid Revision - Admin APIs",
                description: "Authenticated Rapid Revision subject, video, and featured-video management APIs"
            },
            {
                name: "PYQs - Mobile APIs",
                description: "Read-only mobile APIs for previous-year question subjects, chapters, and questions"
            },
            {
                name: "PYQs - Admin APIs",
                description: "Authenticated PYQ subject, chapter, question, favorite-topic, and featured-question management APIs"
            }
        ],
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: "http",
                    scheme: "bearer",
                    bearerFormat: "JWT"
                }
            },
            schemas: {
                ...learnInputSchemas,
                RapidRevisionSubjectInput: {
                    type: "object",
                    required: ["name"],
                    properties: {
                        name: { type: "string", minLength: 1, example: "Physics" },
                        icon: { type: "string", example: "https://example.com/icons/physics.svg" },
                        display_order: { type: "integer", minimum: 0, default: 0 },
                        status: { type: "string", enum: ["active", "inactive"], default: "active" }
                    }
                },
                RapidRevisionSubjectUpdate: {
                    type: "object",
                    minProperties: 1,
                    properties: {
                        name: { type: "string", minLength: 1 },
                        icon: { type: "string" },
                        display_order: { type: "integer", minimum: 0 },
                        status: { type: "string", enum: ["active", "inactive"] }
                    }
                },
                RapidRevisionVideoInput: {
                    type: "object",
                    required: ["subject_id", "chapter_title", "video_url", "video_image_url", "duration"],
                    properties: {
                        subject_id: { type: "string", pattern: "^[a-fA-F0-9]{24}$" },
                        chapter_title: { type: "string", minLength: 1 },
                        description: { type: "string" },
                        video_url: { type: "string", format: "uri", description: "HTTP(S) video or streaming-provider URL" },
                        video_image_url: { type: "string", format: "uri", description: "Separate HTTP(S) thumbnail image URL" },
                        duration: { type: "integer", minimum: 1, description: "Duration in minutes" },
                        teacher_name: { type: "string" },
                        teacher_image_url: { type: "string", format: "uri" },
                        keywords: { type: "array", items: { type: "string", minLength: 1 } },
                        is_featured: { type: "boolean", default: false },
                        display_order: { type: "integer", minimum: 0, default: 0 },
                        status: { type: "string", enum: ["active", "inactive"], default: "active" }
                    }
                },
                RapidRevisionVideoUpdate: {
                    type: "object",
                    minProperties: 1,
                    properties: {
                        subject_id: { type: "string", pattern: "^[a-fA-F0-9]{24}$" },
                        chapter_title: { type: "string", minLength: 1 },
                        description: { type: "string" },
                        video_url: { type: "string", format: "uri" },
                        video_image_url: { type: "string", format: "uri" },
                        duration: { type: "integer", minimum: 1 },
                        teacher_name: { type: "string" },
                        teacher_image_url: { type: "string", format: "uri" },
                        keywords: { type: "array", items: { type: "string", minLength: 1 } },
                        is_featured: { type: "boolean" },
                        display_order: { type: "integer", minimum: 0 },
                        status: { type: "string", enum: ["active", "inactive"] }
                    }
                },
                RapidRevisionFeaturedInput: {
                    type: "object",
                    required: ["video_id"],
                    properties: {
                        video_id: { type: "string", pattern: "^[a-fA-F0-9]{24}$" },
                        display_order: { type: "integer", minimum: 0, default: 0 },
                        status: { type: "string", enum: ["active", "inactive"], default: "active" }
                    }
                },
                RapidRevisionFeaturedUpdate: {
                    type: "object",
                    minProperties: 1,
                    properties: {
                        video_id: { type: "string", pattern: "^[a-fA-F0-9]{24}$" },
                        display_order: { type: "integer", minimum: 0 },
                        status: { type: "string", enum: ["active", "inactive"] }
                    }
                },
                RapidRevisionSubject: {
                    type: "object",
                    required: ["id", "name", "display_order", "status", "created_at", "updated_at"],
                    properties: {
                        id: { type: "string", pattern: "^[a-fA-F0-9]{24}$" },
                        name: { type: "string", example: "Physics" },
                        icon: { type: "string" },
                        display_order: { type: "integer" },
                        status: { type: "string", enum: ["active", "inactive"] },
                        created_at: { type: "string", format: "date-time" },
                        updated_at: { type: "string", format: "date-time" }
                    }
                },
                RapidRevisionVideo: {
                    type: "object",
                    required: ["id", "subject_id", "subject", "chapter_title", "video_url", "video_image_url", "duration", "is_featured", "status"],
                    properties: {
                        id: { type: "string", pattern: "^[a-fA-F0-9]{24}$" },
                        subject_id: { type: "string", pattern: "^[a-fA-F0-9]{24}$" },
                        subject: {
                            type: "object",
                            properties: {
                                id: { type: "string" },
                                name: { type: "string" },
                                icon: { type: "string" }
                            }
                        },
                        chapter_title: { type: "string", example: "The Human Eye and the Colourful World" },
                        description: { type: "string" },
                        video_url: { type: "string", format: "uri", example: "https://example.com/videos/human-eye.mp4" },
                        video_image_url: { type: "string", format: "uri", example: "https://example.com/images/human-eye.jpg" },
                        duration: { type: "integer", example: 33 },
                        teacher_name: { type: "string" },
                        teacher_image_url: { type: "string", format: "uri" },
                        keywords: { type: "array", items: { type: "string" } },
                        is_featured: { type: "boolean" },
                        display_order: { type: "integer" },
                        status: { type: "string", enum: ["active", "inactive"] },
                        created_at: { type: "string", format: "date-time" },
                        updated_at: { type: "string", format: "date-time" }
                    }
                },
                RapidRevisionPagination: {
                    type: "object",
                    required: ["page", "page_size", "total", "total_pages"],
                    properties: {
                        page: { type: "integer", example: 1 },
                        page_size: { type: "integer", example: 10 },
                        total: { type: "integer", example: 25 },
                        total_pages: { type: "integer", example: 3 }
                    }
                },
                RapidRevisionSubjectListResponse: {
                    type: "object",
                    required: ["success", "message", "data"],
                    properties: {
                        success: { type: "boolean", example: true },
                        message: { type: "string" },
                        data: { type: "array", items: { $ref: "#/components/schemas/RapidRevisionSubject" } }
                    },
                    example: {
                        success: true,
                        message: "Rapid Revision subjects fetched successfully",
                        data: [{ id: "6650ab12cd34ef5678901234", name: "Physics", display_order: 1, status: "active" }]
                    }
                },
                RapidRevisionVideoListResponse: {
                    type: "object",
                    required: ["success", "message", "data", "pagination"],
                    properties: {
                        success: { type: "boolean", example: true },
                        message: { type: "string" },
                        data: { type: "array", items: { $ref: "#/components/schemas/RapidRevisionVideo" } },
                        pagination: { $ref: "#/components/schemas/RapidRevisionPagination" }
                    },
                    example: {
                        success: true,
                        message: "Rapid Revision videos fetched successfully",
                        data: [{
                            id: "6650ab12cd34ef5678901235",
                            subject_id: "6650ab12cd34ef5678901234",
                            subject: { id: "6650ab12cd34ef5678901234", name: "Physics" },
                            chapter_title: "The Human Eye and the Colourful World",
                            video_url: "https://example.com/videos/human-eye.mp4",
                            video_image_url: "https://example.com/images/human-eye.jpg",
                            duration: 33,
                            teacher_name: "Expert Teacher",
                            is_featured: true,
                            status: "active"
                        }],
                        pagination: { page: 1, page_size: 10, total: 25, total_pages: 3 }
                    }
                },
                RapidRevisionVideoDetailResponse: {
                    type: "object",
                    required: ["success", "message", "data"],
                    properties: {
                        success: { type: "boolean", example: true },
                        message: { type: "string" },
                        data: { $ref: "#/components/schemas/RapidRevisionVideo" }
                    },
                    example: {
                        success: true,
                        message: "Rapid Revision video fetched successfully",
                        data: {
                            id: "6650ab12cd34ef5678901235",
                            chapter_title: "The Human Eye and the Colourful World",
                            video_url: "https://example.com/videos/human-eye.mp4",
                            video_image_url: "https://example.com/images/human-eye.jpg",
                            duration: 33
                        }
                    }
                },
                RapidRevisionMutationResponse: {
                    type: "object",
                    required: ["success", "message", "data"],
                    properties: {
                        success: { type: "boolean", example: true },
                        message: { type: "string" },
                        data: { type: "object", additionalProperties: true }
                    },
                    example: {
                        success: true,
                        message: "Rapid Revision video created successfully",
                        data: { id: "6650ab12cd34ef5678901235", chapter_title: "The Human Eye and the Colourful World" }
                    }
                },
                RapidRevisionErrorResponse: {
                    type: "object",
                    required: ["success", "message", "data"],
                    properties: {
                        success: { type: "boolean", example: false },
                        message: { type: "string" },
                        data: { type: "object", nullable: true, example: null },
                        errors: { type: "array", items: { type: "string" } }
                    },
                    example: { success: false, message: "Rapid Revision video not found", data: null }
                },
                PyqSubjectInput: {
                    type: "object",
                    required: ["name"],
                    properties: {
                        name: { type: "string", minLength: 1, example: "Physics" },
                        icon: { type: "string", example: "physics-icon" },
                        display_order: { type: "integer", minimum: 0, default: 0 },
                        status: { type: "string", enum: ["active", "inactive"], default: "active" }
                    }
                },
                PyqSubjectUpdate: {
                    type: "object",
                    minProperties: 1,
                    properties: {
                        name: { type: "string", minLength: 1 },
                        icon: { type: "string" },
                        display_order: { type: "integer", minimum: 0 },
                        status: { type: "string", enum: ["active", "inactive"] }
                    }
                },
                PyqChapterInput: {
                    type: "object",
                    required: ["subject_id", "chapter_title", "total_marks"],
                    properties: {
                        subject_id: { type: "string", pattern: "^[a-fA-F0-9]{24}$" },
                        chapter_title: { type: "string", minLength: 1 },
                        total_marks: { type: "integer", minimum: 0 },
                        description: { type: "string" },
                        exam_favorites: { type: "array", items: { type: "string", minLength: 1 } },
                        display_order: { type: "integer", minimum: 0, default: 0 },
                        status: { type: "string", enum: ["active", "inactive"], default: "active" }
                    },
                    example: {
                        subject_id: "6650ab12cd34ef5678901234",
                        chapter_title: "The Human Eye and the Colourful World",
                        total_marks: 8,
                        exam_favorites: ["Defects of Human Eye", "Prism and Dispersion"],
                        display_order: 1,
                        status: "active"
                    }
                },
                PyqChapterUpdate: {
                    type: "object",
                    minProperties: 1,
                    properties: {
                        subject_id: { type: "string", pattern: "^[a-fA-F0-9]{24}$" },
                        chapter_title: { type: "string", minLength: 1 },
                        total_marks: { type: "integer", minimum: 0 },
                        description: { type: "string" },
                        exam_favorites: { type: "array", items: { type: "string", minLength: 1 } },
                        display_order: { type: "integer", minimum: 0 },
                        status: { type: "string", enum: ["active", "inactive"] }
                    }
                },
                PyqQuestionInput: {
                    type: "object",
                    required: ["question_text", "question_type", "marks"],
                    properties: {
                        question_text: { type: "string", minLength: 1 },
                        question_type: {
                            type: "string",
                            description: "For example mcq, short_answer, long_answer, or descriptive",
                            example: "short_answer"
                        },
                        marks: { type: "integer", minimum: 1 },
                        options: { type: "array", items: { type: "string", minLength: 1 } },
                        correct_answer: { type: "string" },
                        explanation: { type: "string" },
                        difficulty: { type: "string", enum: ["easy", "medium", "hard"], default: "medium" },
                        display_order: { type: "integer", minimum: 0, default: 0 },
                        status: { type: "string", enum: ["active", "inactive"], default: "active" }
                    }
                },
                PyqQuestionBatchInput: {
                    type: "object",
                    required: ["subject_id", "chapter_id", "year", "exam_type", "questions"],
                    properties: {
                        subject_id: { type: "string", pattern: "^[a-fA-F0-9]{24}$" },
                        chapter_id: { type: "string", pattern: "^[a-fA-F0-9]{24}$" },
                        year: { type: "integer", minimum: 1900, maximum: 2100 },
                        exam_type: { type: "string", minLength: 1, example: "Board Examination" },
                        questions: {
                            type: "array",
                            minItems: 1,
                            items: { $ref: "#/components/schemas/PyqQuestionInput" }
                        }
                    },
                    example: {
                        subject_id: "6650ab12cd34ef5678901234",
                        chapter_id: "6650ab12cd34ef5678901235",
                        year: 2025,
                        exam_type: "Board Examination",
                        questions: [{
                            question_text: "What is the function of the human eye lens?",
                            question_type: "short_answer",
                            marks: 3,
                            options: [],
                            correct_answer: "The eye lens focuses light onto the retina.",
                            explanation: "The eye lens changes its focal length to focus objects at different distances.",
                            difficulty: "medium",
                            display_order: 1,
                            status: "active"
                        }]
                    }
                },
                PyqQuestionUpdate: {
                    type: "object",
                    minProperties: 1,
                    properties: {
                        subject_id: { type: "string", pattern: "^[a-fA-F0-9]{24}$" },
                        chapter_id: { type: "string", pattern: "^[a-fA-F0-9]{24}$" },
                        year: { type: "integer", minimum: 1900, maximum: 2100 },
                        exam_type: { type: "string", minLength: 1 },
                        question_text: { type: "string", minLength: 1 },
                        question_type: { type: "string" },
                        marks: { type: "integer", minimum: 1 },
                        options: { type: "array", items: { type: "string", minLength: 1 } },
                        correct_answer: { type: "string" },
                        explanation: { type: "string" },
                        difficulty: { type: "string", enum: ["easy", "medium", "hard"] },
                        display_order: { type: "integer", minimum: 0 },
                        status: { type: "string", enum: ["active", "inactive"] }
                    }
                },
                PyqExamFavoriteInput: {
                    type: "object",
                    required: ["chapter_id", "topic"],
                    properties: {
                        chapter_id: { type: "string", pattern: "^[a-fA-F0-9]{24}$" },
                        topic: { type: "string", minLength: 1 },
                        display_order: { type: "integer", minimum: 0, default: 0 },
                        status: { type: "string", enum: ["active", "inactive"], default: "active" }
                    }
                },
                PyqExamFavoriteUpdate: {
                    type: "object",
                    minProperties: 1,
                    properties: {
                        chapter_id: { type: "string", pattern: "^[a-fA-F0-9]{24}$" },
                        topic: { type: "string", minLength: 1 },
                        display_order: { type: "integer", minimum: 0 },
                        status: { type: "string", enum: ["active", "inactive"] }
                    }
                },
                PyqFeaturedInput: {
                    type: "object",
                    required: ["question_id"],
                    properties: {
                        question_id: { type: "string", pattern: "^[a-fA-F0-9]{24}$" },
                        display_order: { type: "integer", minimum: 0, default: 0 },
                        status: { type: "string", enum: ["active", "inactive"], default: "active" }
                    }
                },
                PyqFeaturedUpdate: {
                    type: "object",
                    minProperties: 1,
                    properties: {
                        question_id: { type: "string", pattern: "^[a-fA-F0-9]{24}$" },
                        display_order: { type: "integer", minimum: 0 },
                        status: { type: "string", enum: ["active", "inactive"] }
                    }
                },
                PyqSubject: {
                    type: "object",
                    required: ["id", "name", "display_order", "status", "created_at", "updated_at"],
                    properties: {
                        id: { type: "string", pattern: "^[a-fA-F0-9]{24}$" },
                        name: { type: "string", example: "Physics" },
                        icon: { type: "string" },
                        display_order: { type: "integer" },
                        status: { type: "string", enum: ["active", "inactive"] },
                        created_at: { type: "string", format: "date-time" },
                        updated_at: { type: "string", format: "date-time" }
                    }
                },
                PyqChapter: {
                    type: "object",
                    required: ["id", "subject_id", "chapter_title", "total_marks", "total_questions", "exam_favorites"],
                    properties: {
                        id: { type: "string", pattern: "^[a-fA-F0-9]{24}$" },
                        subject_id: { type: "string", pattern: "^[a-fA-F0-9]{24}$" },
                        subject: { type: "object", properties: { id: { type: "string" }, name: { type: "string" }, icon: { type: "string" } } },
                        chapter_title: { type: "string" },
                        total_marks: { type: "integer" },
                        total_questions: { type: "integer", description: "Count of active question records" },
                        description: { type: "string" },
                        exam_favorites: { type: "array", items: { type: "string" } },
                        display_order: { type: "integer" },
                        status: { type: "string", enum: ["active", "inactive"] },
                        created_at: { type: "string", format: "date-time" },
                        updated_at: { type: "string", format: "date-time" }
                    }
                },
                PyqQuestion: {
                    type: "object",
                    required: ["id", "subject_id", "chapter_id", "year", "exam_type", "question_text", "question_type", "marks", "status"],
                    properties: {
                        id: { type: "string", pattern: "^[a-fA-F0-9]{24}$" },
                        subject_id: { type: "string", pattern: "^[a-fA-F0-9]{24}$" },
                        chapter_id: { type: "string", pattern: "^[a-fA-F0-9]{24}$" },
                        subject: { type: "object", properties: { id: { type: "string" }, name: { type: "string" } } },
                        chapter: { type: "object", properties: { id: { type: "string" }, chapter_title: { type: "string" } } },
                        year: { type: "integer", example: 2025 },
                        exam_type: { type: "string", example: "Board Examination" },
                        question_text: { type: "string" },
                        question_type: { type: "string", example: "short_answer" },
                        marks: { type: "integer" },
                        options: { type: "array", items: { type: "string" } },
                        correct_answer: { type: "string" },
                        explanation: { type: "string" },
                        difficulty: { type: "string", enum: ["easy", "medium", "hard"] },
                        display_order: { type: "integer" },
                        status: { type: "string", enum: ["active", "inactive"] },
                        created_at: { type: "string", format: "date-time" },
                        updated_at: { type: "string", format: "date-time" }
                    },
                    example: {
                        id: "6650ab12cd34ef5678901236",
                        subject_id: "6650ab12cd34ef5678901234",
                        chapter_id: "6650ab12cd34ef5678901235",
                        year: 2025,
                        exam_type: "Board Examination",
                        question_text: "What is the function of the human eye lens?",
                        question_type: "short_answer",
                        marks: 3,
                        options: [],
                        correct_answer: "The eye lens focuses light onto the retina.",
                        explanation: "The eye lens changes its focal length to focus objects at different distances.",
                        difficulty: "medium",
                        status: "active"
                    }
                },
                PyqPagination: {
                    type: "object",
                    required: ["page", "page_size", "total", "total_pages"],
                    properties: {
                        page: { type: "integer", example: 1 },
                        page_size: { type: "integer", example: 10 },
                        total: { type: "integer", example: 39 },
                        total_pages: { type: "integer", example: 4 }
                    }
                },
                PyqSubjectListResponse: {
                    type: "object",
                    required: ["success", "message", "data"],
                    properties: {
                        success: { type: "boolean" },
                        message: { type: "string" },
                        data: { type: "array", items: { $ref: "#/components/schemas/PyqSubject" } }
                    },
                    example: {
                        success: true,
                        message: "PYQ subjects fetched successfully",
                        data: [{ id: "6650ab12cd34ef5678901234", name: "Physics", display_order: 1, status: "active" }]
                    }
                },
                PyqChapterListResponse: {
                    type: "object",
                    required: ["success", "message", "data", "pagination"],
                    properties: {
                        success: { type: "boolean" },
                        message: { type: "string" },
                        data: { type: "array", items: { $ref: "#/components/schemas/PyqChapter" } },
                        pagination: { $ref: "#/components/schemas/PyqPagination" }
                    },
                    example: {
                        success: true,
                        message: "PYQ chapters fetched successfully",
                        data: [{
                            id: "6650ab12cd34ef5678901235",
                            subject_id: "6650ab12cd34ef5678901234",
                            chapter_title: "The Human Eye and the Colourful World",
                            total_marks: 8,
                            total_questions: 39,
                            exam_favorites: ["Defects of Human Eye", "Prism and Dispersion"]
                        }],
                        pagination: { page: 1, page_size: 10, total: 15, total_pages: 2 }
                    }
                },
                PyqChapterDetailResponse: {
                    type: "object",
                    required: ["success", "message", "data"],
                    properties: {
                        success: { type: "boolean" },
                        message: { type: "string" },
                        data: { $ref: "#/components/schemas/PyqChapter" }
                    }
                },
                PyqQuestionListResponse: {
                    type: "object",
                    required: ["success", "message", "data", "pagination"],
                    properties: {
                        success: { type: "boolean" },
                        message: { type: "string" },
                        data: { type: "array", items: { $ref: "#/components/schemas/PyqQuestion" } },
                        pagination: { $ref: "#/components/schemas/PyqPagination" }
                    }
                },
                PyqQuestionDetailResponse: {
                    type: "object",
                    required: ["success", "message", "data"],
                    properties: {
                        success: { type: "boolean" },
                        message: { type: "string" },
                        data: { $ref: "#/components/schemas/PyqQuestion" }
                    }
                },
                PyqFeaturedListResponse: {
                    type: "object",
                    required: ["success", "message", "data", "pagination"],
                    properties: {
                        success: { type: "boolean" },
                        message: { type: "string" },
                        data: { type: "array", items: { $ref: "#/components/schemas/PyqQuestion" } },
                        pagination: { $ref: "#/components/schemas/PyqPagination" }
                    }
                },
                PyqSearchResponse: {
                    type: "object",
                    required: ["success", "message", "data", "pagination"],
                    properties: {
                        success: { type: "boolean" },
                        message: { type: "string" },
                        data: {
                            type: "object",
                            properties: {
                                chapters: { type: "array", items: { $ref: "#/components/schemas/PyqChapter" } },
                                questions: { type: "array", items: { $ref: "#/components/schemas/PyqQuestion" } }
                            }
                        },
                        pagination: {
                            type: "object",
                            properties: {
                                chapters: { $ref: "#/components/schemas/PyqPagination" },
                                questions: { $ref: "#/components/schemas/PyqPagination" }
                            }
                        }
                    }
                },
                PyqYearsResponse: {
                    type: "object",
                    required: ["success", "message", "data", "year_range"],
                    properties: {
                        success: { type: "boolean" },
                        message: { type: "string" },
                        data: { type: "array", items: { type: "integer" }, example: [2026, 2025, 2024, 2023, 2022, 2021] },
                        year_range: {
                            type: "object",
                            nullable: true,
                            properties: { from_year: { type: "integer" }, to_year: { type: "integer" } }
                        }
                    }
                },
                PyqQuestionBatchResponse: {
                    type: "object",
                    required: ["success", "message", "data"],
                    properties: {
                        success: { type: "boolean" },
                        message: { type: "string" },
                        data: { type: "array", items: { $ref: "#/components/schemas/PyqQuestion" } }
                    }
                },
                PyqMutationResponse: {
                    type: "object",
                    required: ["success", "message", "data"],
                    properties: {
                        success: { type: "boolean" },
                        message: { type: "string" },
                        data: { type: "object", additionalProperties: true }
                    },
                    example: { success: true, message: "PYQ content saved successfully", data: { id: "6650ab12cd34ef5678901235" } }
                },
                PyqErrorResponse: {
                    type: "object",
                    required: ["success", "message", "data"],
                    properties: {
                        success: { type: "boolean", example: false },
                        message: { type: "string", example: "PYQ chapter not found" },
                        data: { type: "object", nullable: true, example: null },
                        errors: { type: "array", items: { type: "string" } }
                    },
                    example: { success: false, message: "PYQ chapter not found", data: null }
                },
                NoteSubjectInput: {
                    type: "object",
                    required: ["name"],
                    properties: {
                        name: { type: "string", minLength: 1, example: "Physics" },
                        icon: { type: "string", example: "physics.svg" },
                        display_order: { type: "integer", minimum: 0, default: 0 },
                        status: { type: "string", enum: ["active", "inactive"], default: "active" }
                    }
                },
                NoteSubjectUpdate: {
                    type: "object",
                    minProperties: 1,
                    properties: {
                        name: { type: "string", minLength: 1 },
                        icon: { type: "string" },
                        display_order: { type: "integer", minimum: 0 },
                        status: { type: "string", enum: ["active", "inactive"] }
                    }
                },
                NoteChapterInput: {
                    type: "object",
                    required: ["subject_id", "chapter_title", "reading_time", "content"],
                    properties: {
                        subject_id: { type: "string", pattern: "^[a-fA-F0-9]{24}$" },
                        chapter_title: { type: "string", minLength: 1 },
                        description: { type: "string" },
                        marks: { type: "integer", minimum: 0 },
                        reading_time: { type: "integer", minimum: 1 },
                        content: { type: "string", minLength: 1 },
                        thumbnail: { type: "string" },
                        display_order: { type: "integer", minimum: 0, default: 0 },
                        status: { type: "string", enum: ["active", "inactive"], default: "active" }
                    }
                },
                NoteChapterUpdate: {
                    type: "object",
                    minProperties: 1,
                    properties: {
                        subject_id: { type: "string", pattern: "^[a-fA-F0-9]{24}$" },
                        chapter_title: { type: "string", minLength: 1 },
                        description: { type: "string" },
                        marks: { type: "integer", minimum: 0 },
                        reading_time: { type: "integer", minimum: 1 },
                        content: { type: "string", minLength: 1 },
                        thumbnail: { type: "string" },
                        display_order: { type: "integer", minimum: 0 },
                        status: { type: "string", enum: ["active", "inactive"] }
                    }
                },
                FeaturedNoteInput: {
                    type: "object",
                    required: ["chapter_id"],
                    properties: {
                        chapter_id: { type: "string", pattern: "^[a-fA-F0-9]{24}$" },
                        display_order: { type: "integer", minimum: 0, default: 0 },
                        status: { type: "string", enum: ["active", "inactive"], default: "active" }
                    }
                },
                FeaturedNoteUpdate: {
                    type: "object",
                    minProperties: 1,
                    properties: {
                        chapter_id: { type: "string", pattern: "^[a-fA-F0-9]{24}$" },
                        display_order: { type: "integer", minimum: 0 },
                        status: { type: "string", enum: ["active", "inactive"] }
                    }
                },
                NotesSubject: {
                    type: "object",
                    required: ["id", "name", "display_order", "status", "created_at", "updated_at"],
                    properties: {
                        id: { type: "string", pattern: "^[a-fA-F0-9]{24}$" },
                        name: { type: "string", example: "Physics" },
                        icon: { type: "string", example: "physics.svg" },
                        display_order: { type: "integer" },
                        status: { type: "string", enum: ["active", "inactive"] },
                        created_at: { type: "string", format: "date-time" },
                        updated_at: { type: "string", format: "date-time" }
                    }
                },
                NoteChapterSummary: {
                    type: "object",
                    required: ["id", "subject_id", "subject", "chapter_title", "reading_time", "is_featured", "status"],
                    properties: {
                        id: { type: "string", pattern: "^[a-fA-F0-9]{24}$" },
                        subject_id: { type: "string", pattern: "^[a-fA-F0-9]{24}$" },
                        subject: {
                            type: "object",
                            properties: {
                                id: { type: "string" },
                                name: { type: "string", example: "Physics" },
                                icon: { type: "string" }
                            }
                        },
                        chapter_title: { type: "string", example: "Light: Reflection" },
                        description: { type: "string" },
                        marks: { type: "integer", minimum: 0, example: 3 },
                        reading_time: { type: "integer", minimum: 1, example: 8 },
                        thumbnail: { type: "string" },
                        is_featured: { type: "boolean" },
                        display_order: { type: "integer" },
                        status: { type: "string", enum: ["active", "inactive"] },
                        created_at: { type: "string", format: "date-time" },
                        updated_at: { type: "string", format: "date-time" }
                    }
                },
                NoteChapterDetail: {
                    allOf: [
                        { $ref: "#/components/schemas/NoteChapterSummary" },
                        {
                            type: "object",
                            required: ["content"],
                            properties: { content: { type: "string", example: "Revision points and worked examples." } }
                        }
                    ]
                },
                NotesPagination: {
                    type: "object",
                    required: ["page", "page_size", "total", "total_pages"],
                    properties: {
                        page: { type: "integer", example: 1 },
                        page_size: { type: "integer", example: 10 },
                        total: { type: "integer", example: 25 },
                        total_pages: { type: "integer", example: 3 }
                    }
                },
                NotesSubjectListResponse: {
                    type: "object",
                    required: ["success", "message", "data"],
                    properties: {
                        success: { type: "boolean", example: true },
                        message: { type: "string", example: "Notes subjects fetched successfully" },
                        data: { type: "array", items: { $ref: "#/components/schemas/NotesSubject" } }
                    },
                    example: {
                        success: true,
                        message: "Notes subjects fetched successfully",
                        data: [{ id: "6650ab12cd34ef5678901234", name: "Physics", icon: "physics.svg", display_order: 1, status: "active" }]
                    }
                },
                NotesChapterListResponse: {
                    type: "object",
                    required: ["success", "message", "data", "pagination"],
                    properties: {
                        success: { type: "boolean", example: true },
                        message: { type: "string", example: "Chapter notes fetched successfully" },
                        data: { type: "array", items: { $ref: "#/components/schemas/NoteChapterSummary" } },
                        pagination: { $ref: "#/components/schemas/NotesPagination" }
                    },
                    example: {
                        success: true,
                        message: "Chapter notes fetched successfully",
                        data: [{ id: "6650ab12cd34ef5678901235", subject_id: "6650ab12cd34ef5678901234", subject: { id: "6650ab12cd34ef5678901234", name: "Physics" }, chapter_title: "Light: Reflection", marks: 3, reading_time: 8, is_featured: false, status: "active" }],
                        pagination: { page: 1, page_size: 10, total: 25, total_pages: 3 }
                    }
                },
                NotesChapterDetailResponse: {
                    type: "object",
                    required: ["success", "message", "data"],
                    properties: {
                        success: { type: "boolean", example: true },
                        message: { type: "string", example: "Chapter notes fetched successfully" },
                        data: { $ref: "#/components/schemas/NoteChapterDetail" }
                    },
                    example: {
                        success: true,
                        message: "Chapter notes fetched successfully",
                        data: {
                            id: "6650ab12cd34ef5678901235",
                            subject_id: "6650ab12cd34ef5678901234",
                            subject: { id: "6650ab12cd34ef5678901234", name: "Physics" },
                            chapter_title: "Light: Reflection",
                            marks: 3,
                            reading_time: 8,
                            content: "Revision points and worked examples.",
                            is_featured: false,
                            status: "active"
                        }
                    }
                },
                NotesFeaturedListResponse: {
                    type: "object",
                    required: ["success", "message", "data", "pagination"],
                    properties: {
                        success: { type: "boolean", example: true },
                        message: { type: "string" },
                        data: { type: "array", items: { $ref: "#/components/schemas/NoteChapterSummary" } },
                        pagination: { $ref: "#/components/schemas/NotesPagination" }
                    },
                    example: {
                        success: true,
                        message: "Featured chapter notes fetched successfully",
                        data: [{ id: "6650ab12cd34ef5678901235", subject_id: "6650ab12cd34ef5678901234", subject: { id: "6650ab12cd34ef5678901234", name: "Physics" }, chapter_title: "Light: Reflection", marks: 3, reading_time: 8, is_featured: true, status: "active" }],
                        pagination: { page: 1, page_size: 10, total: 1, total_pages: 1 }
                    }
                },
                NotesRelatedListResponse: {
                    type: "object",
                    required: ["success", "message", "data"],
                    properties: {
                        success: { type: "boolean", example: true },
                        message: { type: "string" },
                        data: { type: "array", items: { $ref: "#/components/schemas/NoteChapterSummary" } }
                    },
                    example: {
                        success: true,
                        message: "Related chapter notes fetched successfully",
                        data: [{ id: "6650ab12cd34ef5678901236", subject_id: "6650ab12cd34ef5678901234", subject: { id: "6650ab12cd34ef5678901234", name: "Physics" }, chapter_title: "Light: Refraction", marks: 5, reading_time: 15, is_featured: false, status: "active" }]
                    }
                },
                NotesMutationResponse: {
                    type: "object",
                    required: ["success", "message", "data"],
                    properties: {
                        success: { type: "boolean", example: true },
                        message: { type: "string" },
                        data: { type: "object", additionalProperties: true }
                    },
                    example: {
                        success: true,
                        message: "Chapter notes created successfully",
                        data: { id: "6650ab12cd34ef5678901235", chapter_title: "Light: Reflection", status: "active" }
                    }
                },
                NotesErrorResponse: {
                    type: "object",
                    required: ["success", "message", "data"],
                    properties: {
                        success: { type: "boolean", example: false },
                        message: { type: "string", example: "Chapter notes not found" },
                        data: { type: "object", nullable: true, example: null },
                        errors: { type: "array", items: { type: "string" } }
                    },
                    example: { success: false, message: "Chapter notes not found", data: null }
                },
                TrendingSchoolUpdate: partialInputSchema(learnInputSchemas.TrendingSchoolInput),
                SubjectUpdate: partialInputSchema(learnInputSchemas.SubjectInput),
                ExpertTeacherUpdate: partialInputSchema(learnInputSchemas.ExpertTeacherInput),
                TeacherLessonUpdate: partialInputSchema(learnInputSchemas.TeacherLessonInput),
                RecommendedContentUpdate: partialInputSchema(learnInputSchemas.RecommendedContentInput),
                ...learnOutputSchemas,
                LearnErrorResponse: {
                    type: "object",
                    required: ["message"],
                    properties: {
                        message: { type: "string" },
                        errors: { type: "array", items: { type: "string" } },
                        meta: {
                            type: "object",
                            properties: { request_id: { type: "string" } }
                        }
                    }
                },
                LearnDeleteResponse: {
                    type: "object",
                    required: ["message", "id"],
                    properties: {
                        message: { type: "string" },
                        id: { type: "string" }
                    }
                },
                OtpRequest: {
                    type: "object",
                    required: ["email"],
                    properties: {
                        email: { type: "string", format: "email" },
                        device_id: {
                            type: "string",
                            description: "Required for OTP login to an existing account."
                        },
                        platform: {
                            type: "string",
                            description: "Required for OTP login to an existing account."
                        },
                        device_name: {
                            type: "string",
                            description: "Required for OTP login to an existing account."
                        }
                    }
                },
                OtpVerify: {
                    type: "object",
                    required: ["challenge_id", "code"],
                    properties: {
                        challenge_id: { type: "string" },
                        code: { type: "string", minLength: 6, maxLength: 6 }
                    }
                },
                OtpRequestResponse: {
                    type: "object",
                    properties: {
                        data: {
                            type: "object",
                            required: [
                                "challenge_id",
                                "destination",
                                "flow",
                                "expires_in_seconds",
                                "resend_after_seconds"
                            ],
                            properties: {
                                challenge_id: { type: "string" },
                                destination: { type: "string" },
                                flow: {
                                    type: "string",
                                    enum: ["login", "registration"]
                                },
                                expires_in_seconds: { type: "integer" },
                                resend_after_seconds: { type: "integer" }
                            }
                        },
                        meta: { type: "object" }
                    }
                },
                OtpLoginUser: {
                    type: "object",
                    properties: {
                        id: { type: "string" },
                        name: { type: "string" },
                        email: { type: "string", format: "email" },
                        phone: { type: "string", nullable: true }
                    }
                },
                OtpLoginResult: {
                    type: "object",
                    required: [
                        "result",
                        "access_token",
                        "refresh_token",
                        "token_type",
                        "expires_in_seconds",
                        "user"
                    ],
                    properties: {
                        result: { type: "string", enum: ["logged_in"] },
                        access_token: { type: "string" },
                        refresh_token: { type: "string" },
                        token_type: { type: "string", example: "Bearer" },
                        expires_in_seconds: { type: "integer", example: 900 },
                        user: { $ref: "#/components/schemas/OtpLoginUser" }
                    }
                },
                OtpRegistrationResult: {
                    type: "object",
                    required: ["result", "registration_token"],
                    properties: {
                        result: { type: "string", enum: ["otp_verified"] },
                        registration_token: { type: "string" }
                    }
                },
                OtpVerifyResponse: {
                    type: "object",
                    properties: {
                        data: {
                            oneOf: [
                                { $ref: "#/components/schemas/OtpLoginResult" },
                                { $ref: "#/components/schemas/OtpRegistrationResult" }
                            ]
                        },
                        meta: { type: "object" }
                    }
                },
                FirebaseLogin: {
                    type: "object",
                    required: [
                        "firebase_id_token",
                        "device_id",
                        "platform",
                        "device_name"
                    ],
                    properties: {
                        firebase_id_token: { type: "string" },
                        device_id: { type: "string" },
                        platform: { type: "string" },
                        device_name: { type: "string" }
                    }
                },
                RegisterRequest: {
                    type: "object",
                    required: [
                        "registration_token",
                        "name",
                        "password",
                        "device_id",
                        "platform",
                        "device_name"
                    ],
                    properties: {
                        registration_token: { type: "string" },
                        name: { type: "string" },
                        password: { type: "string", minLength: 8 },
                        device_id: { type: "string" },
                        platform: { type: "string" },
                        device_name: { type: "string" }
                    }
                },
                LoginRequest: {
                    type: "object",
                    required: ["password", "device_id", "platform", "device_name"],
                    anyOf: [
                        { required: ["email"] },
                        { required: ["phone"] }
                    ],
                    properties: {
                        email: { type: "string", format: "email" },
                        phone: { type: "string" },
                        password: { type: "string" },
                        device_id: { type: "string" },
                        platform: { type: "string" },
                        device_name: { type: "string" }
                    }
                },
                ForgotPassword: {
                    type: "object",
                    required: ["email"],
                    properties: {
                        email: { type: "string", format: "email" }
                    }
                },
                ResetPassword: {
                    type: "object",
                    required: ["challenge_id", "code", "new_password"],
                    properties: {
                        challenge_id: { type: "string" },
                        code: { type: "string", minLength: 6, maxLength: 6 },
                        new_password: { type: "string", minLength: 8 }
                    }
                },
                RefreshToken: {
                    type: "object",
                    required: ["refresh_token"],
                    properties: {
                        refresh_token: { type: "string" }
                    }
                },
                LogoutRequest: {
                    type: "object",
                    required: ["refresh_token"],
                    properties: {
                        refresh_token: { type: "string" }
                    }
                }
            }
        },
        servers: [
           {
        url: "/api",
        description: "Production API Server"
    }
        ]
    },
    apis: [
        "./src/routes/*.ts",
        "./src/docs/*.ts"
    ]
    
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
