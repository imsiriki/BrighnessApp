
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
