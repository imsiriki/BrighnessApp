
import swaggerJsdoc from "swagger-jsdoc";

const options: swaggerJsdoc.Options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Brightness Swagger API",
            version: "1.0.0",
            description: "Node.js MongoDB CRUD APIs"
        },
        components: {
            schemas: {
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
