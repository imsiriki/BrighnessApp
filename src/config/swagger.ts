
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
                        email: { type: "string", format: "email" }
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
